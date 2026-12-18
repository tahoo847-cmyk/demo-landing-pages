import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { motion } from '../lib/motion.js'

/*
 * "Strategy into execution" sculpture.
 * A stack of bevelled, polished metal blades whose slanted, vertically-cut
 * profile is taken from the SCAS logo mark. On load the blades slide in from
 * staggered offsets and lock into alignment; scroll turns the installation
 * and dollies the camera. Everything is procedural — no external models or
 * textures are downloaded.
 */

const BLADES = [
  { color: '#e6ecf4', metalness: 1, roughness: 0.12, x: 0.0, z: 0.2, from: -1 }, // silver
  { color: '#9db4e0', metalness: 1, roughness: 0.15, x: 0.32, z: -0.15, from: 1 }, // light brand blue
  { color: '#4f78c0', metalness: 1, roughness: 0.14, x: -0.08, z: 0.1, from: -1 }, // brand blue
  { color: '#2f5a9c', metalness: 1, roughness: 0.18, x: 0.24, z: -0.2, from: 1 }, // deep brand blue
]

const BLADE_LEN = 3.6
const BLADE_H = 0.4
const BLADE_DEPTH = 0.8
const SLANT = 0.3 // radians — matches the logo blades
const GAP = 0.62
// Approximate projected footprint of the assembled stack (world units) used for fitting
const SCULPT_W = 5.0
const SCULPT_H = 4.4

function useBladeGeometry() {
  return useMemo(() => {
    const k = (BLADE_LEN / 2) * Math.tan(SLANT)
    const s = new THREE.Shape()
    s.moveTo(-BLADE_LEN / 2, -BLADE_H / 2 - k)
    s.lineTo(BLADE_LEN / 2, -BLADE_H / 2 + k)
    s.lineTo(BLADE_LEN / 2, BLADE_H / 2 + k)
    s.lineTo(-BLADE_LEN / 2, BLADE_H / 2 - k)
    s.closePath()
    const g = new THREE.ExtrudeGeometry(s, {
      depth: BLADE_DEPTH,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.045,
      bevelSegments: 5,
      curveSegments: 1,
    })
    g.translate(0, 0, -BLADE_DEPTH / 2)
    g.computeVertexNormals()
    return g
  }, [])
}

/** A controlled studio environment in brand tones, baked once into a PMREM map. */
function StudioEnvironment() {
  const { gl, scene } = useThree()
  useEffect(() => {
    const env = new THREE.Scene()
    const room = new THREE.Mesh(
      new THREE.SphereGeometry(20, 32, 16),
      new THREE.MeshBasicMaterial({ color: '#16304f', side: THREE.BackSide }),
    )
    env.add(room)
    const panel = (w, h, color, intensity, pos, look) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(color).multiplyScalar(intensity),
          side: THREE.DoubleSide,
        }),
      )
      m.position.set(...pos)
      m.lookAt(...look)
      env.add(m)
    }
    // Large soft key (top right), cool fill (left), cyan rim strip, blue floor bounce
    panel(14, 6, '#ffffff', 2.4, [8, 9, 6], [0, 0, 0])
    panel(6, 12, '#cfe0f5', 0.9, [-12, 2, 4], [0, 0, 0])
    panel(1.2, 16, '#66d9ef', 2.2, [-6, 3, -10], [0, 0, 0])
    panel(20, 8, '#3e6fa8', 0.7, [0, -10, 2], [0, 0, 0])
    panel(3, 10, '#ffffff', 1.4, [12, 0, -6], [0, 0, 0])
    // broad, dim front fill so camera-facing faces read as brushed navy, not black
    panel(18, 7, '#6f93cf', 1.1, [0, 1, 14], [0, 0, 0])
    panel(8, 5, '#ffffff', 1.6, [-9, 7, 10], [0, 0, 0])
    panel(10, 10, '#e9f1fb', 1.1, [0, 14, 0], [0, 0, 0])
    // crisp strip lights → long specular streaks along the polished faces
    panel(26, 0.5, '#ffffff', 4, [0, 6, 12], [0, 0, 0])
    panel(26, 0.3, '#bfe9f7', 3, [0, -3, 12], [0, 0, 0])
    panel(0.4, 20, '#ffffff', 3, [7, 0, 11], [0, 0, 0])

    const pmrem = new THREE.PMREMGenerator(gl)
    const rt = pmrem.fromScene(env, 0.035)
    scene.environment = rt.texture
    return () => {
      scene.environment = null
      rt.dispose()
      pmrem.dispose()
      env.traverse((o) => {
        o.geometry?.dispose()
        o.material?.dispose()
      })
    }
  }, [gl, scene])
  return null
}

const ease = (t) => 1 - Math.pow(1 - t, 3)
const clamp01 = (v) => Math.min(1, Math.max(0, v))

function Sculpture() {
  const geo = useBladeGeometry()
  const group = useRef(null)
  const blades = useRef([])
  const { size, camera, gl } = useThree()
  const damp = useRef({ px: 0, py: 0, scroll: 0 })
  const layout = useRef({ x: 0, y: 0, s: 1 })

  // Fit the sculpture into the CSS-defined stage box (responsive placement lives in CSS).
  useEffect(() => {
    const stage = document.querySelector('[data-hero-stage]')
    const host = gl.domElement.parentElement
    if (!stage || !host) return
    const measure = () => {
      const c = host.getBoundingClientRect()
      const r = stage.getBoundingClientRect()
      if (!c.height || !r.height) return
      // world units per CSS px on the z=0 plane, camera at z=10
      const fov = (camera.fov * Math.PI) / 180
      const u = (2 * 10 * Math.tan(fov / 2)) / c.height
      const cx = r.left + r.width / 2 - (c.left + c.width / 2)
      const cy = r.top + r.height / 2 - (c.top + c.height / 2)
      layout.current = {
        x: cx * u,
        y: -cy * u,
        s: Math.min((r.width * u) / SCULPT_W, (r.height * u) / SCULPT_H),
      }
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(stage)
    ro.observe(host)
    return () => ro.disconnect()
  }, [camera, gl, size.width, size.height])

  const materials = useMemo(
    () =>
      BLADES.map(
        (b) =>
          new THREE.MeshPhysicalMaterial({
            color: b.color,
            metalness: b.metalness * 0.88,
            roughness: b.roughness,
            clearcoat: 1,
            clearcoatRoughness: 0.12,
            envMapIntensity: 1.15,
          }),
      ),
    [],
  )
  useEffect(() => () => materials.forEach((m) => m.dispose()), [materials])
  useEffect(() => () => geo.dispose(), [geo])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const d = damp.current
    const k = 1 - Math.exp(-delta * 3.2)
    d.px += (motion.pointerX - d.px) * k
    d.py += (motion.pointerY - d.py) * k
    d.scroll += (motion.scroll - d.scroll) * (1 - Math.exp(-delta * 6))

    const intro = motion.intro
    const g = group.current
    if (!g) return
    const L = layout.current

    // Group: settle + restrained parallax + scroll turn
    const enter = ease(clamp01(intro))
    g.position.set(
      L.x + d.px * 0.08,
      L.y + (1 - enter) * -0.9 + Math.sin(t * 0.45) * 0.04 - d.py * 0.05 + d.scroll * 0.35,
      0,
    )
    g.scale.setScalar(L.s * (0.9 + enter * 0.1))
    g.rotation.set(
      0.34 + d.py * 0.035 + d.scroll * 0.16,
      -0.62 + (1 - enter) * 0.45 + d.px * 0.07 + d.scroll * 0.75,
      0.02 - d.scroll * 0.05,
    )

    // Blades: assemble from staggered offsets, then breathe very slightly
    const n = BLADES.length
    for (let i = 0; i < n; i++) {
      const m = blades.current[i]
      if (!m) continue
      const b = BLADES[i]
      const p = ease(clamp01(intro * 1.35 - i * 0.09))
      const yBase = ((n - 1) / 2 - i) * GAP
      m.position.set(
        b.x + b.from * (1 - p) * 2.2 + Math.sin(t * 0.38 + i * 1.3) * 0.025,
        yBase + d.scroll * (i - (n - 1) / 2) * -0.06,
        b.z + d.scroll * b.from * 0.12,
      )
      m.rotation.y = b.from * (1 - p) * 0.35
    }

    // Camera: gentle dolly + rise on scroll
    camera.position.z = 10 - d.scroll * 0.7
    camera.position.y = d.scroll * 0.25
    camera.lookAt(0, d.scroll * 0.15, 0)
  })

  return (
    <group ref={group}>
      {BLADES.map((b, i) => (
        <mesh key={i} ref={(el) => (blades.current[i] = el)} geometry={geo} material={materials[i]} />
      ))}
      {/* fine cyan light line, like an inlaid edge on the base of the installation */}
      <mesh position={[0.15, -GAP * 2.25, 0]} rotation={[0, 0, SLANT * 0.98]}>
        <boxGeometry args={[BLADE_LEN * 0.92, 0.012, 0.012]} />
        <meshBasicMaterial color="#66d9ef" transparent opacity={0.6} toneMapped={false} />
      </mesh>
    </group>
  )
}

/** Watches early frame times; lowers resolution or bails out to the static fallback. */
function PerformanceGuard({ onReady, onLowPower, onDegrade }) {
  const frames = useRef({ n: 0, acc: 0, done: false, readied: false })
  useFrame((_, delta) => {
    const f = frames.current
    f.n++
    if (!f.readied && f.n === 3) {
      f.readied = true
      onReady?.()
    }
    if (f.done || f.n < 20) return
    // Ignore throttled frames (background tab / hidden pane) — they say nothing about the GPU.
    if (document.visibilityState !== 'visible' || delta > 0.2) return
    f.acc += delta
    f.samples = (f.samples || 0) + 1
    if (f.samples === 90) {
      f.done = true
      const avg = f.acc / 90
      if (avg > 1 / 20) onDegrade?.()
      else if (avg > 1 / 40) onLowPower?.()
    }
  })
  return null
}

export default function HeroScene({ onReady, onDegrade }) {
  // Cap the backing store at ~2.4 MP: a full-hero canvas at DPR 1.5–2 on a wide
  // desktop is 3.5–6 MP per frame, which integrated GPUs can't hold at 60 fps.
  const [dpr, setDpr] = useState(() => {
    const native = Math.min(window.devicePixelRatio || 1, 1.75)
    const cssPx = window.innerWidth * window.innerHeight
    const budget = Math.sqrt(2.4e6 / Math.max(cssPx, 1))
    return Math.max(1, Math.min(native, budget))
  })
  const [shown, setShown] = useState(false)

  return (
    <div className={`hero__canvas${shown ? ' is-shown' : ''}`}>
      <Canvas
        dpr={dpr}
        camera={{ position: [0, 0, 10], fov: 35, near: 0.1, far: 60 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.05
        }}
      >
        <StudioEnvironment />
        <hemisphereLight args={['#cfe0f5', '#0b1e34', 0.6]} />
        <directionalLight position={[5, 6, 5]} intensity={2.2} color="#ffffff" />
        <directionalLight position={[-6, 2, 6]} intensity={0.8} color="#8fa9da" />
        <pointLight position={[-5, 1, -3]} intensity={18} distance={14} color="#66d9ef" />
        <Sculpture />
        <PerformanceGuard
          onReady={() => {
            setShown(true)
            onReady?.()
          }}
          onLowPower={() => setDpr(1)}
          onDegrade={onDegrade}
        />
      </Canvas>
    </div>
  )
}

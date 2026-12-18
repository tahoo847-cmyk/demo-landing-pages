import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { motion } from '../motion'

export const CAMERA = { fov: 40, z: 14 }

// Sculpture-space constants derived from the reference composition.
export const ANGLE = 0.355 // ~20° slant, matches the SCAS mark
export const H = 0.78 // bar face height
export const D = 0.46 // bar depth (thickness)
const BEVEL = 0.06
const REST_SCALE = 0.9
export const DIR = new THREE.Vector2(Math.cos(ANGLE), Math.sin(ANGLE))

// Pillars, top → bottom. `grad` runs along the bar length (left → right) and
// tints both the diffuse and the emissive glow, giving each slab the
// glass-metal falloff seen in the reference.
export const BARS = [
  {
    id: 'strategy',
    n: '01',
    label: 'Strategy',
    len: 4.55,
    x: 0.14,
    y: 2.2,
    grad: [
      [0, '#eef3fb'],
      [0.28, '#c2cfe6'],
      [0.6, '#7f96c4'],
      [1, '#b3c4e4'],
    ],
    mat: { metalness: 0.3, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, emissiveIntensity: 0.34 },
    from: { slide: -4.2, y: 1.4, z: -7, rx: 0.5 },
    sep: { slide: 0.85, z: -1.2 },
  },
  {
    id: 'transformation',
    n: '02',
    label: 'Transformation',
    len: 4.9,
    x: -0.04,
    y: 0.72,
    grad: [
      [0, '#0f3fbf'],
      [0.3, '#1f6ef2'],
      [0.68, '#3d92ff'],
      [1, '#6fb4ff'],
    ],
    mat: { metalness: 0.45, roughness: 0.14, clearcoat: 0.7, clearcoatRoughness: 0.05, emissiveIntensity: 0.5 },
    from: { slide: 4.5, y: 0.6, z: 2.5, rx: -0.4 },
    sep: { slide: 0.28, z: -0.4 },
  },
  {
    id: 'governance',
    n: '03',
    label: 'Governance',
    len: 5.15,
    x: -0.06,
    y: -0.76,
    grad: [
      [0, '#040f45'],
      [0.35, '#0a28a8'],
      [0.62, '#1548e6'],
      [1, '#0a2ea6'],
    ],
    mat: { metalness: 0.5, roughness: 0.16, clearcoat: 0.7, clearcoatRoughness: 0.06, emissiveIntensity: 0.6 },
    from: { slide: -4.8, y: -0.6, z: -10, rx: 0.4 },
    sep: { slide: -0.28, z: 0.4 },
  },
  {
    id: 'execution',
    n: '04',
    label: 'Execution',
    len: 5.0,
    x: 0.12,
    y: -2.2,
    grad: [
      [0, '#a3b7dc'],
      [0.2, '#4f84e2'],
      [0.6, '#1f5fe6'],
      [1, '#3f8cff'],
    ],
    mat: { metalness: 0.5, roughness: 0.15, clearcoat: 0.7, clearcoatRoughness: 0.06, emissiveIntensity: 0.45 },
    from: { slide: 4.6, y: -1.6, z: 3, rx: -0.5 },
    sep: { slide: -0.85, z: 1.2 },
  },
]

export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
export const clamp01 = (v) => Math.min(1, Math.max(0, v))

function sampleGrad(grad, t, out) {
  for (let i = 1; i < grad.length; i++) {
    if (t <= grad[i][0]) {
      const [t0, c0] = grad[i - 1]
      const [t1, c1] = grad[i]
      return out.set(c0).lerp(new THREE.Color(c1), (t - t0) / (t1 - t0))
    }
  }
  return out.set(grad[grad.length - 1][1])
}

export function makeBarGeometry(bar) {
  const g = new RoundedBoxGeometry(bar.len, H, D, 4, BEVEL)
  const pos = g.attributes.position
  const colors = new Float32Array(pos.count * 3)
  const c = new THREE.Color()
  const white = new THREE.Color('#ffffff')
  for (let i = 0; i < pos.count; i++) {
    const t = clamp01(pos.getX(i) / bar.len + 0.5)
    sampleGrad(bar.grad, t, c)
    // brighter top edge, slightly darker underside → reads as a lit slab
    const v = pos.getY(i) / H + 0.5
    if (v > 0.9) c.lerp(white, 0.22)
    else c.multiplyScalar(0.82 + 0.18 * v)
    c.toArray(colors, i * 3)
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  return g
}

// Emissive follows the vertex-colour gradient (glass glow), not a flat tint.
export function tintEmissive(shader) {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <emissivemap_fragment>',
    '#include <emissivemap_fragment>\n#ifdef USE_COLOR\n  totalEmissiveRadiance *= vColor.rgb;\n#endif',
  )
}

function useFlareTextures() {
  const tex = useMemo(() => {
    const make = (w, h, draw) => {
      const c = document.createElement('canvas')
      c.width = w
      c.height = h
      draw(c.getContext('2d'), w, h)
      const t = new THREE.CanvasTexture(c)
      t.colorSpace = THREE.SRGBColorSpace
      return t
    }
    const glow = make(128, 128, (g, w, h) => {
      const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2)
      r.addColorStop(0, 'rgba(255,255,255,1)')
      r.addColorStop(0.15, 'rgba(200,225,255,0.85)')
      r.addColorStop(0.45, 'rgba(80,150,255,0.25)')
      r.addColorStop(1, 'rgba(40,100,255,0)')
      g.fillStyle = r
      g.fillRect(0, 0, w, h)
    })
    const streak = make(256, 32, (g, w, h) => {
      const r = g.createLinearGradient(0, 0, w, 0)
      r.addColorStop(0, 'rgba(120,170,255,0)')
      r.addColorStop(0.5, 'rgba(235,245,255,1)')
      r.addColorStop(1, 'rgba(120,170,255,0)')
      g.fillStyle = r
      g.fillRect(0, 0, w, h)
      g.globalCompositeOperation = 'destination-in'
      const v = g.createLinearGradient(0, 0, 0, h)
      v.addColorStop(0, 'rgba(0,0,0,0)')
      v.addColorStop(0.5, 'rgba(0,0,0,1)')
      v.addColorStop(1, 'rgba(0,0,0,0)')
      g.fillStyle = v
      g.fillRect(0, 0, w, h)
    })
    return { glow, streak }
  }, [])
  useEffect(
    () => () => {
      tex.glow.dispose()
      tex.streak.dispose()
    },
    [tex],
  )
  return tex
}

const _v = new THREE.Vector3()

export default function Sculpture({ labelEls }) {
  const { size, camera, scene, invalidate } = useThree()
  const layout = useRef()
  const parallax = useRef()
  const sculpt = useRef()
  const key = useRef()
  const bars = useRef([])
  const mats = useRef([])
  const flare = useRef([])
  const flareTex = useFlareTextures()

  const geometries = useMemo(() => BARS.map(makeBarGeometry), [])
  useEffect(() => () => geometries.forEach((g) => g.dispose()), [geometries])

  const pv = useRef({ rx: 0, ry: 0, x: 0, y: 0 })
  const lookAt = useMemo(() => new THREE.Vector3(), [])

  // Layout: sculpture centre sits at ~76% of the viewport width (reference)
  const worldH = 2 * CAMERA.z * Math.tan(THREE.MathUtils.degToRad(CAMERA.fov / 2))
  const aspect = size.width / size.height
  const worldW = worldH * aspect
  // slightly further right on narrower desktops (16:10) to keep clear of the headline
  const baseX = worldW * (aspect < 1.7 ? 0.274 : 0.262)
  const baseY = -0.22

  useEffect(() => {
    invalidate()
  }, [size, invalidate])

  // Dev-only probe used by scripts/validate.mjs: on-screen bounds of the bars.
  useEffect(() => {
    if (!import.meta.env.DEV) return
    window.__scasBounds = () => {
      const box = new THREE.Box3()
      bars.current.forEach((b) => b && box.expandByObject(b))
      const pts = []
      for (const x of [box.min.x, box.max.x])
        for (const y of [box.min.y, box.max.y])
          for (const z of [box.min.z, box.max.z]) pts.push(new THREE.Vector3(x, y, z).project(camera))
      const xs = pts.map((p) => ((p.x + 1) / 2) * size.width)
      const ys = pts.map((p) => ((1 - p.y) / 2) * size.height)
      return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) }
    }
    return () => delete window.__scasBounds
  }, [camera, size])

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 1 / 30)
    const s = easeInOut(clamp01(motion.scroll))
    const light = motion.light

    // ---- lighting settle
    scene.environmentIntensity = 0.3 + 0.8 * light
    if (key.current) key.current.intensity = 0.3 + 1.1 * light

    // ---- camera: subtle perspective change on scroll
    // ---- departure (Section 02 sliding over): perspective settles back to
    // neutral and the sculpture lifts away. dp = 0 until then → no change
    // to the approved hero story.
    const dp = easeInOut(clamp01(motion.depart))
    const settle = 1 - 0.6 * dp
    camera.position.set(0.9 * s * settle, -0.7 * s * settle, CAMERA.z - 0.8 * s + 0.9 * dp)
    lookAt.set(0.5 * s * settle, -0.15 * s * settle, 0)
    camera.lookAt(lookAt)

    // ---- layout: drift toward a transitional, more central composition
    layout.current.position.set(baseX * (1 - 0.5 * s), baseY + 0.3 * s + 1.1 * dp, 0)

    // ---- cursor parallax (damped, returns to rest)
    const p = pv.current
    const px = motion.reduced ? 0 : motion.pointer.x
    const py = motion.reduced ? 0 : motion.pointer.y
    const tgt = { ry: px * 0.14, rx: -py * 0.07, x: px * 0.12, y: py * 0.08 }
    let moving = false
    for (const k of ['rx', 'ry', 'x', 'y']) {
      p[k] = THREE.MathUtils.damp(p[k], tgt[k], 3.2, dt)
      if (Math.abs(p[k] - tgt[k]) > 1e-4) moving = true
    }
    parallax.current.rotation.set(p.rx, p.ry, 0)
    parallax.current.position.set(p.x, p.y, 0)

    // ---- scroll: whole sculpture rotates slightly
    sculpt.current.rotation.set(0.08 * s, -0.48 * s, 0.04 * s)
    sculpt.current.scale.setScalar(REST_SCALE * (1 - 0.08 * s))

    // ---- per bar: entrance + separation along its own axis
    BARS.forEach((b, i) => {
      const m = bars.current[i]
      const mat = mats.current[i]
      if (!m || !mat) return
      const e = clamp01(motion.intro[i])
      const inv = 1 - e
      const slide = b.from.slide * inv + b.sep.slide * s
      m.position.set(
        b.x + DIR.x * slide,
        b.y * (1 + 0.12 * s) + DIR.y * slide + b.from.y * inv,
        b.from.z * inv + b.sep.z * s,
      )
      m.rotation.set(b.from.rx * inv, 0, ANGLE)
      mat.opacity = e
      const transparent = e < 0.999
      if (mat.transparent !== transparent) {
        mat.transparent = transparent
        mat.depthWrite = !transparent
        mat.needsUpdate = true
      }
      m.visible = e > 0.001

      // project the pillar label to the bar's left end
      const el = labelEls?.current?.[i]
      if (el) {
        m.updateWorldMatrix(true, false)
        _v.set(-b.len / 2 - 0.08, 0, D / 2).applyMatrix4(m.matrixWorld).project(camera)
        const x = ((_v.x + 1) / 2) * size.width
        const y = ((1 - _v.y) / 2) * size.height
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
      }
    })

    // flare at the base of the Execution bar
    const fl = clamp01(motion.intro[3]) * light * (1 - 0.6 * s)
    flare.current.forEach((sp) => sp && (sp.material.opacity = fl * sp.userData.k))

    if (moving) invalidate()
  })

  return (
    <group ref={layout} position={[baseX, baseY, 0]}>
      <group ref={parallax}>
        <group ref={sculpt} scale={REST_SCALE}>
          <directionalLight
            ref={key}
            position={[-6, 9, 8]}
            intensity={0.4}
            color="#f2f6ff"
            castShadow
            shadow-mapSize={[1024, 1024]}
            shadow-bias={-0.0004}
            shadow-normalBias={0.02}
            shadow-camera-left={-6}
            shadow-camera-right={6}
            shadow-camera-top={6}
            shadow-camera-bottom={-6}
            shadow-camera-near={1}
            shadow-camera-far={30}
          />
          <pointLight position={[0.5, -4.2, 2.4]} intensity={16} distance={9} color="#2f7dff" />
          <pointLight position={[3.5, 3.5, 3]} intensity={9} distance={8} color="#8cc4ff" />

          {BARS.map((b, i) => (
            <group key={b.id} ref={(el) => (bars.current[i] = el)} visible={false}>
              <mesh geometry={geometries[i]} castShadow receiveShadow>
                <meshPhysicalMaterial
                  ref={(el) => (mats.current[i] = el)}
                  vertexColors
                  color="#ffffff"
                  emissive="#ffffff"
                  envMapIntensity={1.2}
                  transparent
                  opacity={0}
                  onBeforeCompile={tintEmissive}
                  {...b.mat}
                />
              </mesh>

              {i === 3 && (
                <group position={[-b.len / 2 + 0.05, -H / 2, D / 2 + 0.05]}>
                  <sprite ref={(el) => (flare.current[0] = el)} scale={[1.5, 1.5, 1]} userData={{ k: 0.9 }}>
                    <spriteMaterial map={flareTex.glow} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
                  </sprite>
                  <sprite ref={(el) => (flare.current[1] = el)} scale={[4.2, 0.16, 1]} userData={{ k: 0.75 }}>
                    <spriteMaterial map={flareTex.streak} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
                  </sprite>
                </group>
              )}
            </group>
          ))}
        </group>
      </group>
    </group>
  )
}

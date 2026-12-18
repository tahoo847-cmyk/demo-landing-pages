import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { Component, useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { NeutralToneMapping } from 'three'
import { gapMotion, motion, setGapInvalidate } from '../motion'
import { ANGLE, BARS, CAMERA, D, DIR, clamp01, easeInOut, makeBarGeometry, tintEmissive } from './Sculpture'

// Section 02 reuses the hero's bar geometry + materials. The bars begin
// "out of alignment" (the execution gap), each challenge brings its bar
// forward, and the closing statement resolves them into the hero formation.

const SCALE = 0.71
// Disorder per bar: slide along own axis, depth, and small twists.
const DIS = [
  { slide: -1.15, z: -0.9, rx: 0.14, ry: 0.34, rz: 0.07, dy: 0.28 },
  { slide: 0.95, z: 0.7, rx: -0.2, ry: -0.28, rz: -0.06, dy: -0.12 },
  { slide: -0.55, z: -1.3, rx: 0.24, ry: 0.2, rz: 0.09, dy: 0.18 },
  { slide: 1.25, z: 0.45, rx: -0.12, ry: -0.36, rz: -0.08, dy: -0.24 },
]

class Boundary extends Component {
  constructor(p) {
    super(p)
    this.state = { failed: false }
  }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(err) {
    console.warn('[SCAS] Section 02 scene failed, showing static fallback.', err)
    this.props.onFail?.()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

const _v = new THREE.Vector3()

function GapBars({ tagEls }) {
  const { size, camera, invalidate } = useThree()
  const root = useRef()
  const parallax = useRef()
  const bars = useRef([])
  const mats = useRef([])
  const pv = useRef({ rx: 0, ry: 0 })

  const geometries = useMemo(() => BARS.map(makeBarGeometry), [])
  useEffect(() => () => geometries.forEach((g) => g.dispose()), [geometries])

  const worldH = 2 * CAMERA.z * Math.tan(THREE.MathUtils.degToRad(CAMERA.fov / 2))
  const aspect = size.width / size.height
  const worldW = worldH * aspect
  // centre of the composition: right column, lower two-thirds
  const cx = worldW * (aspect < 1.7 ? 0.275 : 0.262)
  const cy = -worldH * 0.09

  useEffect(() => invalidate(), [size, invalidate])

  // Dev-only probe for scripts/validate-gap.mjs
  useEffect(() => {
    if (!import.meta.env.DEV) return
    window.__scasGapBounds = () => {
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
    return () => delete window.__scasGapBounds
  }, [camera, size])

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 1 / 30)
    const g = gapMotion
    const align = easeInOut(clamp01(g.align))
    const focus = Math.max(...g.w) * (1 - align)

    // gentle pointer parallax, damped back to rest
    const p = pv.current
    const tx = motion.reduced ? 0 : motion.pointer.x * 0.1
    const ty = motion.reduced ? 0 : -motion.pointer.y * 0.05
    p.ry = THREE.MathUtils.damp(p.ry, tx, 3, dt)
    p.rx = THREE.MathUtils.damp(p.rx, ty, 3, dt)
    const moving = Math.abs(p.ry - tx) > 1e-4 || Math.abs(p.rx - ty) > 1e-4
    parallax.current.rotation.set(p.rx, p.ry + 0.12 * (1 - align), 0)

    root.current.position.set(cx, cy, 0)

    BARS.forEach((b, i) => {
      const m = bars.current[i]
      const mat = mats.current[i]
      if (!m || !mat) return
      const w = clamp01(g.w[i])
      const e = easeInOut(clamp01(g.enter * 1.5 - i * 0.16))
      const dis = (1 - align) * (1 - 0.7 * w)
      const d = DIS[i]
      const slide = d.slide * dis
      const spread = 1 + 0.2 * (1 - align)
      m.position.set(
        b.x + DIR.x * slide,
        b.y * spread + DIR.y * slide + d.dy * dis - (1 - e) * 2.2,
        d.z * dis + 1.1 * w * (1 - align),
      )
      m.rotation.set(d.rx * dis, d.ry * dis, ANGLE + d.rz * dis)

      // understated when another challenge is in focus
      const dim = focus * (1 - w)
      const opacity = e * (1 - 0.62 * dim)
      mat.opacity = opacity
      mat.emissiveIntensity = b.mat.emissiveIntensity * (0.75 - 0.45 * dim + 0.45 * w)
      const transparent = opacity < 0.999
      if (mat.transparent !== transparent) {
        mat.transparent = transparent
        mat.needsUpdate = true
      }
      m.visible = e > 0.001

      // number tag at the bar's left end
      const el = tagEls?.current?.[i]
      if (el) {
        m.updateWorldMatrix(true, false)
        _v.set(-b.len / 2 - 0.1, 0, D / 2).applyMatrix4(m.matrixWorld).project(camera)
        el.style.transform = `translate3d(${(((_v.x + 1) / 2) * size.width).toFixed(1)}px, ${(((1 - _v.y) / 2) * size.height).toFixed(1)}px, 0)`
        el.style.setProperty('--w', Math.max(w, align).toFixed(3))
        el.style.setProperty('--e', e.toFixed(3))
        el.style.setProperty('--dim', dim.toFixed(3))
      }
    })

    if (moving) invalidate()
  })

  return (
    <group ref={root}>
      <group ref={parallax}>
        <group scale={SCALE}>
          <directionalLight position={[-6, 9, 8]} intensity={1.2} color="#ffffff" />
          <pointLight position={[0.5, -4.2, 2.4]} intensity={12} distance={9} color="#2f7dff" />
          <pointLight position={[3.5, 3.5, 3]} intensity={8} distance={8} color="#a8d0ff" />
          {BARS.map((b, i) => (
            <group key={b.id} ref={(el) => (bars.current[i] = el)} visible={false}>
              <mesh geometry={geometries[i]}>
                <meshPhysicalMaterial
                  ref={(el) => (mats.current[i] = el)}
                  vertexColors
                  color="#ffffff"
                  emissive="#ffffff"
                  envMapIntensity={1.15}
                  transparent
                  opacity={0}
                  onBeforeCompile={tintEmissive}
                  {...b.mat}
                />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </group>
  )
}

export default function GapScene({ onReady, onFail, tagEls }) {
  return (
    <Boundary onFail={onFail}>
      <Canvas
        frameloop="demand"
        resize={{ scroll: false, debounce: { scroll: 0, resize: 50 } }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, stencil: false, powerPreference: 'high-performance' }}
        camera={{ fov: CAMERA.fov, position: [0, 0, CAMERA.z], near: 0.1, far: 80 }}
        style={{ position: 'absolute', inset: 0 }}
        onCreated={({ gl, invalidate }) => {
          gl.toneMapping = NeutralToneMapping
          gl.toneMappingExposure = 1.0
          setGapInvalidate(invalidate)
          gl.domElement.addEventListener(
            'webglcontextlost',
            (e) => {
              e.preventDefault()
              onFail?.()
            },
            { once: true },
          )
          requestAnimationFrame(() => requestAnimationFrame(() => onReady?.()))
        }}
      >
        <ambientLight intensity={0.25} color="#dbe7ff" />
        <Environment frames={1} resolution={256}>
          <Lightformer form="rect" intensity={5} color="#ffffff" position={[-3, 6, 6]} scale={[12, 2.2, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={2.4} color="#4f97ff" position={[9, 0, 4]} scale={[3, 12, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={2} color="#66d9ef" position={[0, -7, 3]} scale={[16, 2, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={1.0} color="#2f63cf" position={[0, 0, 14]} scale={[24, 10, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={1.2} color="#e9f0fb" position={[0, 0, -12]} scale={[30, 20, 1]} target={[0, 0, 0]} />
          <Lightformer form="ring" intensity={3} color="#ffffff" position={[-7, 3, -4]} scale={3} target={[0, 0, 0]} />
        </Environment>
        <GapBars tagEls={tagEls} />
      </Canvas>
    </Boundary>
  )
}

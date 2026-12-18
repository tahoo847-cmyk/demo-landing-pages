import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, RoundedBox } from '@react-three/drei'
import { Component, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { engineMotion as M, setEngineInvalidate, smooth, span } from './engineMotion'

// "The Intelligence Engine" — procedural, no external asset.
// Three glass information planes (operations · risk & compliance ·
// performance) begin separated and misaligned (State 01), lock into precise
// alignment while structural posts rise and luminous paths connect each plane
// to a central conduit (State 02), then light travels up through the aligned
// planes to a decision point (State 03). No data or figures are depicted.

const W = 4.8
const D = 3.2
const LAYERS = [
  { key: 'ops', y: -1.35, off: { x: -1.0, z: 0.5, ry: 0.42, rx: 0.1, dy: -1.0 } },
  { key: 'risk', y: 0, off: { x: 0.85, z: -0.6, ry: -0.34, rx: -0.07, dy: 0 } },
  { key: 'perf', y: 1.35, off: { x: -0.35, z: 0.7, ry: 0.55, rx: 0.12, dy: 1.0 } },
]
const CONDUIT = { x: 0.9, z: -0.2 } // where the information converges

// ---------- per-layer information patterns (instanced, flat, luminous) ----------
function patternFor(key) {
  const out = []
  if (key === 'ops') {
    // process flows: dashed tracks
    for (let r = 0; r < 6; r++)
      for (let c = 0; c < 8; c++) {
        if ((r + c) % 5 === 0) continue
        out.push({ x: -1.95 + c * 0.5 + (r % 2) * 0.12, z: -1.15 + r * 0.46, sx: 0.3, sz: 0.045 })
      }
  } else if (key === 'risk') {
    // control boundaries: nested rectangles
    ;[
      [3.9, 2.5],
      [2.9, 1.8],
      [1.9, 1.1],
    ].forEach(([w, d]) => {
      out.push({ x: 0, z: -d / 2, sx: w, sz: 0.035 }, { x: 0, z: d / 2, sx: w, sz: 0.035 })
      out.push({ x: -w / 2, z: 0, sx: 0.035, sz: d }, { x: w / 2, z: 0, sx: 0.035, sz: d })
    })
  } else {
    // performance: an even matrix of indicators
    for (let i = 0; i < 12; i++) for (let k = 0; k < 7; k++) out.push({ x: -1.98 + i * 0.36, z: -1.08 + k * 0.36, sx: 0.07, sz: 0.07 })
  }
  return out
}

function Layer({ layer, index, refs }) {
  const pat = useMemo(() => patternFor(layer.key), [layer.key])
  const inst = useRef()
  const geo = useMemo(() => new THREE.BoxGeometry(1, 0.012, 1), [])
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#66d9ef', transparent: true, opacity: 0.35, toneMapped: false }), [])
  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    pat.forEach((d, i) => {
      o.position.set(d.x, 0.045, d.z)
      o.scale.set(d.sx, 1, d.sz)
      o.updateMatrix()
      inst.current.setMatrixAt(i, o.matrix)
    })
    inst.current.instanceMatrix.needsUpdate = true
  }, [pat])
  useEffect(() => () => (geo.dispose(), mat.dispose()), [geo, mat])
  refs.patMats[index] = mat

  const rim = (
    <meshStandardMaterial color="#dfe7f2" metalness={0.75} roughness={0.32} envMapIntensity={2.6} />
  )
  return (
    <group ref={(el) => (refs.layers[index] = el)}>
      <RoundedBox args={[W, 0.06, D]} radius={0.025} smoothness={2}>
        <meshPhysicalMaterial
          color="#8fb8ff"
          transparent
          opacity={0.16}
          roughness={0.05}
          metalness={0.1}
          clearcoat={1}
          envMapIntensity={2}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </RoundedBox>
      {/* aluminium frame */}
      <mesh position={[0, 0, D / 2]}>
        <boxGeometry args={[W + 0.08, 0.09, 0.06]} />
        {rim}
      </mesh>
      <mesh position={[0, 0, -D / 2]}>
        <boxGeometry args={[W + 0.08, 0.09, 0.06]} />
        {rim}
      </mesh>
      <mesh position={[W / 2, 0, 0]}>
        <boxGeometry args={[0.06, 0.09, D]} />
        {rim}
      </mesh>
      <mesh position={[-W / 2, 0, 0]}>
        <boxGeometry args={[0.06, 0.09, D]} />
        {rim}
      </mesh>
      <instancedMesh ref={inst} args={[geo, mat, pat.length]} />
    </group>
  )
}

// ---------- luminous paths from each plane into the conduit ----------
function usePaths() {
  return useMemo(() => {
    const starts = [
      [-1.9, -0.9],
      [-1.6, 1.0],
      [1.9, 1.1],
      [1.7, -1.2],
    ]
    return LAYERS.flatMap((L, li) =>
      starts.map(([x, z], k) => {
        const a = new THREE.Vector3(x, L.y + 0.05, z)
        const b = new THREE.Vector3(CONDUIT.x, L.y + 0.05, CONDUIT.z)
        const m = a.clone().lerp(b, 0.5).add(new THREE.Vector3(0, 0.1, 0))
        const curve = new THREE.CatmullRomCurve3([a, m, b])
        const geo = new THREE.TubeGeometry(curve, 48, 0.014, 6, false)
        return { li, k, curve, geo, count: geo.index.count }
      }),
    )
  }, [])
}

function Scene() {
  const { camera, invalidate } = useThree()
  const root = useRef()
  const refs = useRef({ layers: [], patMats: [] }).current
  const posts = useRef([])
  const core = useRef()
  const coreMat = useRef()
  const node = useRef()
  const nodeMat = useRef()
  const lens = useRef()
  const pulses = useRef([])
  const pathMeshes = useRef([])
  const key = useRef()
  const paths = usePaths()
  const pv = useRef({ x: 0, y: 0 })
  useEffect(() => () => paths.forEach((p) => p.geo.dispose()), [paths])

  const CAM = useMemo(
    () => ({
      s1: { p: new THREE.Vector3(7.2, 4.6, 10.2), l: new THREE.Vector3(0, 0, 0) },
      s2: { p: new THREE.Vector3(5.8, 2.6, 8.9), l: new THREE.Vector3(0.2, 0.1, 0) },
      s3: { p: new THREE.Vector3(5.6, 3.2, 8.6), l: new THREE.Vector3(0.2, 0.55, 0) },
      end: { p: new THREE.Vector3(6.2, 3.6, 9.2), l: new THREE.Vector3(0.2, 0.5, 0) },
      cp: new THREE.Vector3(),
      cl: new THREE.Vector3(),
    }),
    [],
  )

  useFrame((_, raw) => {
    const dt = Math.min(raw, 1 / 30)
    const p = M.p
    const align = smooth(span(p, 0.3, 0.58)) // State 02 alignment
    const connect = smooth(span(p, 0.45, 0.68))
    const decide = smooth(span(p, 0.66, 0.92)) // State 03
    const settle = smooth(span(p, 0.92, 1))
    const enter = smooth(M.enter)

    // camera choreography
    const a = smooth(span(p, 0.25, 0.55))
    const b = smooth(span(p, 0.6, 0.85))
    CAM.cp.copy(CAM.s1.p).lerp(CAM.s2.p, a).lerp(CAM.s3.p, b).lerp(CAM.end.p, settle)
    CAM.cl.copy(CAM.s1.l).lerp(CAM.s2.l, a).lerp(CAM.s3.l, b).lerp(CAM.end.l, settle)
    const tx = M.pointer.x
    const ty = M.pointer.y
    pv.current.x = THREE.MathUtils.damp(pv.current.x, tx, 2.6, dt)
    pv.current.y = THREE.MathUtils.damp(pv.current.y, ty, 2.6, dt)
    camera.position.set(CAM.cp.x + pv.current.x * 0.35, CAM.cp.y + pv.current.y * 0.2, CAM.cp.z)
    camera.lookAt(CAM.cl)
    if (Math.abs(pv.current.x - tx) > 1e-4 || Math.abs(pv.current.y - ty) > 1e-4) invalidate()

    // whole assembly: rise in, then a slow scroll-linked turn
    root.current.position.y = -0.15 - 3.2 * (1 - enter)
    root.current.rotation.y = -0.35 + 0.45 * p

    // State 01 → 02: layers from separated/misaligned into precise alignment
    LAYERS.forEach((L, i) => {
      const g = refs.layers[i]
      if (!g) return
      const k = 1 - align
      g.position.set(L.off.x * k, L.y + L.off.dy * k, L.off.z * k)
      g.rotation.set(L.off.rx * k, L.off.ry * k, 0)
      const m = refs.patMats[i]
      if (m) m.opacity = 0.22 + 0.5 * connect + 0.25 * decide * (i === 2 ? 1 : 0.6)
    })
    // structural posts rise as the planes align
    posts.current.forEach((post, i) => {
      if (!post) return
      const t = smooth(span(align, 0.35 + i * 0.08, 0.85 + i * 0.04))
      post.scale.set(1, Math.max(0.001, t), 1)
      post.visible = t > 0.001
    })
    // information paths draw into the conduit
    pathMeshes.current.forEach((mesh, i) => {
      if (!mesh) return
      const d = paths[i]
      const t = smooth(span(connect, d.li * 0.12 + d.k * 0.04, 0.55 + d.li * 0.12 + d.k * 0.04))
      mesh.geometry.setDrawRange(0, Math.floor(d.count * t))
      mesh.visible = t > 0.001
    })
    // conduit core brightens; State 03 light travels upward to the decision point
    if (coreMat.current) coreMat.current.opacity = 0.15 + 0.55 * connect + 0.3 * decide
    pulses.current.forEach((s, k) => {
      if (!s) return
      const travel = (decide * 1.4 + k * 0.34) % 1
      s.position.y = -1.6 + travel * 3.9
      s.visible = decide > 0.02
      s.material.opacity = Math.sin(travel * Math.PI) * Math.min(1, decide * 3)
    })
    if (nodeMat.current) nodeMat.current.emissiveIntensity = 0.1 + 2.2 * decide
    if (lens.current) {
      lens.current.material.opacity = 0.85 * decide
      lens.current.scale.setScalar(0.6 + 0.4 * decide)
    }
    if (key.current) key.current.intensity = 1.1 + 0.9 * decide
  })

  const postXZ = [
    [-W / 2 + 0.02, -D / 2 + 0.02],
    [W / 2 - 0.02, -D / 2 + 0.02],
    [W / 2 - 0.02, D / 2 - 0.02],
    [-W / 2 + 0.02, D / 2 - 0.02],
  ]

  return (
    <>
      <directionalLight ref={key} position={[6, 9, 6]} intensity={1.1} color="#eaf3ff" />
      <pointLight position={[-4, 2, 3]} intensity={18} distance={14} color="#2f7dff" />
      <pointLight position={[CONDUIT.x, 3.2, CONDUIT.z]} intensity={10} distance={6} color="#9fe6ff" />
      <group ref={root} scale={0.6}>
        {LAYERS.map((L, i) => (
          <Layer key={L.key} layer={L} index={i} refs={refs} />
        ))}
        {/* structural posts grow upward from the base plane */}
        {postXZ.map(([x, z], i) => (
          <group key={i} ref={(el) => (posts.current[i] = el)} position={[x, -1.35, z]}>
            <mesh position={[0, 1.35, 0]}>
              <cylinderGeometry args={[0.028, 0.028, 2.7, 10]} />
              <meshStandardMaterial color="#c3ccda" metalness={1} roughness={0.2} envMapIntensity={1.6} />
            </mesh>
          </group>
        ))}
        {/* conduit */}
        <group position={[CONDUIT.x, 0, CONDUIT.z]}>
          <mesh position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.13, 0.13, 3.9, 24, 1, true]} />
            <meshPhysicalMaterial color="#9cc8ff" transparent opacity={0.18} roughness={0.05} clearcoat={1} envMapIntensity={2} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
          <mesh ref={core} position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.026, 0.026, 3.9, 8]} />
            <meshBasicMaterial ref={coreMat} color="#9fe6ff" transparent opacity={0.2} toneMapped={false} />
          </mesh>
          {[0, 1, 2].map((k) => (
            <mesh key={k} ref={(el) => (pulses.current[k] = el)}>
              <sphereGeometry args={[0.075, 16, 16]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0} toneMapped={false} />
            </mesh>
          ))}
          {/* decision point */}
          <mesh ref={node} position={[0, 2.38, 0]} rotation-x={Math.PI / 2}>
            <torusGeometry args={[0.42, 0.035, 16, 72]} />
            <meshStandardMaterial ref={nodeMat} color="#d9e6f5" metalness={1} roughness={0.18} emissive="#66d9ef" emissiveIntensity={0.1} envMapIntensity={1.8} />
          </mesh>
          <mesh ref={lens} position={[0, 2.38, 0]} rotation-x={-Math.PI / 2}>
            <circleGeometry args={[0.36, 48]} />
            <meshBasicMaterial color="#bff4ff" transparent opacity={0} toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
        </group>
        {paths.map((d, i) => (
          <mesh key={i} ref={(el) => (pathMeshes.current[i] = el)} geometry={d.geo}>
            <meshBasicMaterial color="#7fe3f5" toneMapped={false} />
          </mesh>
        ))}
      </group>
    </>
  )
}

class Boundary extends Component {
  constructor(p) {
    super(p)
    this.state = { failed: false }
  }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(e) {
    console.warn('[SCAS] Section 04 scene failed — static fallback.', e)
    this.props.onFail?.()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

export default function IntelligenceEngine({ onFail }) {
  return (
    <Boundary onFail={onFail}>
      <Canvas
        frameloop="demand"
        dpr={[1, 1.6]}
        gl={{ antialias: true, alpha: true, stencil: false, powerPreference: 'high-performance' }}
        camera={{ fov: 32, position: [7.2, 4.6, 10.2], near: 0.1, far: 80 }}
        resize={{ scroll: false, offsetSize: true, debounce: { scroll: 0, resize: 60 } }}
        onCreated={({ gl, invalidate }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.05
          setEngineInvalidate(invalidate)
          gl.domElement.addEventListener('webglcontextlost', (e) => (e.preventDefault(), onFail?.()), { once: true })
        }}
        style={{ position: 'absolute', inset: 0 }}
      >
        <ambientLight intensity={0.25} color="#9fbfff" />
        <Environment frames={1} resolution={128}>
          <Lightformer form="rect" intensity={3} color="#ffffff" position={[0, 7, 3]} scale={[12, 2, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={2.2} color="#66d9ef" position={[-7, 2, 4]} scale={[2, 8, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={1.8} color="#3f8cff" position={[7, 1, 2]} scale={[2, 8, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={0.5} color="#0a2342" position={[0, -6, -4]} scale={[20, 10, 1]} target={[0, 0, 0]} />
        </Environment>
        <Scene />
      </Canvas>
    </Boundary>
  )
}

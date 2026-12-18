import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { pillarMotion, smooth, span } from './pillarMotion'

// Pillar 03 — Performance & Intelligence.
// A field of data columns begins as uncoordinated noise, then resolves into a
// coherent surface whose peak is marked as the decision point.
const NX = 14
const NZ = 9
const GAP = 0.44
const PEAK = { x: 1.1, z: -0.2 }

function rand(seed) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

export default function Intelligence() {
  const mesh = useRef()
  const ring = useRef()
  const beam = useRef()
  const count = NX * NZ

  const { geo, mat, cells } = useMemo(() => {
    const g = new THREE.BoxGeometry(0.26, 1, 0.26)
    g.translate(0, 0.5, 0) // grow from the floor
    const m = new THREE.MeshStandardMaterial({ metalness: 0.35, roughness: 0.3, envMapIntensity: 1.2, emissive: '#000000' })
    const r = rand(31)
    const list = []
    for (let i = 0; i < NX; i++)
      for (let k = 0; k < NZ; k++) {
        const x = (i - (NX - 1) / 2) * GAP
        const z = (k - (NZ - 1) / 2) * GAP
        const coherent = 0.18 + 1.65 * Math.exp(-((x - PEAK.x) ** 2) / 2.4 - ((z - PEAK.z) ** 2) / 1.2)
        list.push({ x, z, noise: 0.12 + r() * 1.5, coherent })
      }
    return { geo: g, mat: m, cells: list }
  }, [])
  useEffect(() => () => (geo.dispose(), mat.dispose()), [geo, mat])

  const tmp = useMemo(() => new THREE.Object3D(), [])
  const c = useMemo(() => new THREE.Color(), [])
  const dim = useMemo(() => new THREE.Color('#25344d'), [])
  const lo = useMemo(() => new THREE.Color('#1d5fd0'), [])
  const hi = useMemo(() => new THREE.Color('#bdf3ff'), [])

  useFrame(() => {
    const p = pillarMotion.p[2]
    const f = pillarMotion.focus[2]
    const resolve = smooth(span(p, 0.08, 0.68))
    const m = mesh.current
    if (!m) return
    cells.forEach((d, i) => {
      // columns resolve in a sweep from left to right
      const local = smooth(span(resolve, (i / count) * 0.35, (i / count) * 0.35 + 0.65))
      const h = THREE.MathUtils.lerp(d.noise, d.coherent, local)
      tmp.position.set(d.x, 0, d.z)
      tmp.scale.set(1, Math.max(0.02, h), 1)
      tmp.updateMatrix()
      m.setMatrixAt(i, tmp.matrix)
      const k = (d.coherent - 0.18) / 1.65
      c.copy(dim).lerp(lo.clone().lerp(hi, k), local)
      m.setColorAt(i, c)
    })
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
    mat.emissive.set('#0a3a8a')
    mat.emissiveIntensity = 0.15 + 0.35 * f * resolve

    const mark = smooth(span(p, 0.7, 0.92))
    if (ring.current) {
      ring.current.scale.setScalar(Math.max(0.001, mark))
      ring.current.visible = mark > 0.001
    }
    if (beam.current) {
      beam.current.scale.set(1, Math.max(0.001, mark), 1)
      beam.current.visible = mark > 0.001
    }
  })

  return (
    <group rotation={[0, -0.5, 0]} position={[-0.2, -0.6, 0]}>
      <instancedMesh ref={mesh} args={[geo, mat, count]} />
      {/* floor grid plate */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.005, 0]}>
        <planeGeometry args={[NX * GAP + 0.4, NZ * GAP + 0.4]} />
        <meshStandardMaterial color="#0b1e3c" metalness={0.6} roughness={0.4} transparent opacity={0.6} />
      </mesh>
      {/* decision point: halo + beam above the resolved peak */}
      <group position={[PEAK.x, 0, PEAK.z]}>
        <mesh ref={beam} position={[0, 1.6, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 3.2, 8]} />
          <meshBasicMaterial color="#9fe6ff" transparent opacity={0.8} toneMapped={false} />
        </mesh>
        <mesh ref={ring} position={[0, 2.25, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.42, 0.02, 12, 64]} />
          <meshBasicMaterial color="#e6fbff" toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}

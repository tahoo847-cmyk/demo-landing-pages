import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { pillarMotion, smooth, span } from './pillarMotion'

// Pillar 01 — Operating Model Design.
// Three glass layers (governance · process & technology · people) holding
// function nodes in a clear hierarchy, joined by connection lines. With
// progress the layers settle into register, nodes rise and the
// relationships draw between them.
const LAYER_Y = [0, 1.35, 2.7]
const FROM = [
  { y: -0.7, x: -0.6, r: 0.2 },
  { y: 1.35, x: 0.5, r: -0.14 },
  { y: 3.6, x: -0.4, r: 0.26 },
]
const NODES = [
  // bottom: people / functions (3 × 2)
  [-1.6, -0.75], [0, -0.75], [1.6, -0.75], [-1.6, 0.75], [0, 0.75], [1.6, 0.75],
].map(([x, z]) => ({ layer: 0, x, z }))
  .concat([[-0.8, -0.5], [0.8, -0.5], [-0.8, 0.5], [0.8, 0.5]].map(([x, z]) => ({ layer: 1, x, z })))
  .concat([[-0.6, 0], [0.6, 0]].map(([x, z]) => ({ layer: 2, x, z })))
// relationships (top → middle → bottom)
const LINKS = [
  [10, 6], [10, 8], [11, 7], [11, 9], // governance → process
  [6, 0], [6, 1], [7, 1], [7, 2], [8, 3], [8, 4], [9, 4], [9, 5], // process → people
]
const NODE_COLORS = ['#9fd9ff', '#3f8cff', '#007bff']

export default function OperatingModel() {
  const layers = useRef([])
  const nodes = useRef([])
  const links = useRef([])
  const nodeMats = useRef([])

  const edgeGeo = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(5.4, 0.07, 3.1)), [])
  const linkData = useMemo(
    () =>
      LINKS.map(([a, b]) => {
        const A = NODES[a]
        const B = NODES[b]
        const start = new THREE.Vector3(A.x, LAYER_Y[A.layer] - 0.02, A.z)
        const end = new THREE.Vector3(B.x, LAYER_Y[B.layer] + 0.16, B.z)
        const dir = end.clone().sub(start)
        const len = dir.length()
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.normalize())
        return { start, len, q }
      }),
    [],
  )
  const linkGeo = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.018, 0.018, 1, 6)
    g.translate(0, -0.5, 0) // grows downward from its origin
    return g
  }, [])
  useEffect(() => () => (edgeGeo.dispose(), linkGeo.dispose()), [edgeGeo, linkGeo])

  useFrame(() => {
    const p = pillarMotion.p[0]
    const f = pillarMotion.focus[0]
    const settle = smooth(span(p, 0.0, 0.45))
    layers.current.forEach((l, i) => {
      if (!l) return
      const s = FROM[i]
      l.position.set(s.x * (1 - settle), THREE.MathUtils.lerp(s.y, LAYER_Y[i], settle), 0)
      l.rotation.y = s.r * (1 - settle)
    })
    NODES.forEach((n, k) => {
      const m = nodes.current[k]
      if (!m) return
      const t = smooth(span(p, 0.28 + n.layer * 0.07 + (k % 6) * 0.015, 0.5 + n.layer * 0.07 + (k % 6) * 0.015))
      m.scale.set(1, Math.max(0.001, t), 1)
      m.visible = t > 0.001
      const mat = nodeMats.current[k]
      if (mat) mat.emissiveIntensity = 0.25 + 0.9 * f * t
    })
    linkData.forEach((d, k) => {
      const m = links.current[k]
      if (!m) return
      const t = smooth(span(p, 0.55 + k * 0.018, 0.78 + k * 0.018))
      m.scale.set(1, Math.max(0.001, d.len * t), 1)
      m.visible = t > 0.001
    })
  })

  return (
    <group rotation={[0, -0.55, 0]} position={[0.55, -0.45, 0]}>
      {LAYER_Y.map((_, i) => (
        <group key={i} ref={(el) => (layers.current[i] = el)}>
          <RoundedBox args={[5.4, 0.07, 3.1]} radius={0.03} smoothness={2}>
            <meshPhysicalMaterial color="#6fa6ff" transparent opacity={0.14} roughness={0.08} metalness={0.2} envMapIntensity={1.6} depthWrite={false} />
          </RoundedBox>
          <lineSegments geometry={edgeGeo}>
            <lineBasicMaterial color="#66d9ef" transparent opacity={0.75} />
          </lineSegments>
          {NODES.map((n, k) =>
            n.layer === i ? (
              <group key={k} position={[n.x, 0.04, n.z]} ref={(el) => (nodes.current[k] = el)}>
                <RoundedBox args={[0.7, 0.28, 0.7]} radius={0.06} smoothness={3} position={[0, 0.14, 0]}>
                  <meshStandardMaterial
                    ref={(el) => (nodeMats.current[k] = el)}
                    color={NODE_COLORS[i]}
                    emissive={NODE_COLORS[i]}
                    emissiveIntensity={0.3}
                    metalness={0.4}
                    roughness={0.25}
                  />
                </RoundedBox>
              </group>
            ) : null,
          )}
        </group>
      ))}
      {linkData.map((d, k) => (
        <mesh key={k} ref={(el) => (links.current[k] = el)} position={d.start} quaternion={d.q} geometry={linkGeo}>
          <meshBasicMaterial color="#9fe6ff" transparent opacity={0.85} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

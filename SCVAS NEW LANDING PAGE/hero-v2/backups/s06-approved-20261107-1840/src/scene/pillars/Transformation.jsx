import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { pillarMotion, smooth, span } from './pillarMotion'

// Pillar 02 — Transformation & Execution.
// Twelve work elements start scattered and misoriented, then lock — phase by
// phase, left to right — into an ascending four-phase execution framework.
// A progress line then runs through the aligned phases.
const PHASES = 4
const ROWS = 3
const PHASE_X = [-2.4, -0.8, 0.8, 2.4]
const STEP_Y = 0.62
const ROW_Z = [-0.85, 0, 0.85]
const ACCENT = ['#2f6fdc', '#1f86f0', '#38aef0', '#66d9ef']
const DIM = new THREE.Color('#2a3a55')

function rand(seed) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

export default function Transformation() {
  const tiles = useRef([])
  const mats = useRef([])
  const segs = useRef([])
  const head = useRef()

  const data = useMemo(() => {
    const r = rand(7)
    const out = []
    for (let ph = 0; ph < PHASES; ph++)
      for (let row = 0; row < ROWS; row++)
        out.push({
          ph,
          to: new THREE.Vector3(PHASE_X[ph], ph * STEP_Y, ROW_Z[row]),
          from: new THREE.Vector3((r() - 0.5) * 6.5, -0.4 + r() * 3.6, (r() - 0.5) * 4),
          rot: new THREE.Euler((r() - 0.5) * 2.2, (r() - 0.5) * 2.4, (r() - 0.5) * 2.2),
          color: new THREE.Color(ACCENT[ph]),
        })
    return out
  }, [])
  const tmpC = useMemo(() => new THREE.Color(), [])

  useFrame(() => {
    const p = pillarMotion.p[1]
    const f = pillarMotion.focus[1]
    data.forEach((d, i) => {
      const m = tiles.current[i]
      if (!m) return
      const o = d.ph * 0.1 + (i % ROWS) * 0.025
      const t = smooth(span(p, 0.04 + o, 0.34 + o))
      m.position.lerpVectors(d.from, d.to, t)
      m.rotation.set(d.rot.x * (1 - t), d.rot.y * (1 - t), d.rot.z * (1 - t))
      const mat = mats.current[i]
      if (mat) {
        tmpC.copy(DIM).lerp(d.color, t)
        mat.color.copy(tmpC)
        mat.emissive.copy(tmpC)
        mat.emissiveIntensity = 0.12 + 0.55 * t * (0.5 + 0.5 * f)
      }
    })
    // progress line through the phases
    segs.current.forEach((s, k) => {
      if (!s) return
      const t = smooth(span(p, 0.62 + k * 0.08, 0.72 + k * 0.08))
      s.scale.set(Math.max(0.001, t), 1, 1)
      s.visible = t > 0.001
    })
    if (head.current) {
      const t = smooth(span(p, 0.86, 0.96))
      head.current.scale.setScalar(Math.max(0.001, t))
      head.current.visible = t > 0.001
    }
  })

  // segments between phase tops (front edge)
  const segData = useMemo(
    () =>
      [0, 1, 2].map((k) => {
        const a = new THREE.Vector3(PHASE_X[k], k * STEP_Y + 0.2, 1.45)
        const b = new THREE.Vector3(PHASE_X[k + 1], (k + 1) * STEP_Y + 0.2, 1.45)
        const len = a.distanceTo(b)
        const ang = Math.atan2(b.y - a.y, b.x - a.x)
        return { a, len, ang }
      }),
    [],
  )

  return (
    <group rotation={[0, -0.5, 0]} position={[0.1, -0.7, 0]} scale={1.12}>
      {data.map((d, i) => (
        <group key={i} ref={(el) => (tiles.current[i] = el)}>
          <RoundedBox args={[1.2, 0.18, 0.66]} radius={0.05} smoothness={3}>
            <meshStandardMaterial ref={(el) => (mats.current[i] = el)} metalness={0.45} roughness={0.22} envMapIntensity={1.3} />
          </RoundedBox>
        </group>
      ))}
      {segData.map((s, k) => (
        <group key={k} position={s.a} rotation={[0, 0, s.ang]}>
          <mesh ref={(el) => (segs.current[k] = el)} position={[0, 0, 0]}>
            <boxGeometry args={[s.len, 0.035, 0.035]} />
            <meshBasicMaterial color="#9fe6ff" toneMapped={false} />
          </mesh>
        </group>
      ))}
      <mesh ref={head} position={[PHASE_X[3] + 0.05, 3 * STEP_Y + 0.2, 1.45]}>
        <sphereGeometry args={[0.09, 16, 16]} />
        <meshBasicMaterial color="#e6fbff" toneMapped={false} />
      </mesh>
    </group>
  )
}

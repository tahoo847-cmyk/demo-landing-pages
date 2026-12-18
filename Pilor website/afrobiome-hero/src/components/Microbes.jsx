import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { addRim, normalise } from '../materials'
import { motion } from '../state'

function restyle(scene, { body, emissive, rim, hair }) {
  const cache = new Map()
  scene.traverse((o) => {
    if (!o.isMesh) return
    const src = o.material
    if (!cache.has(src)) {
      const isHair = !src.map
      const m = new THREE.MeshPhysicalMaterial({
        map: src.map || null,
        normalMap: src.normalMap || null,
        color: new THREE.Color(isHair ? hair : body),
        emissive: new THREE.Color(emissive),
        emissiveMap: src.map || null,
        emissiveIntensity: isHair ? 0.9 : 0.45,
        roughness: 0.35,
        clearcoat: 0.8,
        clearcoatRoughness: 0.25,
        transparent: isHair,
        opacity: isHair ? 0.75 : 1,
        side: THREE.DoubleSide,
      })
      if (m.map) m.map.colorSpace = THREE.SRGBColorSpace
      addRim(m, rim, 2.0, isHair ? 1.4 : 1.8)
      cache.set(src, m)
    }
    o.material = cache.get(src)
  })
  return scene
}

// Deterministic pseudo-random
const rand = (i, s = 1) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453
  return x - Math.floor(x)
}

function Floater({ base, data }) {
  const ref = useRef()
  const obj = useMemo(() => base.clone(true), [base])
  useFrame((state, dt) => {
    const t = state.clock.elapsedTime + data.phase
    const g = ref.current
    // depth-based parallax: nearer organisms move more with pointer/scroll
    const depth = THREE.MathUtils.mapLinear(data.pos[2], -8, 6, 0.2, 1.4)
    g.position.set(
      data.pos[0] + Math.sin(t * data.speed) * data.amp + motion.mx * 0.25 * depth,
      data.pos[1] + Math.cos(t * data.speed * 0.8) * data.amp * 0.8 - motion.my * 0.15 * depth + motion.scroll * data.lift,
      data.pos[2] + motion.scroll * depth * 1.5
    )
    g.rotation.x = data.rot[0] + Math.sin(t * 0.3) * 0.4
    g.rotation.y = data.rot[1] + t * data.spin
    g.rotation.z = data.rot[2] + Math.cos(t * 0.25) * 0.3
  })
  return (
    <group ref={ref} scale={data.scale}>
      <primitive object={obj} />
    </group>
  )
}

// Floating bacteria (purple, hairy rods) — positioned to echo the reference image
const BACTERIA = [
  { pos: [-0.35, -1.75, 2.6], scale: 0.8, rot: [0.25, 0.4, -0.55] }, // big hairy one, lower centre
  { pos: [0.75, -0.95, 1.8], scale: 0.5, rot: [0.1, 1.2, 0.15] }, // near intestine base
  { pos: [-0.2, 0.55, -0.6], scale: 0.32, rot: [0.3, 0.2, 0.6] }, // left of intestine, mid-high
  { pos: [4.4, -1.2, 1.6], scale: 0.62, rot: [0.2, -0.6, 0.35] }, // right-bottom
  { pos: [6.1, 0.0, 0.0], scale: 0.48, rot: [0, 0.3, 0.9] }, // far right
  { pos: [4.6, 1.5, -1.6], scale: 0.26, rot: [0.4, 0.1, -0.8] },
]
// Background microbes (smaller, cooler, deeper)
const MICROBES = [
  { pos: [-3.4, 1.8, -5], scale: 0.32 },
  { pos: [0.2, 2.3, -6], scale: 0.26 },
  { pos: [6.5, 2.1, -4], scale: 0.34 },
  { pos: [2.2, -1.9, -3], scale: 0.24 },
  { pos: [-5.5, -0.4, -6], scale: 0.3 },
  { pos: [7.4, -1.3, -5], scale: 0.28 },
]

export default function Microbes() {
  const bac = useGLTF('/models/bacterium.glb')
  const mic = useGLTF('/models/microbe.glb')

  const bacBase = useMemo(
    () => normalise(restyle(bac.scene.clone(true), { body: '#c06cff', emissive: '#7a2bd6', rim: '#e3a6ff', hair: '#f0b8ff' }), 1.6),
    [bac.scene]
  )
  const micBase = useMemo(
    () => normalise(restyle(mic.scene.clone(true), { body: '#8fd0ff', emissive: '#3c5fd8', rim: '#a8d8ff', hair: '#b9e2ff' }), 1.2),
    [mic.scene]
  )

  const bacteria = useMemo(
    () =>
      BACTERIA.map((b, i) => ({
        ...b,
        phase: rand(i) * 10,
        speed: 0.25 + rand(i, 2) * 0.3,
        amp: 0.08 + rand(i, 3) * 0.12,
        spin: (rand(i, 4) - 0.5) * 0.15,
        lift: 0.4 + rand(i, 5) * 0.8,
      })),
    []
  )
  const microbes = useMemo(
    () =>
      MICROBES.map((b, i) => ({
        ...b,
        rot: [rand(i, 6) * 6, rand(i, 7) * 6, rand(i, 8) * 6],
        phase: rand(i, 9) * 10,
        speed: 0.2 + rand(i, 10) * 0.25,
        amp: 0.15 + rand(i, 11) * 0.2,
        spin: (rand(i, 12) - 0.5) * 0.4,
        lift: 0.3,
      })),
    []
  )

  return (
    <group>
      {bacteria.map((d, i) => (
        <Floater key={'b' + i} base={bacBase} data={d} />
      ))}
      {microbes.map((d, i) => (
        <Floater key={'m' + i} base={micBase} data={d} />
      ))}
    </group>
  )
}

useGLTF.preload('/models/bacterium.glb')
useGLTF.preload('/models/microbe.glb')

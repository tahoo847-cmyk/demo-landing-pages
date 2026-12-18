import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { motion } from '../motion'

// "Building Modern Glass" by overfota1988 (CC BY 4.0). The model ships with
// 21 untextured grey materials; here they are re-tuned by name. Interior
// geometry (floors, walls, stairs, glass rails) is real; the warm lighting
// is added by the scene. No furniture or planting is added or implied.
export const TARGET_HEIGHT = 9

const glass = () =>
  new THREE.MeshPhysicalMaterial({
    color: '#7fa8dc',
    metalness: 0.2,
    roughness: 0.04,
    transparent: true,
    opacity: 0.2,
    envMapIntensity: 1.9,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    side: THREE.DoubleSide,
    depthWrite: false,
  })
const railGlass = () =>
  new THREE.MeshPhysicalMaterial({
    color: '#cfe4ff',
    metalness: 0,
    roughness: 0.05,
    transparent: true,
    opacity: 0.18,
    envMapIntensity: 1.2,
    side: THREE.DoubleSide,
    depthWrite: false,
  })
const metal = (color = '#1b2533', rough = 0.32) =>
  new THREE.MeshStandardMaterial({ color, metalness: 0.9, roughness: rough, envMapIntensity: 1.3 })
const matte = (color, rough = 0.75, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, metalness: 0, roughness: rough, ...extra })

function materialFor(name) {
  const n = name.toLowerCase()
  if (n === 'glass' || n.startsWith('glass_curtain')) return glass()
  if (n.startsWith('rail_glass')) return railGlass()
  if (n.includes('mullion') || n.includes('frame') || n.includes('rail_metal') || n.includes('support'))
    return metal('#1a2330', 0.3)
  if (n.includes('composite')) return metal('#4a5d78', 0.26)
  if (n.includes('door_panel')) return metal('#202a37', 0.35)
  if (n === 'roof_30cm_interior_face')
    // ceilings read as warm luminous panels — the building's interior light
    return matte('#f3e2c4', 0.6, { emissive: new THREE.Color('#ffd9a3'), emissiveIntensity: 0.9 })
  if (n.startsWith('roof')) return metal('#2a3442', 0.45)
  if (n.startsWith('floor')) return matte('#b9ad9b', 0.55)
  if (n.includes('tread') || n.includes('riser')) return matte('#e6e1d8', 0.5, { emissive: new THREE.Color('#ffcf94'), emissiveIntensity: 0.12 })
  if (n.includes('wall')) return matte('#a79f93', 0.8)
  return matte('#3a4452', 0.6)
}

export default function Building({ url, onBounds }) {
  const { scene } = useGLTF(url)
  const root = useRef()

  const { model, mats, bounds } = useMemo(() => {
    const m = scene.clone(true)
    const created = []
    m.traverse((o) => {
      if (!o.isMesh) return
      const mat = materialFor(o.material?.name || '')
      created.push(mat)
      o.material = mat
      o.renderOrder = mat.transparent ? 2 : 0
    })
    const box = new THREE.Box3().setFromObject(m)
    const size = box.getSize(new THREE.Vector3())
    const k = TARGET_HEIGHT / size.y
    m.scale.setScalar(k)
    const c = box.getCenter(new THREE.Vector3())
    m.position.set(-c.x * k, -box.min.y * k, -c.z * k)
    return { model: m, mats: created, bounds: { w: size.x * k, h: size.y * k, d: size.z * k } }
  }, [scene])

  useEffect(() => onBounds?.(bounds), [bounds, onBounds])
  useEffect(() => () => mats.forEach((m) => m.dispose()), [mats])

  useFrame(() => {
    const i = Math.min(1, Math.max(0, motion.intro))
    const e = 1 - Math.pow(1 - i, 3)
    if (root.current) root.current.position.x = (1 - e) * 2.4
    // interior warmth rises with the scene light
    const l = motion.light
    for (const m of mats) if (m.emissive && m.emissiveIntensity > 0.5) m.emissiveIntensity = 0.35 + 0.75 * l
  })

  return (
    <group ref={root}>
      <primitive object={model} />
      <InteriorLights bounds={bounds} />
      <BaseLight bounds={bounds} />
    </group>
  )
}

// Warm light inside each storey so the real floors, walls and stairs glow
// through the glass. A few point lights only (performance).
function InteriorLights({ bounds }) {
  const lights = useRef([])
  const levels = [0.18, 0.5, 0.82]
  useFrame(() => {
    const l = motion.light
    lights.current.forEach((p) => p && (p.intensity = 10 + 46 * l))
  })
  return levels.flatMap((t, li) =>
    [-0.22, 0.22].map((xo, xi) => (
      <pointLight
        key={`${li}-${xi}`}
        ref={(el) => (lights.current[li * 2 + xi] = el)}
        position={[bounds.w * xo, bounds.h * t, bounds.d * (xi ? 0.12 : -0.12)]}
        color="#ffc98a"
        distance={bounds.w * 1.1}
        decay={1.6}
        intensity={10}
      />
    )),
  )
}

// Scene addition (not part of the model): warm light spilling from the ground
// floor onto the water — a soft radial glow, no geometry implied.
function BaseLight({ bounds }) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const g = c.getContext('2d')
    const r = g.createRadialGradient(128, 128, 0, 128, 128, 128)
    r.addColorStop(0, 'rgba(255,214,160,0.55)')
    r.addColorStop(0.45, 'rgba(255,190,120,0.18)')
    r.addColorStop(1, 'rgba(255,190,120,0)')
    g.fillStyle = r
    g.fillRect(0, 0, 256, 256)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }, [])
  useEffect(() => () => tex.dispose(), [tex])
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 0]} renderOrder={1}>
      <planeGeometry args={[bounds.w * 1.9, bounds.d * 1.9]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>
  )
}

useGLTF.preload('/models/building-modern-glass.glb')

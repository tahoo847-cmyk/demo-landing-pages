import { useEffect, useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { MeshPhysicalMaterial, Color, MathUtils } from 'three'
import { heroState } from './heroState'

export const MODEL_URL = '/models/student-cribs-building.glb'
useGLTF.preload(MODEL_URL, '/draco/')

/**
 * Enhanced building (Phase 3 Blender work, exported as GLB).
 * Materials arrive as glTF PBR; a few are tuned here for real-time lighting.
 */
export default function Building() {
  const { scene } = useGLTF(MODEL_URL, '/draco/')

  const glass = useMemo(
    () =>
      new MeshPhysicalMaterial({
        name: 'M_Glass_RT',
        color: new Color('#0d1317'),
        metalness: 0.15,
        roughness: 0.035,
        transparent: true,
        opacity: 0.86,
        clearcoat: 1,
        clearcoatRoughness: 0.02,
        envMapIntensity: 2.4,
        ior: 1.5,
        depthWrite: false,
      }),
    [],
  )

  useEffect(() => {
    const owned = [glass]
    scene.traverse((o) => {
      if (!o.isMesh) return
      const m = o.material
      const name = m?.name || ''
      o.castShadow = !name.startsWith('M_Glass')
      o.receiveShadow = true
      if (name.startsWith('M_Glass')) {
        o.material = glass
        o.renderOrder = 2
        return
      }
      for (const t of [m.map, m.normalMap, m.roughnessMap, m.metalnessMap]) {
        if (t) t.anisotropy = 8
      }
      if (name === 'M_Brick') {
        m.envMapIntensity = 0.55
        m.normalScale?.set(1.1, 1.1)
      } else if (name === 'M_Concrete' || name === 'M_Stone') {
        m.envMapIntensity = 0.7
        m.normalScale?.set(0.6, 0.6)
      } else if (name === 'M_Soffit') {
        m.envMapIntensity = 0.5
      } else if (name === 'M_Roof') {
        m.color = new Color('#8a8580')
      } else if (name === 'M_Metal') {
        m.envMapIntensity = 1.2
      } else if (name === 'M_InteriorLit') {
        m.emissiveIntensity = 0.55
        m.color = new Color('#2a241d')
      } else if (name === 'M_Lobby') {
        m.emissiveIntensity = 1.1
      } else if (name === 'M_Interior') {
        m.envMapIntensity = 0.2
      } else if (name === 'M_Garage') {
        m.envMapIntensity = 0.6
      }
    })
    return () => owned.forEach((m) => m.dispose())
  }, [scene, glass])

  // Stage 2 lighting cue: the lobby and lit rooms glow warmer as the camera reaches the entrance
  const glow = useMemo(() => {
    const out = {}
    scene.traverse((o) => {
      if (o.isMesh && (o.material?.name === 'M_Lobby' || o.material?.name === 'M_InteriorLit')) out[o.material.name] = o.material
    })
    return out
  }, [scene])
  useFrame(() => {
    const t = MathUtils.smoothstep(heroState.scroll, 0.72, 1.0)
    if (glow.M_Lobby) glow.M_Lobby.emissiveIntensity = 1.1 + 3.6 * t
    // at the threshold the glazing reflects less and opens up, so the warm lobby reads through it
    glass.opacity = 0.86 - 0.46 * t
    glass.envMapIntensity = 2.4 - 1.5 * t
    if (glow.M_InteriorLit) glow.M_InteriorLit.emissiveIntensity = 0.55 + 0.35 * t
  })

  return <primitive object={scene} />
}

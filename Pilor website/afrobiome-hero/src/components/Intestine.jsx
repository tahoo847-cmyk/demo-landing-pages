import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { addRim, normalise } from '../materials'
import { motion } from '../state'
import { Q } from '../quality'

// Hero intestine — original geometry & textures, restyled as a luminous, translucent organ.
export default function Intestine({ size = 4.4, ...props }) {
  const { scene } = useGLTF('/models/intestine.glb')
  const ref = useRef()

  const model = useMemo(() => {
    const root = scene.clone(true)
    root.traverse((o) => {
      if (!o.isMesh) return
      const src = o.material
      // peach-pink, softly translucent tissue: transmission + attenuation fakes subsurface scattering
      const m = new THREE.MeshPhysicalMaterial({
        normalMap: src.normalMap,
        normalScale: new THREE.Vector2(0.9, 0.9),
        color: new THREE.Color('#ffc2b0'),
        emissive: new THREE.Color('#ff8a7a'),
        emissiveIntensity: Q.transmission ? 0.12 : 0.2, // compensate glow when transmission is off
        roughness: 0.3,
        metalness: 0,
        transmission: Q.transmission ? 0.32 : 0,
        thickness: 1.4,
        ior: 1.38,
        attenuationColor: new THREE.Color('#ff8f6e'),
        attenuationDistance: 0.9,
        clearcoat: 0.85,
        clearcoatRoughness: 0.22,
        sheen: 1,
        sheenColor: new THREE.Color('#ffd7c0'),
        sheenRoughness: 0.45,
        specularColor: new THREE.Color('#ffe2b8'),
        envMapIntensity: 1.0,
      })
      addRim(m, '#ffcf96', 2.4, 0.9) // controlled golden edge light
      o.material = m
      o.castShadow = Q.shadows > 0
      o.receiveShadow = false
    })
    return normalise(root, size)
  }, [scene, size])

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    const g = ref.current
    // gentle peristaltic breathing + scroll-driven turn
    const breathe = 1 + Math.sin(t * 1.1) * 0.012
    const s = (0.82 + motion.intro * 0.18) * breathe
    g.scale.setScalar(s)
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, Math.sin(t * 0.25) * 0.12 + motion.scroll * 0.9 + motion.mx * 0.08, 3, dt)
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -motion.my * 0.05 + motion.scroll * 0.15, 3, dt)
    g.position.y = Math.sin(t * 0.6) * 0.06
  })

  return (
    <group {...props}>
      <group ref={ref}>
        <primitive object={model} />
      </group>
    </group>
  )
}

useGLTF.preload('/models/intestine.glb')

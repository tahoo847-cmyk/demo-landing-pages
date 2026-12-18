import { Suspense, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { AdaptiveDpr } from '@react-three/drei'
import { AgXToneMapping, PCFShadowMap, SRGBColorSpace } from 'three'
import Building from './Building'
import Surroundings from './Surroundings'
import CameraRig from './CameraRig'

/** Fires once the scene has actually rendered a few frames (shaders compiled, textures uploaded). */
function ReadySignal({ onReady }) {
  const frames = useRef(0)
  const done = useRef(false)
  useFrame(() => {
    if (done.current) return
    if (++frames.current > 3) {
      done.current = true
      onReady?.()
    }
  })
  return null
}

export default function HeroCanvas({ onReady, onError }) {
  return (
    <Canvas
      className="hero__canvas"
      shadows={{ type: PCFShadowMap }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', stencil: false }}
      camera={{ position: [27, 4, 46], fov: 50, near: 0.5, far: 900 }}
      onCreated={({ gl, scene }) => {
        if (import.meta.env.DEV) window.__scene = scene // dev-only inspection hook
        gl.setClearColor(0x000000, 0)
        gl.toneMapping = AgXToneMapping
        gl.toneMappingExposure = 1.05
        gl.outputColorSpace = SRGBColorSpace
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault()
          onError?.(new Error('WebGL context lost'))
        })
      }}
    >
      <CameraRig />
      <Suspense fallback={null}>
        <Surroundings />
        <Building />
        <ReadySignal onReady={onReady} />
      </Suspense>
      <AdaptiveDpr pixelated={false} />
    </Canvas>
  )
}

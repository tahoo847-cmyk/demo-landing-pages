import { Canvas } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { Component } from 'react'
import { NeutralToneMapping } from 'three'
import { setInvalidate } from '../motion'
import Sculpture, { CAMERA } from './Sculpture'

class SceneBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { failed: false }
  }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(err) {
    console.warn('[SCAS] 3D scene failed, showing static fallback.', err)
    this.props.onFail?.()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

export default function Scene({ onReady, onFail, labelEls }) {
  return (
    <SceneBoundary onFail={onFail}>
      <Canvas
        frameloop="demand"
        // measure on real layout resizes only — not on scroll, where the
        // departure transform (scale) would be captured as a canvas resize
        resize={{ scroll: false, debounce: { scroll: 0, resize: 50 } }}
        dpr={[1, 1.75]}
        shadows
        gl={{ antialias: true, alpha: true, stencil: false, powerPreference: 'high-performance' }}
        camera={{ fov: CAMERA.fov, position: [0, 0, CAMERA.z], near: 0.1, far: 80 }}
        style={{ position: 'absolute', inset: 0 }}
        onCreated={({ gl, invalidate }) => {
          // Neutral tone mapping keeps saturated brand blues from drifting violet (ACES does)
          gl.toneMapping = NeutralToneMapping
          gl.toneMappingExposure = 1.0
          setInvalidate(invalidate)
          gl.domElement.addEventListener(
            'webglcontextlost',
            (e) => {
              e.preventDefault()
              onFail?.()
            },
            { once: true },
          )
          // give the environment map a frame to bake before revealing
          requestAnimationFrame(() => requestAnimationFrame(() => onReady?.()))
        }}
      >
        <ambientLight intensity={0.12} color="#9fb8ff" />

        {/* Procedural studio lighting — no external HDRI download */}
        <Environment frames={1} resolution={256}>
          <Lightformer form="rect" intensity={5} color="#ffffff" position={[-3, 6, 6]} scale={[12, 2.2, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={2.6} color="#4f97ff" position={[9, 0, 4]} scale={[3, 12, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={2.2} color="#66d9ef" position={[0, -7, 3]} scale={[16, 2, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={1.1} color="#2556d0" position={[0, 0, 14]} scale={[24, 10, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={0.8} color="#0a2342" position={[0, 0, -12]} scale={[30, 20, 1]} target={[0, 0, 0]} />
          <Lightformer form="ring" intensity={3} color="#dfe9ff" position={[-7, 3, -4]} scale={3} target={[0, 0, 0]} />
        </Environment>

        <Sculpture labelEls={labelEls} />
      </Canvas>
    </SceneBoundary>
  )
}

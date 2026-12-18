import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { Component, useRef } from 'react'
import * as THREE from 'three'
import { pillarMotion, setPillarInvalidate } from './pillarMotion'
import OperatingModel from './OperatingModel'
import Transformation from './Transformation'
import Intelligence from './Intelligence'

const SCENES = [OperatingModel, Transformation, Intelligence]

class Boundary extends Component {
  constructor(p) {
    super(p)
    this.state = { failed: false }
  }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(e) {
    console.warn('[SCAS] pillar scene failed', e)
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

// Hover tilt + focus lighting shared by all three compositions.
function Rig({ index, children }) {
  const g = useRef()
  const key = useRef()
  const cur = useRef({ x: 0, y: 0 })
  const { invalidate } = useThree()
  useFrame((_, raw) => {
    const dt = Math.min(raw, 1 / 30)
    const t = pillarMotion.tilt[index]
    const c = cur.current
    c.x = THREE.MathUtils.damp(c.x, t.x, 5, dt)
    c.y = THREE.MathUtils.damp(c.y, t.y, 5, dt)
    if (g.current) g.current.rotation.set(-c.y * 0.12, c.x * 0.22, 0)
    if (key.current) key.current.intensity = 0.9 + 1.4 * pillarMotion.focus[index]
    if (Math.abs(c.x - t.x) > 1e-4 || Math.abs(c.y - t.y) > 1e-4) invalidate()
  })
  return (
    <>
      <directionalLight ref={key} position={[4, 7, 6]} color="#e6f2ff" intensity={1} />
      <group ref={g}>{children}</group>
    </>
  )
}

export default function PillarCanvas({ index, camera }) {
  const Scene = SCENES[index]
  return (
    <Boundary>
      <Canvas
        frameloop="demand"
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, stencil: false, powerPreference: 'high-performance' }}
        camera={{ fov: 32, position: camera?.pos || [0, 3.4, 10], near: 0.1, far: 60 }}
        // offsetSize: measure layout size, not the CSS-3D-transformed box
        // (cards are scaled/tilted during the entrance and hand-overs)
        resize={{ scroll: false, offsetSize: true, debounce: { scroll: 0, resize: 60 } }}
        onCreated={({ gl, camera: cam, invalidate }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.05
          cam.lookAt(...(camera?.look || [0, 0.8, 0]))
          setPillarInvalidate(index, invalidate)
        }}
        style={{ position: 'absolute', inset: 0 }}
      >
        <ambientLight intensity={0.35} color="#9fbfff" />
        <Environment frames={1} resolution={128}>
          <Lightformer form="rect" intensity={2.4} color="#66d9ef" position={[-6, 4, 5]} scale={[3, 8, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={1.6} color="#3f8cff" position={[6, 3, 4]} scale={[3, 8, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={1.2} color="#ffffff" position={[0, 8, 2]} scale={[10, 2, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={0.6} color="#0a2342" position={[0, -4, -6]} scale={[20, 10, 1]} target={[0, 0, 0]} />
        </Environment>
        <Rig index={index}>
          <Scene />
        </Rig>
      </Canvas>
    </Boundary>
  )
}

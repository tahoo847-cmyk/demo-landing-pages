import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, MeshReflectorMaterial } from '@react-three/drei'
import { Component, Suspense, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { motion, setInvalidate } from '../motion'
import { MODEL_URL } from '../model'
import Building from './Building'

// Camera keyframes (world units). Building sits at the origin, base on y=0.
export const CAM = {
  fov: 30,
  // rest framing matched to the approved image (building right, base ~85%)
  rest: { pos: [-12, 0.9, 30], look: [-6.8, 5.6, 0] },
  intro: { pos: [-14.5, 2.4, 36], look: [-7.6, 6.2, 0] },
  near: { pos: [-8.6, 1.5, 23.5], look: [-3.4, 5.1, 0] },
  buildingRotY: 2.6,
}

// Dev-only framing overrides: ?ry=1.2&cp=-9,1.3,22&cl=-5.5,4.6,0
if (import.meta.env.DEV && typeof location !== 'undefined') {
  const qs = new URLSearchParams(location.search)
  const vec = (k) => qs.get(k)?.split(',').map(Number)
  if (qs.get('ry')) CAM.buildingRotY = Number(qs.get('ry'))
  if (vec('cp')) CAM.rest.pos = vec('cp')
  if (vec('cl')) CAM.rest.look = vec('cl')
  if (qs.has('still')) CAM.intro = CAM.rest
}

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const v3 = (a) => new THREE.Vector3(...a)

function Rig() {
  const { camera, invalidate } = useThree()
  const p = useRef({ x: 0, y: 0 })
  const K = useMemo(
    () => ({
      restP: v3(CAM.rest.pos),
      restL: v3(CAM.rest.look),
      introP: v3(CAM.intro.pos),
      introL: v3(CAM.intro.look),
      nearP: v3(CAM.near.pos),
      nearL: v3(CAM.near.look),
      pos: new THREE.Vector3(),
      look: new THREE.Vector3(),
    }),
    [],
  )
  useFrame((_, raw) => {
    const dt = Math.min(raw, 1 / 30)
    const i = ease(Math.min(1, Math.max(0, motion.intro)))
    const s = ease(Math.min(1, Math.max(0, motion.scroll)))
    // entrance: introP → restP, scroll: restP → nearP
    K.pos.lerpVectors(K.introP, K.restP, i).lerp(K.nearP, s)
    K.look.lerpVectors(K.introL, K.restL, i).lerp(K.nearL, s)
    // pointer parallax — small, damped, restores to rest
    const tx = motion.reduced ? 0 : motion.pointer.x
    const ty = motion.reduced ? 0 : motion.pointer.y
    p.current.x = THREE.MathUtils.damp(p.current.x, tx, 2.6, dt)
    p.current.y = THREE.MathUtils.damp(p.current.y, ty, 2.6, dt)
    camera.position.set(K.pos.x + p.current.x * 0.55, K.pos.y + p.current.y * 0.28, K.pos.z)
    camera.lookAt(K.look.x + p.current.x * 0.12, K.look.y + p.current.y * 0.06, K.look.z)
    if (Math.abs(p.current.x - tx) > 1e-4 || Math.abs(p.current.y - ty) > 1e-4) invalidate()
  })
  return null
}

function Lights() {
  const key = useRef()
  const fill = useRef()
  const { scene } = useThree()
  useFrame(() => {
    const l = motion.light
    scene.environmentIntensity = 0.35 + 0.75 * l
    if (key.current) key.current.intensity = 0.4 + 1.4 * l
    if (fill.current) fill.current.intensity = 6 + 22 * l
  })
  return (
    <>
      <ambientLight intensity={0.12} color="#7aa5ff" />
      <directionalLight ref={key} position={[-10, 14, 12]} color="#cfe2ff" intensity={0.4} />
      {/* cool rim from behind-right, echoing the sky arc */}
      <pointLight ref={fill} position={[9, 9, -6]} color="#3f8cff" distance={40} decay={1.6} intensity={6} />
    </>
  )
}

function Water() {
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, -0.02, 0]}>
      <planeGeometry args={[220, 220]} />
      <MeshReflectorMaterial
        resolution={1024}
        mirror={0.8}
        mixBlur={0.9}
        mixStrength={10}
        blur={[160, 40]}
        roughness={0.55}
        depthScale={0.9}
        minDepthThreshold={0.3}
        maxDepthThreshold={1.3}
        color="#0d2c57"
        metalness={0.65}
      />
    </mesh>
  )
}

class Boundary extends Component {
  constructor(p) {
    super(p)
    this.state = { failed: false }
  }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(e) {
    console.warn('[SCAS] 3D scene failed — showing static fallback.', e)
    this.props.onFail?.()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

export default function Scene({ onReady, onFail }) {
  return (
    <Boundary onFail={onFail}>
      <Canvas
        frameloop="demand"
        dpr={[1, 1.6]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', stencil: false }}
        camera={{ fov: CAM.fov, position: CAM.intro.pos, near: 0.1, far: 300 }}
        resize={{ scroll: false, debounce: { scroll: 0, resize: 50 } }}
        style={{ position: 'absolute', inset: 0 }}
        onCreated={({ gl, invalidate }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.05
          setInvalidate(invalidate)
          gl.domElement.addEventListener(
            'webglcontextlost',
            (e) => {
              e.preventDefault()
              onFail?.()
            },
            { once: true },
          )
          requestAnimationFrame(() => requestAnimationFrame(() => onReady?.()))
        }}
      >
        <fog attach="fog" args={['#071a36', 26, 90]} />
        <Environment frames={1} resolution={256}>
          {/* night-time studio: deep blue sky dome, cyan horizon, warm city glow */}
          <Lightformer form="rect" intensity={0.9} color="#1b4fa8" position={[0, 12, -14]} scale={[60, 14, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={2.2} color="#66d9ef" position={[-18, 3, 6]} scale={[2, 18, 1]} target={[0, 4, 0]} />
          <Lightformer form="rect" intensity={1.6} color="#3f8cff" position={[16, 6, 10]} scale={[3, 16, 1]} target={[0, 4, 0]} />
          <Lightformer form="rect" intensity={0.8} color="#ffcf9a" position={[0, 0.5, 20]} scale={[40, 1.5, 1]} target={[0, 2, 0]} />
          <Lightformer form="circle" intensity={2.5} color="#e8f4ff" position={[-6, 20, 8]} scale={4} target={[0, 0, 0]} />
        </Environment>
        <Rig />
        <Lights />
        <Water />
        {MODEL_URL && (
          <Suspense fallback={null}>
            <group rotation-y={CAM.buildingRotY}>
              <Building url={MODEL_URL} />
            </group>
          </Suspense>
        )}
      </Canvas>
    </Boundary>
  )
}

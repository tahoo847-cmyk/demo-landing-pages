import { Suspense, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, AdaptiveDpr, PerformanceMonitor } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette, Noise, DepthOfField } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import * as THREE from 'three'
import Intestine from './Intestine'
import Microbes from './Microbes'
import Pills from './Pills'
import { Tunnel, Villi, Floor, Folds } from './Tissue'
import { GodRays, Particles, OrbitRing } from './Atmosphere'
import { motion, ui } from '../state'
import { Q } from '../quality'

const OFF = (new URLSearchParams(location.search).get('off') || '').split(',') // debug: ?off=fx,villi,...
const CAM_Z = 9.2
const FOV = 35

// Composition: desktop = right column (centre ≈ 67% x, 45% y); stacked (tablet/phone) = upper half
export function useLayout() {
  const { size } = useThree()
  const aspect = size.width / size.height
  const vh = 2 * CAM_Z * Math.tan(THREE.MathUtils.degToRad(FOV / 2))
  const vw = vh * aspect
  // stacked only for narrow or portrait screens; short landscape windows keep two columns
  const stacked = size.width < 700 || aspect < 1
  if (stacked) return { stacked, ...fitStacked(size, vw, vh), vw, vh }
  return { stacked, ...fitDesktop(size, vw, vh), vw, vh }
}

// Two columns: fit intestine + pills between the measured right edge of the copy and the viewport edge
function fitDesktop(size, vw, vh) {
  const upp = vh / size.height
  const pillW = (ui.pill || 150) * upp
  const left = -vw / 2 + (ui.copyRight || size.width * 0.4) * upp + 0.15
  const right = vw / 2 - 0.2
  const k = Math.max(0.3, Math.min(1.05, (right - left - pillW) / 4.3, (vh * 0.62) / 3.7))
  const span = 4.3 * k + pillW
  const x = left + Math.max(0, right - left - span) / 2 + pillW / 2 + 2.05 * k
  return { k, x, y: vh * 0.04 }
}

// Stacked: fit the intestine + pills into the band between the nav and the top of the copy
function fitStacked(size, vw, vh) {
  const upp = vh / size.height // world units per px at z = 0
  const top = ui.navBottom
  const bottom = ui.copyTop > top + 80 ? ui.copyTop - 12 : size.height * 0.5
  const band = bottom - top
  const k = Math.max(0.2, Math.min((vw * 0.92) / 5.8, (band * upp) / 3.9))
  return { k, x: 0, y: (size.height / 2 - (top + band / 2)) * upp }
}

function CameraRig({ L }) {
  const { camera } = useThree()
  const look = useRef(new THREE.Vector3())
  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    const s = motion.scroll
    const z = CAM_Z + (1 - motion.intro) * 4 - s * 4.6
    const x = motion.mx * 0.4 + Math.sin(t * 0.15) * 0.06 + s * L.x * 0.85
    const y = -motion.my * 0.25 + Math.cos(t * 0.2) * 0.04 + s * L.y * 0.6
    camera.position.x = THREE.MathUtils.damp(camera.position.x, x, 2.5, dt)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, y, 2.5, dt)
    camera.position.z = THREE.MathUtils.damp(camera.position.z, z, 2.2, dt)
    look.current.set(s * L.x, s * L.y * 0.8, 0)
    camera.lookAt(look.current)
  })
  return null
}

function Lights({ L }) {
  const key = useRef()
  useFrame((s) => (key.current.intensity = 320 + Math.sin(s.clock.elapsedTime * 0.8) * 30))
  return (
    <>
      <hemisphereLight args={['#6a2c8a', '#2a0a26', 0.55]} />
      {/* golden shaft from the opening above */}
      <spotLight
        ref={key}
        position={[L.x - 0.6, 9, 1.5]}
        target-position={[L.x, -2, 0]}
        angle={0.36}
        penumbra={0.95}
        intensity={320}
        color="#ffc27a"
        distance={30}
        decay={2}
        castShadow={Q.shadows > 0}
        shadow-mapSize={[Q.shadows || 512, Q.shadows || 512]}
        shadow-bias={-0.0004}
        shadow-radius={6}
      />
      {/* inner warm bounce and floor glow under the intestine */}
      <pointLight position={[L.x, L.y, 2]} intensity={8} color="#ffb48a" distance={6} decay={2} />
      <pointLight position={[L.x, -2.6, 0.6]} intensity={26} color="#ffb060" distance={5} decay={2} />
      {/* violet rim lights behind */}
      <pointLight position={[L.x - 3.5, 1.5, -3]} intensity={60} color="#9b4dff" distance={14} decay={2} />
      <pointLight position={[L.x + 3.5, 1.2, -3]} intensity={60} color="#c050ff" distance={14} decay={2} />
      <pointLight position={[-3, -2.5, 4]} intensity={18} color="#ff6aa8" distance={9} decay={2} />
      <directionalLight position={[-3, 3, 7]} intensity={0.3} color="#ffd9c0" />
    </>
  )
}

function Effects({ high }) {
  return (
    <EffectComposer multisampling={0} disableNormalPass>
      {high && <DepthOfField worldFocusDistance={CAM_Z} worldFocusRange={5.5} bokehScale={4} resolutionScale={0.5} />}
      <Bloom mipmapBlur intensity={0.85} luminanceThreshold={0.62} luminanceSmoothing={0.25} radius={0.72} />
      <Noise opacity={0.03} blendFunction={BlendFunction.SOFT_LIGHT} />
      <Vignette offset={0.25} darkness={0.75} />
    </EffectComposer>
  )
}

function World() {
  const L = useLayout()
  const g = useRef()
  useFrame((state, dt) => {
    // stacked targets follow the live DOM measurement; ease into place (no jumps on resize)
    if (!g.current) return // group mounts once the models have loaded
    const T = L.stacked ? fitStacked(state.size, L.vw, L.vh) : fitDesktop(state.size, L.vw, L.vh)
    g.current.position.x = THREE.MathUtils.damp(g.current.position.x, T.x, 4, dt)
    g.current.position.y = THREE.MathUtils.damp(g.current.position.y, T.y, 4, dt)
    g.current.scale.setScalar(THREE.MathUtils.damp(g.current.scale.x, T.k, 4, dt))
  })
  const on = (k) => !OFF.includes(k)
  return (
    <>
      <CameraRig L={L} />
      {on('lights') && <Lights L={L} />}
      <Suspense fallback={null}>
        {on('env') && <Environment files="/hdri/studio.hdr" environmentIntensity={0.4} />}
        {on('tunnel') && <Tunnel />}
        {on('tunnel') && <Folds L={L} />}
        {on('floor') && <Floor />}
        {on('villi') && <Villi count={Q.villi} />}
        <group ref={g} position={[L.x, L.y, 0]} scale={L.k}>
          {on('intestine') && <Intestine size={3.7} />}
          {on('rings') && <OrbitRing rx={2.65} rz={1.25} rotation={[0.34, 0.05, -0.08]} />}
          {on('rings') && <OrbitRing rx={2.35} rz={1.05} rotation={[0.52, -0.3, 0.16]} thin />}
          {on('pills') && <Pills stacked={L.stacked} />}
        </group>
        {on('microbes') && (
          <group position={[L.stacked ? -1.7 : L.x - 2.75, L.stacked ? L.y * 0.4 : 0, 0]} scale={L.stacked ? 0.7 : 1}>
            <Microbes />
          </group>
        )}
        {on('rays') && (
          <group position={[L.x - 1.9, 0, 0]}>
            <GodRays />
          </group>
        )}
        {on('particles') && (
          <group position={[L.x - 2.05, L.y, 0]}>
            <Particles count={Q.particles} />
          </group>
        )}
        <Ready />
      </Suspense>
    </>
  )
}

let readyCb
function Ready() {
  const done = useRef(false)
  useFrame(() => {
    if (!done.current) {
      done.current = true
      readyCb?.()
    }
  })
  return null
}

export default function Scene({ onReady }) {
  readyCb = onReady
  const [high, setHigh] = useState(Q.dof)
  const [dpr, setDpr] = useState(Q.dpr)
  return (
    <Canvas
      className="scene"
      shadows={Q.shadows > 0}
      resize={{ scroll: false, debounce: { scroll: 0, resize: 0 } }}
      dpr={Math.min(dpr, window.devicePixelRatio || 1)}
      camera={{ position: [0, 0, CAM_Z + 4], fov: FOV, near: 0.1, far: 80 }}
      gl={{ antialias: false, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.1 }}
      onCreated={({ scene }) => {
        scene.background = new THREE.Color('#14051c')
        scene.fog = new THREE.FogExp2('#220a2c', 0.045)
      }}
    >
      <PerformanceMonitor
        onDecline={() => {
          setHigh(false)
          setDpr((d) => Math.max(0.8, d - 0.25))
        }}
      />
      <World />
      {!OFF.includes('fx') && <Effects high={high} />}
    </Canvas>
  )
}

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, useGLTF } from '@react-three/drei'
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { roomMotion, setRoomInvalidate } from './roomMotion'

// Section 08 — "A designer meeting room" by AGUNG.IHACKSTUFF@GMAIL.COM (Sketchfab),
// original design credit Mustafa Ahmed, CC BY 4.0. Optimised offline
// (1.91M → 0.38M triangles; see CREDITS.md). Illustrative environment only.
export const ROOM_URL = '/models/meeting-room.glb'

// Camera path through the room (model units = metres). The near end wall is at
// z = -2.6, the table runs along z from -6.7 to -20.7, windows line x = -3.8.
const KEYS = [
  { pos: [3.2, 1.9, -3.0], look: [-0.55, 0.98, -14.5], fov: 47 }, // entrance, near the end wall
  { pos: [2.75, 1.6, -4.35], look: [-0.7, 0.92, -12.8], fov: 43 }, // entering
  { pos: [2.2, 1.38, -5.5], look: [-0.95, 0.86, -11.6], fov: 39 }, // the conversation (final): table right of the copy
]
const posCurve = new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k.pos)))
const lookCurve = new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k.look)))
const fovAt = (t) => (t < 0.5 ? THREE.MathUtils.lerp(KEYS[0].fov, KEYS[1].fov, t * 2) : THREE.MathUtils.lerp(KEYS[1].fov, KEYS[2].fov, (t - 0.5) * 2))

// material refinement: keep the room's realism, retune the maroon accents and lighting toward SCAS navy
function refine(scene) {
  const navyLeather = new THREE.MeshStandardMaterial({ color: '#1a2942', roughness: 0.48, metalness: 0.05, name: 'scas-navy-leather' })
  scene.traverse((o) => {
    if (!o.isMesh) return
    const m = o.material
    o.castShadow = o.receiveShadow = false
    o.frustumCulled = true
    m.envMapIntensity = 0.55
    switch (m.name) {
      case 'Vegetation_Blur3.001': // wood wall panelling
        m.color.setScalar(0.78)
        m.roughness = 0.6
        break
      case 'Vegetation_Blur3.001_1': // ceiling, window frames, trims
        m.color.set('#b9bec7')
        m.roughness = 0.85
        break
      case 'Vegetation_Blur3.001_0': // carpet → deep charcoal
        m.color.set('#43474f')
        m.roughness = 0.95
        m.envMapIntensity = 0.2
        break
      case 'Vegetation_Blur3.001_7': // table top (light oak): soft reflections
        m.roughness = 0.32
        m.envMapIntensity = 0.85
        break
      case 'Vegetation_Blur3.001_8': // table base
        m.color.setScalar(0.55)
        break
      case 'Vegetation_Blur3.001_4': // chair seats/backs + table runners (maroon)
      case 'Vegetation_Blur3.001_3': // chair side panels (maroon)
        o.material = navyLeather
        break
      case 'Steel_Polished1': // chair bases
        m.color.set('#5a6270')
        m.metalness = 0.9
        m.roughness = 0.28
        m.envMapIntensity = 1
        break
      case 'Material_2.001': // window glazing (also the table's cable channel): tinted glass onto the dusk sky
        o.material = new THREE.MeshStandardMaterial({
          name: 'scas-window-glass',
          color: '#0b1a33',
          roughness: 0.06,
          metalness: 0.1,
          transparent: true,
          opacity: 0.32,
          depthWrite: false,
          envMapIntensity: 1.1,
          side: THREE.DoubleSide,
        })
        break
      case 'Color_A02': // ceiling downlights
        m.color.set('#fff3e2')
        m.emissive = new THREE.Color('#ffe7c4')
        m.emissiveIntensity = 2.2
        m.toneMapped = true
        break
      case 'Color_L06': // maroon vases → SCAS blue glaze
        m.color.set('#0f3a6e')
        m.roughness = 0.25
        break
      case 'Color_A01':
      case 'Color_A04_68':
        m.color.set('#1d4f8f')
        break
      case 'CarPaint_Stochastic_TurquoiseBlue':
        m.color.set('#1f6fb8')
        break
      default:
        break
    }
  })
}

// dusk sky beyond the window wall (the model's window openings are empty)
const skyMat = new THREE.ShaderMaterial({
  uniforms: { uGlow: { value: 0.95 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: `
    varying vec2 vUv; uniform float uGlow;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    void main(){
      float y = vUv.y;
      vec3 top = vec3(0.016, 0.047, 0.11);
      vec3 mid = vec3(0.035, 0.12, 0.26);
      vec3 hor = vec3(0.13, 0.32, 0.62);
      // the window openings span roughly y = 0.45..0.68 of this plane; the horizon sits inside them
      vec3 c = mix(mid, top, smoothstep(0.55, 1.0, y));
      c = mix(c, hor, exp(-pow((y - 0.5) * 9.0, 2.0)) * 0.85);
      c = mix(vec3(0.02, 0.05, 0.11), c, smoothstep(0.34, 0.47, y));
      // soft, distant city light points along the horizon (atmosphere only)
      vec2 g = vec2(vUv.x * 220.0, y * 60.0);
      vec2 id = floor(g);
      float r = h(id);
      float band = smoothstep(0.4, 0.44, y) * (1.0 - smoothstep(0.48, 0.5, y));
      float pt = step(0.93, r) * band * smoothstep(0.5, 0.0, length(fract(g) - 0.5));
      c += vec3(0.65, 0.78, 1.0) * pt * 0.55;
      gl_FragColor = vec4(c * uGlow, 1.0);
    }`,
  depthWrite: false,
  toneMapped: false,
})

function Room() {
  const { scene } = useGLTF(ROOM_URL)
  useMemo(() => refine(scene), [scene])
  return <primitive object={scene} />
}

function Lights() {
  const fills = useRef([])
  const ambient = useRef()
  const hemi = useRef()
  const moon = useRef()
  useFrame(() => {
    const L = roomMotion.light
    const k = 0.18 + 0.82 * L
    fills.current.forEach((l) => l && (l.intensity = l.userData.base * k))
    if (ambient.current) ambient.current.intensity = 0.22 + 0.18 * L
    if (hemi.current) hemi.current.intensity = 0.3 + 0.35 * L
    if (moon.current) moon.current.intensity = 0.9 - 0.25 * L
  })
  const zs = [-7, -12, -17] // three warm pools along the table (kept low for weak GPUs)
  return (
    <>
      <ambientLight ref={ambient} color="#8aa6d6" intensity={0.3} />
      <hemisphereLight ref={hemi} color="#c8d8f4" groundColor="#2a1e14" intensity={0.5} />
      {/* cool city glow through the window wall */}
      <directionalLight ref={moon} color="#5d8fe8" position={[-8, 2.4, -9]} intensity={0.8} />
      {/* warm pools from the downlights over the table */}
      {zs.map((z, i) => (
        <pointLight
          key={z}
          ref={(el) => (fills.current[i] = el)}
          color="#ffdcb4"
          position={[0.6, 2.05, z]}
          distance={8}
          decay={2}
          intensity={5.6}
          userData={{ base: 5.6 }}
        />
      ))}
      <pointLight ref={(el) => (fills.current[zs.length] = el)} color="#ffe6c8" position={[2.6, 2.5, -4.2]} distance={6} decay={2} intensity={3} userData={{ base: 3 }} />
    </>
  )
}

function CameraRig() {
  const { camera, invalidate } = useThree()
  const cur = useRef({ mx: 0, my: 0, t: -1 })
  const p = useMemo(() => new THREE.Vector3(), [])
  const l = useMemo(() => new THREE.Vector3(), [])
  useFrame((_, dt) => {
    const c = cur.current
    const d = Math.min(dt, 0.05)
    // pointer is a small damped offset on top of the scroll-driven path
    const k = roomMotion.reduced ? 0 : 1
    c.mx = THREE.MathUtils.damp(c.mx, roomMotion.mx * k, 3.2, d)
    c.my = THREE.MathUtils.damp(c.my, roomMotion.my * k, 3.2, d)
    c.t = c.t < 0 ? roomMotion.t : THREE.MathUtils.damp(c.t, roomMotion.t, 6, d)
    const t = THREE.MathUtils.clamp(c.t, 0, 1)
    posCurve.getPoint(t, p)
    lookCurve.getPoint(t, l)
    p.x += c.mx * 0.12
    p.y -= c.my * 0.05
    l.x += c.mx * 0.22
    l.y -= c.my * 0.08
    camera.position.copy(p)
    camera.lookAt(l)
    const f = fovAt(t)
    if (Math.abs(camera.fov - f) > 1e-3) {
      camera.fov = f
      camera.updateProjectionMatrix()
    }
    if (Math.abs(c.mx - roomMotion.mx * k) > 1e-4 || Math.abs(c.my - roomMotion.my * k) > 1e-4 || Math.abs(c.t - roomMotion.t) > 1e-4) invalidate()
  })
  return null
}

function Sky() {
  // restrained ambient motion: the dusk glow breathes very slowly (stops once the frame has settled)
  useFrame(({ clock }) => {
    const s = roomMotion.reduced ? 0 : 1 - roomMotion.settle * 0.6
    skyMat.uniforms.uGlow.value = 0.92 + 0.06 * Math.sin(clock.elapsedTime * 0.35) * s
  })
  return (
    <mesh position={[-4.7, 1.3, -12.3]} rotation-y={Math.PI / 2} material={skyMat} renderOrder={-1}>
      <planeGeometry args={[26, 7]} />
    </mesh>
  )
}

function Ambient() {
  // low-rate invalidation for the slow ambient glow while the section is visible
  const { invalidate } = useThree()
  useEffect(() => {
    if (roomMotion.reduced) return
    const id = setInterval(() => roomMotion.visible && invalidate(), 80)
    return () => clearInterval(id)
  }, [invalidate])
  return null
}

export default function MeetingRoom({ onReady }) {
  const ready = useRef(false)
  const [calibrated, setCalibrated] = useState(false)
  useLayoutEffect(() => () => setRoomInvalidate(null), [])
  return (
    <Canvas
      className="cx-canvas"
      frameloop="demand"
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: false, stencil: false, powerPreference: 'high-performance' }}
      camera={{ fov: 47, near: 0.05, far: 60, position: KEYS[0].pos }}
      resize={{ scroll: false, offsetSize: true, debounce: { scroll: 0, resize: 60 } }}
      onCreated={({ gl, scene, invalidate }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.0
        scene.background = new THREE.Color('#050d1d')
        scene.fog = new THREE.Fog('#071530', 10, 32)
        setRoomInvalidate(invalidate)
      }}
    >
      <Environment frames={1} resolution={128}>
        <Lightformer form="rect" color="#ffe4c4" intensity={2.2} position={[0.6, 3.4, -10]} rotation-x={Math.PI / 2} scale={[2, 16, 1]} />
        <Lightformer form="rect" color="#4f86e6" intensity={1.6} position={[-6, 1.6, -11]} rotation-y={Math.PI / 2} scale={[22, 3, 1]} />
        <Lightformer form="rect" color="#1b2c48" intensity={0.6} position={[6, 1.5, -11]} rotation-y={-Math.PI / 2} scale={[22, 3, 1]} />
      </Environment>
      <Lights />
      <Sky />
      <CameraRig />
      <Ambient />
      <Suspense fallback={null}>
        <Room />
        <Calibrate onDone={() => setCalibrated(true)} />
        {calibrated && <ReadySignal onReady={() => !ready.current && ((ready.current = true), onReady && onReady())} />}
        {calibrated && !FULLRES && <AdaptiveDpr />}
      </Suspense>
    </Canvas>
  )
}

// Warm-up + calibration, run once as soon as the model is in the scene (normally
// while the section is still off screen): compiles every shader and uploads every
// texture (no first-render hitch), then times a few GPU-synced frames and lowers
// the render resolution once if this GPU is slow. Never raises it above the cap.
const TARGET_MS = 18 // ≈ 55 fps
const MIN_SCALE = 0.55
// dev-only: ?fullres disables adaptation (validation screenshots under software rendering)
const FULLRES = import.meta.env.DEV && typeof location !== 'undefined' && new URLSearchParams(location.search).has('fullres')
function Calibrate({ onDone }) {
  const { gl, scene, camera, setDpr, viewport } = useThree()
  useEffect(() => {
    if (import.meta.env.DEV) window.__roomDebug = { setDpr, gl } // read by scripts/perf-gpu.mjs
    let cancelled = false
    const run = async () => {
      if (gl.compileAsync) await gl.compileAsync(scene, camera)
      if (cancelled) return
      // GPU back-pressure shows up in rAF intervals (gl.finish() does not block under ANGLE)
      const times = []
      let last = 0
      for (let i = 0; i < 10; i++) {
        await new Promise((r) => requestAnimationFrame(r))
        if (cancelled) return
        const now = performance.now()
        if (i > 2) times.push(now - last)
        last = now
        gl.render(scene, camera)
      }
      const ms = times.reduce((a, b) => a + b, 0) / times.length
      const base = viewport.dpr
      const scale = FULLRES ? 1 : THREE.MathUtils.clamp(Math.sqrt(TARGET_MS / ms), MIN_SCALE, 1)
      const dpr = +(base * scale).toFixed(2)
      if (scale < 0.98) setDpr(dpr)
      roomMotion.calibration = { ms: +ms.toFixed(1), base, dpr: scale < 0.98 ? dpr : base, maxDpr: base }
      onDone()
    }
    run()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return null
}

// Runtime guard: while frames render back-to-back (scroll / pointer), a sustained
// slow average steps the resolution down. One-way, with a cool-down, so it can
// never oscillate.
function AdaptiveDpr() {
  const { setDpr, viewport } = useThree()
  const s = useRef({ acc: 0, n: 0, cool: 0 })
  useFrame((_, dt) => {
    const st = s.current
    const ms = dt * 1000
    if (ms > 120) return // a gap, not continuous rendering
    if (st.cool > 0) return void st.cool--
    st.acc += ms
    st.n++
    if (st.n < 40) return
    const avg = st.acc / st.n
    st.acc = st.n = 0
    const cal = roomMotion.calibration
    const min = cal ? cal.maxDpr * MIN_SCALE : 0.6
    if (avg > 26 && viewport.dpr > min + 0.01) {
      const next = +Math.max(min, viewport.dpr * 0.85).toFixed(2)
      setDpr(next)
      if (cal) cal.dpr = next
      st.cool = 90
    }
  })
  return null
}

// fires once after the first frame with the model in the scene
function ReadySignal({ onReady }) {
  const n = useRef(0)
  const { invalidate } = useThree()
  // demand rendering: request the two frames this needs, even with no motion (reduced-motion users)
  useEffect(() => {
    invalidate()
    const id = setTimeout(invalidate, 60)
    return () => clearTimeout(id)
  }, [invalidate])
  useFrame(() => {
    if (++n.current === 2) onReady()
    else if (n.current === 1) invalidate()
  })
  return null
}

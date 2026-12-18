import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { motion } from '../state'

// Volumetric light shafts falling from the opening above the intestine
const rayVert = /* glsl */ `
  varying vec2 vUv;
  void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }
`
const rayFrag = /* glsl */ `
  uniform float uTime; uniform vec3 uColor; uniform float uOpacity; uniform float uSeed;
  varying vec2 vUv;
  void main(){
    float x = vUv.x - 0.5;
    // widen towards the bottom (light cone)
    float width = mix(0.18, 0.5, 1.0 - vUv.y);
    float core = smoothstep(width, 0.0, abs(x));
    float streaks = 0.55 + 0.45 * sin(x * 38.0 + uSeed + sin(uTime * 0.3 + uSeed) * 2.0);
    streaks *= 0.7 + 0.3 * sin(x * 91.0 - uTime * 0.2 + uSeed * 3.0);
    float fadeY = smoothstep(0.0, 0.55, vUv.y) * smoothstep(1.0, 0.75, vUv.y);
    float a = core * streaks * fadeY * uOpacity;
    gl_FragColor = vec4(uColor * a, a);
  }
`

export function GodRays() {
  const rays = useMemo(
    () => [
      { p: [1.6, 2.6, -2.5], r: 0.18, s: [6, 10, 1], c: '#ffcf96', o: 0.7, seed: 1 },
      { p: [1.0, 2.8, -3.2], r: 0.32, s: [4.5, 11, 1], c: '#ffb3c6', o: 0.35, seed: 2.3 },
      { p: [2.3, 2.6, -2.8], r: 0.02, s: [4, 10, 1], c: '#ffe2b0', o: 0.5, seed: 4.1 },
      { p: [1.9, 3.2, -6], r: 0.1, s: [9, 12, 1], c: '#ffc58a', o: 0.28, seed: 6.7 },
    ],
    []
  )
  const mats = useRef([])
  useFrame((s) => mats.current.forEach((m) => m && (m.uniforms.uTime.value = s.clock.elapsedTime)))
  return (
    <group>
      {rays.map((r, i) => (
        <mesh key={i} position={r.p} rotation={[0, 0, r.r]} scale={r.s} renderOrder={2}>
          <planeGeometry args={[1, 1]} />
          <shaderMaterial
            ref={(m) => (mats.current[i] = m)}
            vertexShader={rayVert}
            fragmentShader={rayFrag}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            uniforms={{ uTime: { value: 0 }, uColor: { value: new THREE.Color(r.c) }, uOpacity: { value: r.o }, uSeed: { value: r.seed } }}
          />
        </mesh>
      ))}
    </group>
  )
}

// Golden / pink motes drifting upward with soft round sprites
const ptVert = /* glsl */ `
  attribute float aSize; attribute float aPhase; attribute vec3 aColor;
  uniform float uTime; uniform float uPixelRatio;
  varying vec3 vColor; varying float vTw;
  void main(){
    vec3 p = position;
    p.y += mod(uTime * 0.12 * (0.4 + aPhase) + aPhase * 10.0, 9.0) - 4.5;
    p.x += sin(uTime * 0.4 + aPhase * 6.28) * 0.15;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPixelRatio * (24.0 / -mv.z);
    vColor = aColor;
    vTw = 0.55 + 0.45 * sin(uTime * 2.0 + aPhase * 30.0);
  }
`
const ptFrag = /* glsl */ `
  varying vec3 vColor; varying float vTw;
  void main(){
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    a *= a;
    gl_FragColor = vec4(vColor * a * vTw, a * vTw);
  }
`

export function Particles({ count = 1400 }) {
  const ref = useRef()
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const pos = new Float32Array(count * 3)
    const size = new Float32Array(count)
    const phase = new Float32Array(count)
    const col = new Float32Array(count * 3)
    const palette = ['#ffd38a', '#ffb070', '#ff9fc8', '#d9a1ff', '#fff1c9'].map((c) => new THREE.Color(c))
    for (let i = 0; i < count; i++) {
      // concentrate dust around the intestine and its light shaft
      const cluster = Math.random() < 0.55
      pos[i * 3] = cluster ? 2.05 + (Math.random() - 0.5) * 4.5 : (Math.random() - 0.5) * 22
      pos[i * 3 + 1] = (Math.random() - 0.5) * 9
      pos[i * 3 + 2] = cluster ? (Math.random() - 0.5) * 3.5 : -7 + Math.random() * 13
      size[i] = cluster ? 0.6 + Math.random() * 1.6 : 0.8 + Math.random() * 2.6
      phase[i] = Math.random()
      const c = palette[cluster ? Math.floor(Math.random() * 2) : Math.floor(Math.random() * palette.length)]
      col.set([c.r, c.g, c.b], i * 3)
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aSize', new THREE.BufferAttribute(size, 1))
    g.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1))
    g.setAttribute('aColor', new THREE.BufferAttribute(col, 3))
    return g
  }, [count])
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) } }), [])
  useFrame((s) => {
    uniforms.uTime.value = s.clock.elapsedTime
    ref.current.position.x = motion.mx * 0.3
  })
  return (
    <points ref={ref} geometry={geo} frustumCulled={false}>
      <shaderMaterial
        vertexShader={ptVert}
        fragmentShader={ptFrag}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

// Golden orbit ring around the intestine with travelling light pulses
export function OrbitRing({ rx = 3.05, rz = 1.25, thin = false, ...props }) {
  const pulses = useRef()
  const curve = useMemo(() => {
    const pts = []
    for (let i = 0; i <= 200; i++) {
      const a = (i / 200) * Math.PI * 2
      pts.push(new THREE.Vector3(Math.cos(a) * rx, Math.sin(a * 2) * 0.05, Math.sin(a) * rz))
    }
    return new THREE.CatmullRomCurve3(pts, true)
  }, [rx, rz])
  const tube = useMemo(() => new THREE.TubeGeometry(curve, 300, thin ? 0.007 : 0.014, 8, true), [curve, thin])
  const glow = useMemo(() => new THREE.TubeGeometry(curve, 300, thin ? 0.02 : 0.04, 8, true), [curve, thin])

  useFrame((s) => {
    const t = s.clock.elapsedTime
    pulses.current.children.forEach((m, i) => {
      const u = (t * 0.045 + i / pulses.current.children.length) % 1
      m.position.copy(curve.getPointAt(u))
    })
  })

  return (
    <group {...props}>
      <mesh geometry={tube}>
        <meshBasicMaterial color={thin ? [1.4, 0.95, 0.45] : [2.4, 1.55, 0.65]} toneMapped={false} />
      </mesh>
      <mesh geometry={glow}>
        <meshBasicMaterial color="#ffb455" transparent opacity={thin ? 0.05 : 0.08} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <group ref={pulses}>
        {(thin ? [0] : [0, 1, 2]).map((i) => (
          <mesh key={i}>
            <sphereGeometry args={[0.035, 12, 12]} />
            <meshBasicMaterial color={[6, 4, 2]} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

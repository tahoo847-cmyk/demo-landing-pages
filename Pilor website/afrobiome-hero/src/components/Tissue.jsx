import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { addRim } from '../materials'

const n3 = (x, y, z) =>
  Math.sin(x * 1.7 + Math.sin(y * 1.3 + z * 0.7)) * 0.5 +
  Math.sin(y * 2.3 + Math.sin(z * 1.9 + x * 0.5)) * 0.3 +
  Math.sin(z * 3.1 + Math.sin(x * 2.7 + y * 1.1)) * 0.2

function displace(geo, amount, freq, seed = 0) {
  const p = geo.attributes.position
  const v = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    const n = n3(v.x * freq + seed, v.y * freq - seed, v.z * freq + seed * 0.5)
    v.addScaledVector(v.clone().normalize(), n * amount)
    p.setXYZ(i, v.x, v.y, v.z)
  }
  geo.computeVertexNormals()
  return geo
}

// Organic intestinal tunnel: elliptical tube along -Z with haustral folds, lit opening above the intestine
export function Tunnel() {
  const geo = useMemo(() => {
    const g = new THREE.CylinderGeometry(1, 1, 46, 160, 180, true)
    g.rotateX(Math.PI / 2)
    g.translate(0, 0, -12)
    const p = g.attributes.position
    const col = new Float32Array(p.count * 3)
    const dark = new THREE.Color('#1c0620')
    const plum = new THREE.Color('#4a1747')
    const pink = new THREE.Color('#b0477e')
    const warm = new THREE.Color('#ffb27a')
    const c = new THREE.Color()
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
      const a = Math.atan2(y, x)
      const fold = Math.pow(Math.abs(Math.sin(z * 0.55 + Math.sin(a * 3) * 0.6)), 3) // haustral ridges
      const r = 1 + fold * 0.13 + n3(x * 2, y * 2, z * 0.35) * 0.06
      const nx = x * r * 11
      let ny = y * r * 6.6 + 1.2
      ny = Math.max(ny, -3.6) // flatten into floor
      p.setXYZ(i, nx, ny, z)
      // colour: ridges catch pink light, grooves stay dark; warm glow near the opening above
      c.copy(dark).lerp(plum, 0.5 + n3(x * 3, y * 3, z * 0.5) * 0.25).lerp(pink, fold * 0.55)
      const top = THREE.MathUtils.smoothstep(y, 0.55, 1.0) * THREE.MathUtils.smoothstep(-z, -2, 6) * (1 - THREE.MathUtils.smoothstep(Math.abs(z + 3), 3, 10))
      c.lerp(warm, top * 0.55)
      col.set([c.r, c.g, c.b], i * 3)
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    g.computeVertexNormals()
    return g
  }, [])
  const mat = useMemo(
    () =>
      addRim(
        new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, side: THREE.BackSide, emissive: '#12030f' }),
        '#d0568f',
        2.6,
        0.45
      ),
    []
  )
  return <mesh geometry={geo} material={mat} receiveShadow />
}

// Near-camera tissue folds framing the shot (blurred by DOF) — kept out of the content columns
export function Folds({ L }) {
  const folds = useMemo(
    () =>
      [
        { s: [1.5, 3.0, 1.4], c: '#1e071f', r: '#8a3068', seed: 1, anchor: 'tl', rs: 0.45 },
        { s: [1.0, 3.6, 1.4], c: '#22081f', r: '#b04878', seed: 3, anchor: 'r', rs: 0.55 },
        { s: [2.0, 1.1, 1.4], c: '#4a1838', r: '#ff9f86', seed: 2, anchor: 'bl', rs: 0.6 },
      ].map((f) => ({
        ...f,
        geo: displace(new THREE.SphereGeometry(1, 64, 48), 0.16, 2.2, f.seed),
        mat: addRim(new THREE.MeshStandardMaterial({ color: f.c, roughness: 0.45, emissive: '#0c020c' }), f.r, 2.6, f.rs),
      })),
    []
  )
  if (L.stacked) return null
  // anchor folds to the viewport edges at z = 3 (distance ≈ 6.2 from camera)
  const z = 3
  const hh = (L.vh / 2) * ((9.2 - z) / 9.2)
  const hw = (L.vw / 2) * ((9.2 - z) / 9.2)
  const pos = {
    tl: [-hw - 0.55, hh + 0.35, z],
    r: [hw + 0.55, 0.4, z + 0.5],
    bl: [-hw * 0.78, -hh - 0.55, z + 0.5],
  }
  return folds.map((f, i) => <mesh key={i} position={pos[f.anchor]} scale={f.s} geometry={f.geo} material={f.mat} />)
}

// Villi carpet — instanced capsules graded warm (front) → violet (back)
export function Villi({ count = 620 }) {
  const ref = useRef()
  const { geo, mat, data } = useMemo(() => {
    const geo = new THREE.CapsuleGeometry(0.11, 0.55, 6, 12)
    geo.translate(0, 0.38, 0)
    const mat = addRim(new THREE.MeshStandardMaterial({ roughness: 0.35, emissive: '#2a0a22' }), '#ffb184', 2.0, 1.2)
    const data = []
    const warm = new THREE.Color('#ff9a72')
    const pink = new THREE.Color('#e0608e')
    const purple = new THREE.Color('#6a3098')
    for (let i = 0; i < count; i++) {
      const r = (k) => {
        const x = Math.sin(i * 91.7 + k * 47.3) * 43758.5453
        return x - Math.floor(x)
      }
      const z = -7 + r(2) * 12
      const x = (r(1) - 0.5) * (14 + (5 - z) * 1.4)
      const floorY = floorAt(x, z)
      const near = THREE.MathUtils.clamp((z + 7) / 12, 0, 1)
      const c = purple.clone().lerp(pink, Math.min(near * 1.4, 1)).lerp(warm, Math.max(near - 0.6, 0) * 2.2)
      data.push({
        p: [x, floorY - 0.05, z],
        rot: [(r(3) - 0.5) * 0.5, r(4) * 6.28, (r(5) - 0.5) * 0.5],
        s: (0.5 + r(6) * 0.6) * (0.7 + near * 0.9),
        c,
        ph: r(7) * 6.28,
      })
    }
    return { geo, mat, data }
  }, [count])
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const colored = useRef(false)
  useFrame((state) => {
    const t = state.clock.elapsedTime
    const m = ref.current
    for (let i = 0; i < data.length; i++) {
      const d = data[i]
      dummy.position.set(d.p[0], d.p[1], d.p[2])
      dummy.rotation.set(d.rot[0] + Math.sin(t * 0.8 + d.ph) * 0.06, d.rot[1], d.rot[2] + Math.cos(t * 0.7 + d.ph) * 0.06)
      dummy.scale.set(d.s, d.s * (1 + Math.sin(t * 1.2 + d.ph) * 0.04), d.s)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
      if (!colored.current) m.setColorAt(i, d.c)
    }
    m.instanceMatrix.needsUpdate = true
    if (!colored.current) {
      m.instanceColor.needsUpdate = true
      colored.current = true
    }
  })
  return <instancedMesh ref={ref} args={[geo, mat, data.length]} frustumCulled={false} receiveShadow />
}

// Shared floor height: a gentle valley that rises toward the walls
function floorAt(x, z) {
  return -3.35 + z * 0.12 + Math.sin(x * 0.45) * 0.18 + n3(x * 0.6, 0, z * 0.6) * 0.15 + Math.max(Math.abs(x) - 5, 0) * 0.3
}

export function Floor() {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(40, 22, 160, 88)
    g.rotateX(-Math.PI / 2)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i)
      const z = p.getZ(i) - 4
      p.setY(i, floorAt(x, z) - 0.08)
      p.setZ(i, z)
    }
    g.computeVertexNormals()
    return g
  }, [])
  const mat = useMemo(
    () => addRim(new THREE.MeshStandardMaterial({ color: '#5a2460', roughness: 0.45, emissive: '#1c0820' }), '#ff9fc0', 3, 0.5),
    []
  )
  return <mesh geometry={geo} material={mat} receiveShadow />
}

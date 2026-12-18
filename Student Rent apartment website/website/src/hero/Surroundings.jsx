import { useEffect, useMemo } from 'react'
import { useTexture, Environment, Sky, RoundedBox } from '@react-three/drei'
import { CanvasTexture, RepeatWrapping, SRGBColorSpace, Object3D, Color, IcosahedronGeometry, MeshStandardMaterial } from 'three'
import { SUN_DIRECTION } from './heroState'

export const FOG_COLOR = '#d9cfc2' // matches the CSS sky's horizon haze

// deterministic pseudo-random (stable layout between reloads)
function rng(seed) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
}

function radialFade(size = 256) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  const grd = g.createRadialGradient(size / 2, size / 2, size * 0.18, size / 2, size / 2, size / 2)
  grd.addColorStop(0, '#fff')
  grd.addColorStop(1, '#000')
  g.fillStyle = grd
  g.fillRect(0, 0, size, size)
  return new CanvasTexture(c)
}

function foliageTexture(size = 256) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  g.fillStyle = '#2b3a22'
  g.fillRect(0, 0, size, size)
  const r = rng(7)
  for (let i = 0; i < 2600; i++) {
    const l = 18 + r() * 34
    g.fillStyle = `hsl(${88 + r() * 30}, ${28 + r() * 22}%, ${l}%)`
    g.beginPath()
    g.ellipse(r() * size, r() * size, 1.5 + r() * 3.5, 1 + r() * 2, r() * Math.PI, 0, Math.PI * 2)
    g.fill()
  }
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.wrapS = t.wrapT = RepeatWrapping
  return t
}

function Ground() {
  const [map, normalMap, roughnessMap] = useTexture([
    '/textures/paving_basecolor.jpg',
    '/textures/paving_normal.jpg',
    '/textures/paving_rough.jpg',
  ])
  const alphaMap = useMemo(() => radialFade(), [])
  useMemo(() => {
    map.colorSpace = SRGBColorSpace
    for (const t of [map, normalMap, roughnessMap]) {
      t.wrapS = t.wrapT = RepeatWrapping
      t.repeat.set(260 / 1.8, 260 / 1.8)
      t.anisotropy = 8
    }
  }, [map, normalMap, roughnessMap])
  useEffect(() => () => alphaMap.dispose(), [alphaMap])
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, -0.01, 6]} receiveShadow>
      <planeGeometry args={[260, 260]} />
      <meshStandardMaterial
        map={map}
        normalMap={normalMap}
        normalScale={[0.6, 0.6]}
        roughnessMap={roughnessMap}
        color="#d8d2ca"
        alphaMap={alphaMap}
        transparent
        depthWrite={false}
        envMapIntensity={0.5}
      />
    </mesh>
  )
}

// [x, z, length(x), depth(z), height, base]: planters framing the entrance + a garden boundary
const HEDGES = [
  [-10.6, 13.2, 6.4, 1.0, 0.95, 0.4],
  [10.6, 13.2, 6.4, 1.0, 0.95, 0.4],
  // entrance approach planters: foreground depth layer for the Stage 2 threshold shot
  [-4.4, 15.8, 2.4, 0.9, 0.8, 0.4],
  [4.6, 15.8, 2.4, 0.9, 0.8, 0.4],
  [-17.5, -6.0, 1.8, 44.0, 2.4, 0],
  [6.0, -24.0, 48.0, 1.8, 2.6, 0],
]

/** Shrubs as clustered foliage clumps (one instanced draw call) instead of plain boxes. */
function Shrubs() {
  const { geo, mat, items } = useMemo(() => {
    const r = rng(11)
    const dummy = new Object3D()
    const items = []
    const tint = new Color()
    for (const [x, z, lx, lz, h, base] of HEDGES) {
      const n = Math.round((lx * lz * h) / 0.1)
      for (let i = 0; i < Math.min(n, 900); i++) {
        const s = 0.32 + r() * 0.3
        // denser towards the outer shell so the hedge reads as one clipped mass
        const u = (r() - 0.5) * (lx - s), w = (r() - 0.5) * (lz - s), v = Math.pow(r(), 0.6) * (h - s)
        dummy.position.set(x + u, base + s * 0.7 + v, z + w)
        dummy.rotation.set(r() * 6.28, r() * 6.28, r() * 6.28)
        dummy.scale.setScalar(s)
        dummy.updateMatrix()
        tint.setHSL(0.24 + r() * 0.06, 0.32 + r() * 0.15, 0.13 + r() * 0.09)
        items.push([dummy.matrix.clone(), tint.clone()])
      }
    }
    const geo = new IcosahedronGeometry(1, 1)
    // jitter vertices so clumps aren't perfect spheres
    const p = geo.attributes.position
    const rr = rng(5)
    for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * (0.82 + rr() * 0.36), p.getY(i) * (0.7 + rr() * 0.3), p.getZ(i) * (0.82 + rr() * 0.36))
    geo.computeVertexNormals()
    const tex = foliageTexture()
    const mat = new MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 3, roughness: 0.92, envMapIntensity: 0.4 })
    return { geo, mat, items }
  }, [])
  useEffect(() => () => { geo.dispose(); mat.map?.dispose(); mat.dispose() }, [geo, mat])
  return (
    <instancedMesh
      args={[geo, mat, items.length]}
      castShadow
      receiveShadow
      ref={(m) => {
        if (!m) return
        items.forEach(([mx, c], i) => { m.setMatrixAt(i, mx); m.setColorAt(i, c) })
        m.instanceMatrix.needsUpdate = true
        if (m.instanceColor) m.instanceColor.needsUpdate = true
      }}
    />
  )
}

function Planting() {
  return (
    <group>
      <Shrubs />
      {HEDGES.filter((h) => h[5] > 0).map(([x, z, lx, lz]) => (
        <RoundedBox key={`${x}-${z}`} args={[lx + 0.4, 0.4, lz + 0.35]} radius={0.04} position={[x, 0.2, z]} castShadow receiveShadow>
          <meshStandardMaterial color="#cfc6b8" roughness={0.75} />
        </RoundedBox>
      ))}
      {/* bollard path lights */}
      {[-5.6, -2.0, 2.0, 5.6].map((x) => (
        <group key={x} position={[x, 0, 14.2]}>
          <mesh position={[0, 0.375, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 0.75, 20]} />
            <meshStandardMaterial color="#1a1b1d" metalness={0.8} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.66, 0]}>
            <cylinderGeometry args={[0.072, 0.072, 0.08, 20]} />
            <meshStandardMaterial color="#000" emissive="#ffb878" emissiveIntensity={3} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export default function Surroundings() {
  const sun = SUN_DIRECTION.clone().multiplyScalar(80)
  return (
    <>
      <fog attach="fog" args={[FOG_COLOR, 60, 300]} />
      {/* Image-based light + reflections from a physically based sky (rendered once, not shown) */}
      <Environment frames={1} resolution={256} environmentIntensity={0.85}>
        <Sky sunPosition={SUN_DIRECTION.toArray()} turbidity={4.5} rayleigh={1.6} mieCoefficient={0.006} mieDirectionalG={0.82} />
      </Environment>
      <hemisphereLight args={['#cfdcea', '#b7a48f', 0.25]} />
      <directionalLight
        position={sun.toArray()}
        intensity={3.1}
        color="#ffdcb4"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0003}
        shadow-radius={3}
        shadow-normalBias={0.035}
        shadow-camera-left={-26}
        shadow-camera-right={26}
        shadow-camera-top={30}
        shadow-camera-bottom={-12}
        shadow-camera-near={20}
        shadow-camera-far={150}
      />
      <Ground />
      <Planting />
    </>
  )
}

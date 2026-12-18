// Optimise "A designer meeting room" (Sketchfab, CC BY 4.0) for the web.
// node optimize-room.mjs <in.gltf> <out.glb>   ERR=<simplify error> TEX=<max texture px>
import { NodeIO, getBounds } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { dedup, flatten, join, weld, simplify, prune, textureCompress, meshopt } from '@gltf-transform/functions'
import { MeshoptSimplifier, MeshoptEncoder } from 'meshoptimizer'
import sharp from 'sharp'
import fs from 'node:fs'

const [src, out] = process.argv.slice(2)
const ERR = +(process.env.ERR || 0.002)
const TEX = +(process.env.TEX || 1024)
await MeshoptSimplifier.ready
await MeshoptEncoder.ready
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder })
const doc = await io.read(src)
const tris = () => doc.getRoot().listMeshes().reduce((a, m) => a + m.listPrimitives().reduce((b, p) => b + (p.getIndices() ? p.getIndices().getCount() : p.getAttribute('POSITION').getCount()) / 3, 0), 0)
const before = tris()

// small table-top décor (laptops, cables, papers, centrepiece): many are UV-seamed
// triangle soups that error-bounded simplification cannot collapse, so they are
// decimated by position only (meshopt "sloppy"). Architecture, table, chairs and
// windows never take this path.
const DECOR_MAX = +(process.env.DECOR_MAX || 0.8) // metres (bbox diagonal)
const DECOR_KEEP = +(process.env.DECOR_KEEP || 0.15) // fraction of triangles kept
const decor = () => (d) => {
  const done = new Set()
  let n = 0
  for (const node of d.getRoot().listNodes()) {
    const mesh = node.getMesh()
    if (!mesh || done.has(mesh)) continue
    const b = getBounds(node)
    const diag = Math.hypot(b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2])
    const meshTris = mesh.listPrimitives().reduce((a, p) => a + (p.getIndices() ? p.getIndices().getCount() / 3 : 0), 0)
    const onTable = b.min[1] > 0.77 && meshTris > 3000 // dense items resting on the table top
    if (diag > DECOR_MAX && !onTable) continue
    for (const prim of mesh.listPrimitives()) {
      const idx = prim.getIndices()
      const pos = prim.getAttribute('POSITION')
      if (!idx || idx.getCount() < 900) continue
      const target = Math.max(600, Math.floor((idx.getCount() * DECOR_KEEP) / 3) * 3)
      const [out] = MeshoptSimplifier.simplifySloppy(new Uint32Array(idx.getArray()), new Float32Array(pos.getArray()), 3, null, target, +(process.env.DECOR_ERR || 0.05))
      idx.setArray(new Uint32Array(out))
      n++
    }
    done.add(mesh)
  }
  console.log('decor primitives decimated:', n)
}

await doc.transform(
  dedup(),
  flatten(),
  weld(),
  // error-bounded: dense decor collapses, planar architecture is untouched
  simplify({ simplifier: MeshoptSimplifier, ratio: 0, error: ERR, lockBorder: false }),
  decor(),
  // one draw call per material (the room is always seen whole)
  join({ keepNamed: false }),
  dedup(),
  prune(),
  textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [TEX, TEX], quality: 82 }),
)
const after = tris()
await doc.transform(meshopt({ encoder: MeshoptEncoder, level: 'high' }))
await io.write(out, doc)
const r = doc.getRoot()
console.log(JSON.stringify({ trisBefore: Math.round(before), trisAfter: Math.round(after), meshes: r.listMeshes().length, materials: r.listMaterials().length, textures: r.listTextures().length, bytes: fs.statSync(out).size }))

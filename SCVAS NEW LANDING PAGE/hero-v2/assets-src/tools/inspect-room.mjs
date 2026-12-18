// Inspect the meeting-room glTF: triangles per top-level node and per material, bboxes.
import { NodeIO } from '@gltf-transform/core'
import { getBounds } from '@gltf-transform/core'
import fs from 'node:fs'

import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { MeshoptDecoder } from 'meshoptimizer'
await MeshoptDecoder.ready
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder })
const doc = await io.read(process.argv[2])
const root = doc.getRoot()
const tri = (mesh) => mesh.listPrimitives().reduce((a, p) => a + (p.getIndices() ? p.getIndices().getCount() : p.getAttribute('POSITION').getCount()) / 3, 0)

// per material
const mats = new Map()
for (const mesh of root.listMeshes()) for (const p of mesh.listPrimitives()) {
  const m = p.getMaterial()
  const k = m ? m.getName() : '(none)'
  const t = (p.getIndices() ? p.getIndices().getCount() : p.getAttribute('POSITION').getCount()) / 3
  const e = mats.get(k) || { tris: 0, prims: 0, tex: m && m.getBaseColorTexture() ? m.getBaseColorTexture().getURI() || m.getBaseColorTexture().getName() : '', color: m ? m.getBaseColorFactor().map((v) => +v.toFixed(2)).join(',') : '', alpha: m ? m.getAlphaMode() : '', rough: m ? +m.getRoughnessFactor().toFixed(2) : '', metal: m ? +m.getMetallicFactor().toFixed(2) : '' }
  e.tris += t
  e.prims++
  mats.set(k, e)
}

// walk nodes: aggregate triangles under each named node at depth <= D
const D = +(process.env.DEPTH || 4)
const rows = []
const sub = (n) => (n.getMesh() ? tri(n.getMesh()) : 0) + n.listChildren().reduce((a, c) => a + sub(c), 0)
const walk = (n, d, pathName) => {
  const t = sub(n)
  if (t > 0 || d < 2) {
    let bb = ''
    try { const b = getBounds(n); bb = [...b.min, ...b.max].map((v) => v.toFixed(2)).join(' ') } catch {}
    rows.push({ d, name: n.getName(), tris: t, kids: n.listChildren().length, bb })
  }
  if (d < D) n.listChildren().forEach((c) => walk(c, d + 1))
}
root.listScenes()[0].listChildren().forEach((n) => walk(n, 0))
let out = '# Nodes (depth<=' + D + ')\n'
for (const r of rows) out += `${'  '.repeat(r.d)}${r.name}  tris=${Math.round(r.tris)} kids=${r.kids}  bb=[${r.bb}]\n`
out += '\n# Materials\n'
for (const [k, v] of [...mats.entries()].sort((a, b) => b[1].tris - a[1].tris)) out += `${k}  tris=${Math.round(v.tris)} prims=${v.prims} color=${v.color} rough=${v.rough} metal=${v.metal} alpha=${v.alpha} tex=${v.tex}\n`
out += `\nTOTAL tris=${Math.round(root.listMeshes().reduce((a, m) => a + tri(m), 0))} meshes=${root.listMeshes().length} nodes=${root.listNodes().length} materials=${root.listMaterials().length} textures=${root.listTextures().length}\n`
fs.writeFileSync(process.argv[3], out)
console.log(out.split('\n').slice(-3).join('\n'))

// Per-material triangle count + bounding box for an (optimised, joined) room GLB.
import { NodeIO, getBounds } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { MeshoptDecoder } from 'meshoptimizer'
await MeshoptDecoder.ready
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder })
const doc = await io.read(process.argv[2])
const rows = []
for (const n of doc.getRoot().listNodes()) {
  const m = n.getMesh()
  if (!m) continue
  const t = m.listPrimitives().reduce((a, p) => a + (p.getIndices() ? p.getIndices().getCount() : p.getAttribute('POSITION').getCount()) / 3, 0)
  const b = getBounds(n)
  rows.push({ mat: m.listPrimitives().map((p) => p.getMaterial()?.getName()).join('+'), t, bb: [...b.min, ...b.max].map((v) => v.toFixed(2)).join(' '), tex: m.listPrimitives().some((p) => p.getMaterial()?.getBaseColorTexture()) ? 'tex' : '' })
}
const span = (r) => { const v = r.bb.split(' ').map(Number); return (v[3] - v[0]) * (v[5] - v[2]) + (v[4] - v[1]) * Math.max(v[3] - v[0], v[5] - v[2]) }
if (process.env.SORT === 'span') rows.sort((a, b) => span(b) - span(a))
else rows.sort((a, b) => b.t - a.t)
const col = (n) => { const m = doc.getRoot().listMaterials().find((x) => x.getName() === n); return m ? m.getBaseColorFactor().slice(0, 3).map((v) => v.toFixed(2)).join(',') : '' }
rows.forEach((r) => (r.mat += ' {' + col(r.mat.split('+')[0]) + '}'))
for (const r of rows.slice(0, +(process.env.N || 40))) console.log(`${String(Math.round(r.t)).padStart(7)}  ${r.mat.padEnd(36)} ${r.tex.padEnd(3)} [${r.bb}]`)

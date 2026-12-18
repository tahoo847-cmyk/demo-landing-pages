// Debug: list nodes/primitives using a given material in the source glTF.
import { NodeIO, getBounds } from '@gltf-transform/core'
const doc = await new NodeIO().read(process.argv[2])
const name = process.argv[3]
let n = 0
for (const node of doc.getRoot().listNodes()) {
  const m = node.getMesh()
  if (!m) continue
  for (const p of m.listPrimitives()) {
    if (p.getMaterial()?.getName() !== name) continue
    if (n++ > 6) continue
    const b = getBounds(node)
    console.log(node.getName(), 'idx', p.getIndices() ? p.getIndices().getCount() : 'none', 'verts', p.getAttribute('POSITION').getCount(), 'mode', p.getMode(), 'bb', [...b.min, ...b.max].map((v) => v.toFixed(2)).join(' '), 'prims', m.listPrimitives().length, 'parent', node.listParents().map((x) => x.constructor.name).join(','))
  }
}
console.log('total prims', n)

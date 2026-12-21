// Customises the CC0 Innerscene "Cosmetic airless pump bottle 50 mL" GLB into the
// 30 ml Natural Beauty Sacred Frankincense Hyaluronic Acid Serum.
// Proportions measured from the client packshot (scripts/serum-packshot.webp), in body diameters (D):
//   body 2.10 D tall, collar ring 0.17 D, faceted gold sleeve 0.77 D (0.73 D wide),
//   white actuator 0.5 D, clear over-cap 0.95 D wide reaching 3.75 D.
// The base model is 36 mm wide / 96 mm body; each part is rescaled on its own (no uniform resize).
import { NodeIO } from '@gltf-transform/core';
import { prune, dedup } from '@gltf-transform/functions';
import fs from 'node:fs';

const D = 0.032; // 30 ml bottle body diameter, metres
const io = new NodeIO();
const doc = await io.read('scripts/airless-50ml-cc0.glb');
const root = doc.getRoot();
const buffer = root.listBuffers()[0];
const byName = (n) => root.listNodes().find((x) => x.getName() === n);

// Bounds of a node's mesh (local)
function bounds(node) {
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (const p of node.getMesh().listPrimitives()) {
    const a = p.getAttribute('POSITION');
    const v = [];
    for (let i = 0; i < a.getCount(); i++) { a.getElement(i, v); for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], v[k]); max[k] = Math.max(max[k], v[k]); } }
  }
  return { min, max };
}
/** Fit a part: radius (in D) and vertical span [y0,y1] (in D) by baking a transform into its vertices. */
function fit(node, radiusD, y0D, y1D, { offsetX = true } = {}) {
  const { min, max } = bounds(node);
  const r0 = Math.max(Math.abs(min[0]), Math.abs(max[0]), Math.abs(min[2]), Math.abs(max[2]));
  const sxz = (radiusD * D) / r0;
  const sy = ((y1D - y0D) * D) / (max[1] - min[1]);
  for (const p of node.getMesh().listPrimitives()) {
    const pos = p.getAttribute('POSITION'), nor = p.getAttribute('NORMAL');
    const v = [], n = [];
    for (let i = 0; i < pos.getCount(); i++) {
      pos.getElement(i, v);
      pos.setElement(i, [v[0] * sxz, (v[1] - min[1]) * sy + y0D * D, v[2] * sxz]);
      if (nor) { nor.getElement(i, n); const nx = n[0] / sxz, ny = n[1] / sy, nz = n[2] / sxz, l = Math.hypot(nx, ny, nz) || 1; nor.setElement(i, [nx / l, ny / l, nz / l]); }
    }
  }
  void offsetX;
}

// ---------- materials ----------
const labelTex = doc.createTexture('serum-label').setImage(fs.readFileSync('scripts/serum-label.jpg')).setMimeType('image/jpeg');
const mBody = doc.createMaterial('Frosted aqua glass with printed artwork')
  .setBaseColorTexture(labelTex).setRoughnessFactor(0.42).setMetallicFactor(0);
const mGold = doc.createMaterial('Polished gold collar').setBaseColorFactor([0.94, 0.74, 0.38, 1]).setMetallicFactor(1).setRoughnessFactor(0.16);
const mWhite = doc.createMaterial('White pump actuator').setBaseColorFactor([0.96, 0.95, 0.93, 1]).setMetallicFactor(0).setRoughnessFactor(0.32);
const mCap = doc.createMaterial('Clear PETG over-cap').setBaseColorFactor([1, 1, 1, 0.16]).setAlphaMode('BLEND').setMetallicFactor(0).setRoughnessFactor(0.04).setDoubleSided(false);
const mNozzle = doc.createMaterial('Nozzle opening').setBaseColorFactor([0.55, 0.53, 0.5, 1]).setRoughnessFactor(0.6).setMetallicFactor(0);
const setMat = (node, m) => node.getMesh().listPrimitives().forEach((p) => p.setMaterial(m));

// ---------- parts ----------
const body = byName('Airless bottle body');
const cup = byName('Base cup');
const collar = byName('Shoulder collar');
const cap = byName('Over-cap');
const pump = byName('Pump actuator');
const nozzle = byName('Nozzle opening');

const nozzleB = bounds(nozzle), pumpB = bounds(pump);
fit(body, 0.5, 0, 2.1);
fit(collar, 0.485, 2.08, 2.27);
fit(pump, 0.34, 3.02, 3.5);
fit(cap, 0.49, 2.24, 3.75);
// nozzle sits on the actuator's spout face: scale it with the actuator
{
  const sxz = (0.34 * D) / Math.max(Math.abs(pumpB.min[0]), Math.abs(pumpB.max[0]), Math.abs(pumpB.min[2]), Math.abs(pumpB.max[2]));
  const sy = (0.48 * D) / (pumpB.max[1] - pumpB.min[1]);
  for (const p of nozzle.getMesh().listPrimitives()) {
    const pos = p.getAttribute('POSITION'); const v = [];
    for (let i = 0; i < pos.getCount(); i++) { pos.getElement(i, v); pos.setElement(i, [v[0] * sxz, (v[1] - pumpB.min[1]) * sy + 3.02 * D, v[2] * sxz]); }
  }
  void nozzleB;
}
cup.dispose(); // the real serum has no metal base cup: frosted glass to the floor

// Cylindrical UVs for the printed body (front = +Z). Back vertices clamp to a blank column so no seam shows.
for (const p of body.getMesh().listPrimitives()) {
  const pos = p.getAttribute('POSITION');
  let uv = p.getAttribute('TEXCOORD_0');
  const H = 2.1 * D, v = [], arr = new Float32Array(pos.getCount() * 2);
  for (let i = 0; i < pos.getCount(); i++) {
    pos.getElement(i, v);
    const th = Math.atan2(v[0], v[2]);
    let u = 0.5 + th / (2 * Math.PI);
    if (Math.abs(th) > (2 * Math.PI) / 3) u = 0.03;
    arr[i * 2] = u; arr[i * 2 + 1] = Math.min(1, Math.max(0, (H - v[1]) / H));
  }
  if (!uv) { uv = doc.createAccessor().setType('VEC2').setBuffer(buffer); p.setAttribute('TEXCOORD_0', uv); }
  uv.setArray(arr);
}

setMat(body, mBody); setMat(collar, mGold); setMat(pump, mWhite); setMat(cap, mCap); setMat(nozzle, mNozzle);

// ---------- faceted gold sleeve (added part, matches the 12-panel collar in the packshot) ----------
{
  const N = 12, r0 = 0.37 * D, r1 = 0.355 * D, y0 = 2.26 * D, y1 = 3.04 * D, lip = 0.03 * D;
  const P = [], Nn = [], I = [];
  const quad = (a, b, c, d, n) => { const s = P.length / 3; P.push(...a, ...b, ...c, ...d); for (let k = 0; k < 4; k++) Nn.push(...n); I.push(s, s + 1, s + 2, s, s + 2, s + 3); };
  for (let i = 0; i < N; i++) {
    const a0 = (i / N) * Math.PI * 2, a1 = ((i + 1) / N) * Math.PI * 2, am = (a0 + a1) / 2;
    const p = (r, a, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
    const n = [Math.sin(am), (r0 - r1) / (y1 - y0), Math.cos(am)]; const l = Math.hypot(...n);
    quad(p(r0, a0, y0), p(r0, a1, y0), p(r1, a1, y1), p(r1, a0, y1), n.map((x) => x / l));
    // rolled top lip
    quad(p(r1, a0, y1), p(r1, a1, y1), p(r1 * 0.92, a1, y1 + lip), p(r1 * 0.92, a0, y1 + lip), [Math.sin(am) * 0.5, 0.86, Math.cos(am) * 0.5]);
  }
  const acc = (type, arr) => doc.createAccessor().setType(type).setArray(arr).setBuffer(buffer);
  const prim = doc.createPrimitive().setAttribute('POSITION', acc('VEC3', new Float32Array(P))).setAttribute('NORMAL', acc('VEC3', new Float32Array(Nn)))
    .setIndices(acc('SCALAR', new Uint16Array(I))).setMaterial(mGold);
  const sleeve = doc.createNode('Gold faceted sleeve').setMesh(doc.createMesh('Gold faceted sleeve').addPrimitive(prim));
  byName('Cosmetic airless pump bottle 50 mL').addChild(sleeve);
}

const rootNode = byName('Cosmetic airless pump bottle 50 mL');
rootNode.setName('Sacred Frankincense Hyaluronic Acid Serum 30 mL');
// draw order: opaque parts first, clear cap last (three sorts transparents anyway)
root.listScenes()[0].setName('NaturalBeauty_Serum');
root.getAsset().generator = 'Natural Beauty build-serum.mjs (base: Innerscene Free Parts Library, CC0)';
await doc.transform(prune(), dedup());
fs.mkdirSync('public/models', { recursive: true });
await io.write('public/models/sacred-frankincense-serum.glb', doc);
console.log('wrote public/models/sacred-frankincense-serum.glb', fs.statSync('public/models/sacred-frankincense-serum.glb').size, 'bytes');

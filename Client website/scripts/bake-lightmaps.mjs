// Offline lightmap baker for the procedural Sanctuary chamber.
// Pure Node (no Blender, no GPU): stratified area-light sampling with shadow rays
// + short-range ambient occlusion against the axis-aligned occluders defined in
// src/scene/chamber.config.js. Output: public/lightmaps/<surface>.webp (sRGB).
//
//   node scripts/bake-lightmaps.mjs            (full quality)
//   node scripts/bake-lightmaps.mjs --preview  (quarter samples)
//
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const __file = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(__file), '..');

// ---------- shared math ----------
const EPS = 1e-3;
function rayBox(o, d, inv, b, tMax) {
  let t0 = 0, t1 = tMax;
  for (let a = 0; a < 3; a++) {
    if (d[a] === 0) { if (o[a] < b[a] || o[a] > b[a + 3]) return false; continue; }
    let tn = (b[a] - o[a]) * inv[a], tf = (b[a + 3] - o[a]) * inv[a];
    if (tn > tf) { const s = tn; tn = tf; tf = s; }
    if (tn > t0) t0 = tn;
    if (tf < t1) t1 = tf;
    if (t0 > t1) return false;
  }
  return true;
}
function occluded(boxes, o, d, tMax) {
  const inv = [1 / d[0], 1 / d[1], 1 / d[2]];
  for (let i = 0; i < boxes.length; i++) if (rayBox(o, d, inv, boxes[i], tMax)) return true;
  return false;
}
// deterministic hash RNG per texel (stable bakes, no flicker between runs)
function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s ^ (s << 13)) >>> 0, s = (s ^ (s >>> 17)) >>> 0, s = (s ^ (s << 5)) >>> 0) / 4294967296); }

function bakeRows(job) {
  const { surf, lights, boxes, y0, y1, aoRays, aoDist, sampleScale } = job;
  const [W, H] = surf.res;
  const out = new Float32Array((y1 - y0) * W * 3);
  const n = surf.normal;
  // tangent frame for hemisphere sampling
  const t = Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  const b = [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]];
  const tt = [b[1] * n[2] - b[2] * n[1], b[2] * n[0] - b[0] * n[2], b[0] * n[1] - b[1] * n[0]];

  for (let y = y0; y < y1; y++) {
    const v = 1 - (y + 0.5) / H; // image row 0 = v=1 (matches three's flipY)
    for (let x = 0; x < W; x++) {
      const u = (x + 0.5) / W;
      const rand = rng((y * 73856093) ^ (x * 19349663) ^ surf.seed);
      const p = [0, 1, 2].map(a => surf.origin[a] + surf.U[a] * u + surf.V[a] * v + n[a] * EPS * 5);
      let r = 0, g = 0, bl = 0;
      // direct light from area lights
      for (const L of lights) {
        const nu = Math.max(1, Math.round(L.su * Math.sqrt(sampleScale)));
        const nv = Math.max(4, Math.round(L.sv * Math.sqrt(sampleScale)));
        let acc = 0, cnt = 0;
        for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
          const su = (i + rand()) / nu - 0.5, sv = (j + rand()) / nv - 0.5;
          const q = [0, 1, 2].map(a => L.center[a] + L.U[a] * su + L.V[a] * sv);
          const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
          const dist2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2];
          const dist = Math.sqrt(dist2);
          d[0] /= dist; d[1] /= dist; d[2] /= dist;
          const cp = d[0] * n[0] + d[1] * n[1] + d[2] * n[2];
          const cl = -(d[0] * L.normal[0] + d[1] * L.normal[1] + d[2] * L.normal[2]);
          cnt++;
          if (cp <= 0 || cl <= 0) continue;
          if (occluded(boxes, p, d, dist - 0.03)) continue;
          acc += (cp * cl) / Math.max(dist2, 0.25);
        }
        const area = Math.hypot(...L.U) * Math.hypot(...L.V);
        const E = (L.power * area * acc) / (cnt * Math.PI);
        r += E * L.color[0]; g += E * L.color[1]; bl += E * L.color[2];
      }
      // ambient occlusion → cheap stand-in for one indirect bounce (deep indigo ambient)
      const NA = Math.max(4, Math.round(aoRays * sampleScale));
      let open = 0;
      for (let i = 0; i < NA; i++) {
        const r1 = rand(), r2 = rand();
        const phi = 2 * Math.PI * r1, sr = Math.sqrt(r2), z = Math.sqrt(1 - r2);
        const d = [0, 1, 2].map(a => tt[a] * Math.cos(phi) * sr + b[a] * Math.sin(phi) * sr + n[a] * z);
        if (!occluded(boxes, p, d, aoDist)) open++;
      }
      const ao = open / NA;
      const amb = [0.035, 0.032, 0.08];
      r += amb[0] * ao; g += amb[1] * ao; bl += amb[2] * ao;
      const k = ((y - y0) * W + x) * 3;
      out[k] = r; out[k + 1] = g; out[k + 2] = bl;
    }
  }
  return out;
}

if (!isMainThread) {
  parentPort.postMessage(bakeRows(workerData), []);
} else {
  const { surfaces, lights, occluders } = await import('../src/scene/chamber.config.js');
  const sharp = (await import('sharp')).default;
  const preview = process.argv.includes('--preview');
  const sampleScale = preview ? 0.25 : 1;
  const outDir = path.join(ROOT, 'public', 'lightmaps');
  fs.mkdirSync(outDir, { recursive: true });
  const boxes = occluders(), L = lights();
  const threads = Math.max(1, availableParallelism() - 1);
  const EXPOSURE = 1.0;
  const report = [];

  for (const [si, surf] of surfaces().entries()) {
    surf.seed = (si + 1) * 2654435761;
    const [W, H] = surf.res;
    const t0 = performance.now();
    const chunk = Math.ceil(H / threads);
    const parts = await Promise.all(Array.from({ length: threads }, (_, i) => {
      const y0 = i * chunk, y1 = Math.min(H, y0 + chunk);
      if (y0 >= y1) return Promise.resolve({ y0, data: new Float32Array(0) });
      return new Promise((res, rej) => {
        const w = new Worker(__file, { workerData: { surf, lights: L, boxes, y0, y1, aoRays: 24, aoDist: 1.6, sampleScale } });
        w.once('message', data => { res({ y0, data }); w.terminate(); });
        w.once('error', rej);
      });
    }));
    const hdr = new Float32Array(W * H * 3);
    for (const { y0, data } of parts) hdr.set(data, y0 * W * 3);

    // 3x3 box blur (denoise) → filmic-ish tone curve → sRGB 8-bit with ordered dither
    const blurred = new Float32Array(hdr.length);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let c = 0; c < 3; c++) {
      let s = 0, k = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const yy = y + dy, xx = x + dx;
        if (yy < 0 || yy >= H || xx < 0 || xx >= W) continue;
        s += hdr[(yy * W + xx) * 3 + c]; k++;
      }
      blurred[(y * W + x) * 3 + c] = s / k;
    }
    const px = Buffer.alloc(W * H * 3);
    const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let c = 0; c < 3; c++) {
      const i = (y * W + x) * 3 + c;
      const lin = 1 - Math.exp(-blurred[i] * EXPOSURE);                 // soft shoulder
      const srgb = lin <= 0.0031308 ? lin * 12.92 : 1.055 * Math.pow(lin, 1 / 2.4) - 0.055;
      const dither = (bayer[(y & 3) * 4 + (x & 3)] / 16 - 0.5) / 255;
      px[i] = Math.max(0, Math.min(255, Math.round((srgb + dither) * 255)));
    }
    const file = path.join(outDir, `${surf.name}.webp`);
    await sharp(px, { raw: { width: W, height: H, channels: 3 } }).webp({ quality: 88, smartSubsample: true }).toFile(file);
    const kb = (fs.statSync(file).size / 1024).toFixed(1);
    report.push(`${surf.name.padEnd(8)} ${W}x${H}  ${kb} KB  ${((performance.now() - t0) / 1000).toFixed(1)}s`);
    console.log(report.at(-1));
  }
  console.log(`done (${preview ? 'preview' : 'full'}) → public/lightmaps/`);
}

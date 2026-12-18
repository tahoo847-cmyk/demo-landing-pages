// Web-delivery pipeline for artwork images.
//
// AUTHENTICITY RULES (enforced here, do not relax without the artist's written approval):
//   - Only RESIZE (Lanczos3, never upscale) and FORMAT CONVERSION.
//   - No sharpening, no colour/tone adjustments, no cropping, no filters.
//   - The embedded ICC profile is preserved in every output.
//   - Placeholders are tagged isPlaceholder:true in the manifest and must be
//     rendered with a visible "Placeholder" label by the UI.
//
// Usage:
//   node scripts/prepare-artwork.mjs <inputDir> [--placeholder] [--widths=2560,1600,960]
// Output: public/artwork/<ID>-<width>.{avif,webp,jpg} + public/artwork/manifest.json (merged)
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const inDir = path.resolve(args.find(a => !a.startsWith('--')) ?? 'assets-src/artwork');
const isStock = args.includes('--stock');
const isPlaceholder = args.includes('--placeholder') || isStock;
const widths = (args.find(a => a.startsWith('--widths='))?.split('=')[1] ?? '2560,1600,960').split(',').map(Number);
const OUT = path.resolve('public/artwork');
fs.mkdirSync(OUT, { recursive: true });

const manifestPath = path.join(OUT, 'manifest.json');
const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {};
const metaPath = [path.join(inDir, 'stock.json'), path.join(inDir, 'placeholders.json')].find(p => fs.existsSync(p)) ?? '';
const meta = fs.existsSync(metaPath) ? Object.fromEntries(JSON.parse(fs.readFileSync(metaPath, 'utf8')).map(m => [m.id, m])) : {};

const files = fs.readdirSync(inDir).filter(f => /\.(jpe?g|png|tiff?|webp)$/i.test(f));
for (const f of files) {
  const id = path.parse(f).name;
  const src = path.join(inDir, f);
  const info = await sharp(src).metadata();
  const entry = {
    id,
    isPlaceholder,
    kind: isStock ? 'stock' : isPlaceholder ? 'placeholder' : 'artwork',
    credit: isStock ? `Temporary stock photograph by ${meta[id]?.photographer} on Unsplash, not artwork by Echo Featherston`
      : isPlaceholder ? 'Temporary placeholder — not artwork by Echo Featherston' : 'Echo Featherston — original optical photograph',
    photographer: meta[id]?.photographer ?? null, photographerUrl: meta[id]?.photographerUrl ?? null, source: meta[id]?.source ?? null, licence: meta[id]?.licence ?? null,
    role: meta[id]?.role ?? null,
    width: info.width, height: info.height, aspect: +(info.width / info.height).toFixed(4),
    iccProfile: Boolean(info.icc),
    sources: [],
  };
  // Never upscale: use the requested sizes that fit, and the original size if it is smaller than all of them.
  const longEdge = Math.max(info.width, info.height);
  const fitting = widths.filter(w => w <= longEdge);
  for (const w of fitting.length ? fitting : [longEdge]) {
    const base = path.join(OUT, `${id}-${w}`);
    // Resize by long edge, never enlarge. No other operation in the chain.
    const pipe = () => sharp(src).resize({ width: info.width >= info.height ? w : undefined, height: info.height > info.width ? w : undefined, withoutEnlargement: true, kernel: 'lanczos3' }).keepIccProfile();
    await pipe().avif({ quality: isPlaceholder && !isStock ? 50 : 62, effort: 6 }).toFile(`${base}.avif`);
    await pipe().webp({ quality: isPlaceholder && !isStock ? 72 : 82, effort: 6 }).toFile(`${base}.webp`);
    if (!isPlaceholder) await pipe().jpeg({ quality: 90, mozjpeg: true }).toFile(`${base}.jpg`);
    const sizes = Object.fromEntries(['avif', 'webp', 'jpg'].filter(x => fs.existsSync(`${base}.${x}`)).map(x => [x, fs.statSync(`${base}.${x}`).size]));
    entry.sources.push({ w, files: Object.keys(sizes).map(x => `artwork/${id}-${w}.${x}`), bytes: sizes });
  }
  manifest[id] = entry;
  console.log(id, entry.sources.map(s => `${s.w}: ${Object.entries(s.bytes).map(([k, v]) => `${k} ${(v / 1024).toFixed(0)}KB`).join(', ')}`).join(' | '));
}
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

// Production build (no bundler, no extra dependencies): copies the static site into dist/ exactly as it runs
// locally, plus ONLY the three.js / GSAP modules the page imports (resolved through the import map in
// index.html by following every static/dynamic import from src/). Usage: node build.js
const fs = require('fs'), path = require('path');
const root = __dirname, out = path.join(root, 'dist');

fs.rmSync(out, { recursive: true, force: true });
const copy = (rel) => { const s = path.join(root, rel), d = path.join(out, rel); fs.mkdirSync(path.dirname(d), { recursive: true }); fs.cpSync(s, d, { recursive: true }); };

// site files
for (const rel of ['index.html', 'styles.css', 'src', 'frames']) copy(rel);
// 3D assets; the 20.7 MB '40ft-iso-container-pack.glb' is not referenced by any code, so it is not shipped
const UNUSED = new Set(['public/assets/section03/hero-container/40ft-iso-container-pack.glb']);
(function walk(dir) {
  for (const e of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) walk(rel); else if (!UNUSED.has(rel)) copy(rel);
  }
})('public');

// import map -> follow the module graph
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const map = JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
const resolve = (spec, fromFile) => {
  if (spec.startsWith('.') || spec.startsWith('/')) return path.normalize(spec.startsWith('/') ? path.join(root, spec) : path.join(path.dirname(fromFile), spec));
  if (map[spec]) return path.join(root, map[spec]);
  const pre = Object.keys(map).find((k) => k.endsWith('/') && spec.startsWith(k));
  if (pre) return path.join(root, map[pre] + spec.slice(pre.length));
  throw new Error(`unresolved import "${spec}" in ${fromFile}`);
};
const RE = /(?:import|export)\s+(?:[^'"]*?\s+from\s+)?['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g;
const seen = new Set(), queue = fs.readdirSync(path.join(root, 'src')).filter((f) => f.endsWith('.js')).map((f) => path.join(root, 'src', f));
while (queue.length) {
  const file = queue.pop();
  if (seen.has(file)) continue; seen.add(file);
  const code = fs.readFileSync(file, 'utf8');
  for (const m of code.matchAll(RE)) {
    const spec = (m[1] || m[2]).split('?')[0];
    const target = resolve(spec, file);
    if (!fs.existsSync(target)) throw new Error(`missing module ${spec} -> ${target} (from ${file})`);
    queue.push(target);
  }
}
// library modules go to dist/vendor/ (static hosts may drop any folder named node_modules); only the
// import map in dist/index.html is rewritten to point there
let mods = 0, bytes = 0;
for (const f of seen) if (f.includes(`${path.sep}node_modules${path.sep}`)) {
  const rel = path.relative(path.join(root, 'node_modules'), f), d = path.join(out, 'vendor', rel);
  fs.mkdirSync(path.dirname(d), { recursive: true }); fs.copyFileSync(f, d); mods++; bytes += fs.statSync(f).size;
}
const distHtml = path.join(out, 'index.html');
fs.writeFileSync(distHtml, fs.readFileSync(distHtml, 'utf8').replace(/"\.\/node_modules\//g, '"./vendor/'));
if (/node_modules/.test(fs.readFileSync(distHtml, 'utf8'))) throw new Error('dist/index.html still references node_modules');

const total = (function size(d) { let s = 0; for (const e of fs.readdirSync(d, { withFileTypes: true })) s += e.isDirectory() ? size(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size; return s; })(out);
console.log(`dist/ ready: ${mods} library modules (${(bytes / 1048576).toFixed(2)} MB), total ${(total / 1048576).toFixed(1)} MB`);

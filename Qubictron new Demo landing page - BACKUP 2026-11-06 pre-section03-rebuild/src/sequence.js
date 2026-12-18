// Hybrid rendering: scroll-scrubbed playback of pre-rendered Section 01 frames.
// - All frames are fetched once as compressed WebP blobs (small, kept in memory).
// - Only a small window of frames around the playhead is decoded into ImageBitmaps (LRU, bounded),
//   so decoded-pixel memory stays fixed regardless of frame count.
// - Adjacent frames are cross-faded for sub-frame smoothness in both scroll directions.
// - Until every frame is downloaded the caller keeps using the live WebGL scene (ready === false).
const MAX_DECODED = 12;

export function createSequence({ enabled, scrollCount, introCount, dir }) {
  const cv = document.createElement('canvas');
  cv.id = 'seq';
  cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;display:block;z-index:0;visibility:hidden;background:#000';
  document.getElementById('scene').after(cv);
  const ctx = cv.getContext('2d', { alpha: false });

  // Film grain (frames are rendered grain-free so they compress well): one small noise tile,
  // shifted on the compositor with stepped transforms -> no per-frame repaint.
  const nc = document.createElement('canvas'); nc.width = nc.height = 160;
  const nx = nc.getContext('2d'), img = nx.createImageData(160, 160);
  for (let i = 0; i < img.data.length; i += 4) { const v = Math.random() * 255; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
  nx.putImageData(img, 0, 0);
  const grain = document.createElement('div');
  grain.style.cssText = `position:fixed;inset:-160px;z-index:1;pointer-events:none;visibility:hidden;opacity:.07;mix-blend-mode:overlay;background:url(${nc.toDataURL()});animation:qxgrain .6s steps(6) infinite`;
  const kf = document.createElement('style');
  kf.textContent = '@keyframes qxgrain{0%{transform:translate(0,0)}17%{transform:translate(-61px,37px)}33%{transform:translate(43px,-89px)}50%{transform:translate(-97px,-23px)}67%{transform:translate(71px,59px)}83%{transform:translate(-29px,101px)}}';
  document.head.append(kf);
  cv.after(grain);

  const blobs = { s: new Array(scrollCount), i: new Array(introCount) };
  const cache = new Map(); // key -> { bmp, used }
  const pending = new Set();
  let tick = 0, lastKey = '', W = 0, H = 0, exact = false;
  const api = { ready: false, show, draw, stats: { draws: 0, misses: 0, readyAt: 0 } };
  if (!enabled) return api;

  const pad = (n) => String(n).padStart(3, '0');
  const url = (k, n) => `${dir}/${k === 'i' ? 'intro' : 'f'}_${pad(n)}.webp`;

  // coarse-to-fine download order so the whole range fills in evenly
  const jobs = [];
  for (let n = 0; n < introCount; n++) jobs.push(['i', n]);
  const seen = new Set();
  for (const stepN of [16, 8, 4, 2, 1]) for (let n = 0; n < scrollCount; n += stepN) if (!seen.has(n)) { seen.add(n); jobs.push(['s', n]); }
  let done = 0, failed = false;
  const worker = async () => {
    while (jobs.length && !failed) {
      const [k, n] = jobs.shift();
      try {
        const r = await fetch(url(k, n));
        if (!r.ok) throw new Error(r.status);
        blobs[k][n] = await r.blob();
        if (++done === scrollCount + introCount) { api.ready = true; api.stats.readyAt = Math.round(performance.now()); }
      } catch (e) { failed = true; console.warn('[hybrid] frame load failed, staying on live rendering', url(k, n), e); }
    }
  };
  for (let w = 0; w < 6; w++) worker();

  function resize() {
    const dpr = Math.min(devicePixelRatio, 1.5);
    W = Math.round(innerWidth * dpr); H = Math.round(innerHeight * dpr);
    cv.width = W; cv.height = H; lastKey = '';
  }
  resize();
  addEventListener('resize', resize);

  function decode(k, n) {
    const key = k + n;
    if (cache.has(key) || pending.has(key) || !blobs[k][n]) return;
    pending.add(key);
    createImageBitmap(blobs[k][n]).then((bmp) => {
      pending.delete(key);
      cache.set(key, { bmp, used: ++tick });
      lastKey = ''; // a better frame may now be available
      if (cache.size > MAX_DECODED) {
        let oldK, oldU = Infinity;
        for (const [ck, v] of cache) if (v.used < oldU) { oldU = v.used; oldK = ck; }
        cache.get(oldK).bmp.close(); cache.delete(oldK);
      }
    }).catch(() => pending.delete(key));
  }
  function get(k, n) { const c = cache.get(k + n); if (c) c.used = ++tick; return c && c.bmp; }
  function nearest(k, n, count) {
    for (let d = 1; d < count; d++) {
      const a = get(k, n - d) || get(k, n + d);
      if (a) return a;
    }
    return null;
  }

  function blit(bmp, alpha, mx, my) {
    // cover-fit with 2% overscan so the cursor parallax offset never reveals an edge
    const s = Math.max(W / bmp.width, H / bmp.height) * 1.02;
    const dw = bmp.width * s, dh = bmp.height * s;
    ctx.globalAlpha = alpha;
    ctx.drawImage(bmp, (W - dw) / 2 - mx * W * 0.008, (H - dh) / 2 + my * H * 0.006, dw, dh);
  }

  function draw(p, intro, mouse) {
    const k = p < 0 ? 'i' : 's';
    const count = k === 'i' ? introCount : scrollCount;
    const f = (k === 'i' ? intro : p) * (count - 1);
    const i0 = Math.min(Math.floor(f), count - 1), i1 = Math.min(i0 + 1, count - 1), a = f - i0;
    for (let n = i0 - 2; n <= i1 + 3; n++) if (n >= 0 && n < count) decode(k, n);
    const key = `${k}${f.toFixed(3)}|${mouse.x.toFixed(3)}|${mouse.y.toFixed(3)}`;
    if (key === lastKey) return exact; // nothing changed: no redraw while idle
    const e0 = get(k, i0);
    const b0 = e0 || nearest(k, i0, count);
    if (!b0) { api.stats.misses++; return false; }
    lastKey = key; api.stats.draws++; exact = !!e0;
    blit(b0, 1, mouse.x, mouse.y);
    const b1 = a > 0.01 && i1 !== i0 && get(k, i1);
    if (b1) blit(b1, a, mouse.x, mouse.y);
    ctx.globalAlpha = 1;
    return exact;
  }

  function show(on) { cv.style.visibility = grain.style.visibility = on ? 'visible' : 'hidden'; }

  return api;
}

// Generates clearly-labelled TEMPORARY placeholder images (no photography involved).
// Every image carries "PLACEHOLDER" + "not artwork by Echo Featherston" in the
// centre AND in all four corners, so even a crop stays identifiable.
// Output masters: assets-src/placeholders/*.png → then run prepare-artwork.mjs.
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.resolve('assets-src/placeholders');
fs.mkdirSync(OUT, { recursive: true });

const SET = [
  { id: 'PH-HERO', w: 2560, h: 1600, role: 'Hero signature work' },
  ...[[3, 2], [2, 3], [4, 5], [1, 1], [16, 9], [3, 2], [2, 3], [5, 4], [3, 2], [4, 5]].map(([a, b], i) => {
    const L = 2560; const w = a >= b ? L : Math.round(L * a / b); const h = a >= b ? Math.round(L * b / a) : L;
    return { id: `PH-G${String(i + 1).padStart(2, '0')}`, w, h, role: `Gallery work ${i + 1} (${a}:${b})` };
  }),
  { id: 'PH-PORTRAIT', w: 1600, h: 2000, role: 'Artist portrait' },
  ...['Free Gallery', 'Membership', 'Collections', 'Installations', 'Optical Matrix'].map((n, i) => ({ id: `PH-P0${i + 1}`, w: 1200, h: 1600, role: `Pathway cover: ${n}` })),
];

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function svg({ id, w, h, role }, i) {
  const m = Math.min(w, h);
  const fs1 = Math.round(m * 0.085), fs2 = Math.round(m * 0.022), fs3 = Math.round(m * 0.016);
  const angle = (i * 37) % 180;
  const corner = `PLACEHOLDER · ${id}`;
  const pad = Math.round(m * 0.035);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#06060A"/><stop offset="1" stop-color="#16143A"/>
    </linearGradient>
    <linearGradient id="spec" gradientTransform="rotate(${angle} .5 .5)">
      ${['#ff3b3b', '#ffb03b', '#f5ff3b', '#3bff8a', '#3bd6ff', '#5a3bff', '#c23bff'].map((c, k) => `<stop offset="${k / 6}" stop-color="${c}"/>`).join('')}
    </linearGradient>
    <filter id="blur"><feGaussianBlur stdDeviation="${Math.round(m * 0.06)}"/></filter>
    <pattern id="hatch" width="${Math.round(m * 0.02)}" height="${Math.round(m * 0.02)}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="${Math.round(m * 0.02)}" stroke="#ffffff" stroke-opacity=".06" stroke-width="2"/>
    </pattern>
  </defs>
  <rect width="100%" height="100%" fill="url(#bg)"/>
  <rect width="100%" height="100%" fill="url(#hatch)"/>
  <ellipse cx="${w * (0.3 + 0.4 * ((i * 0.37) % 1))}" cy="${h * 0.5}" rx="${w * 0.42}" ry="${h * 0.12}" fill="url(#spec)" opacity=".38" filter="url(#blur)" transform="rotate(${angle - 90} ${w / 2} ${h / 2})"/>
  <rect x="${pad}" y="${pad}" width="${w - pad * 2}" height="${h - pad * 2}" fill="none" stroke="#C9CCD8" stroke-opacity=".35" stroke-width="${Math.max(2, Math.round(m * 0.002))}" stroke-dasharray="${m * 0.01} ${m * 0.01}"/>
  <g font-family="Consolas, 'Courier New', monospace" fill="#E9E8EE" text-anchor="middle">
    <text x="${w / 2}" y="${h / 2 - fs1 * 0.2}" font-size="${fs1}" letter-spacing="${fs1 * 0.12}">PLACEHOLDER</text>
    <text x="${w / 2}" y="${h / 2 + fs2 * 1.6}" font-size="${fs2}" fill-opacity=".85">TEMPORARY IMAGE — NOT ARTWORK BY ECHO FEATHERSTON</text>
    <text x="${w / 2}" y="${h / 2 + fs2 * 3.4}" font-size="${fs3}" fill-opacity=".6">${esc(id)} · ${esc(role)} · ${w}×${h}</text>
  </g>
  <g font-family="Consolas, 'Courier New', monospace" font-size="${fs3}" fill="#E9E8EE" fill-opacity=".7">
    <text x="${pad * 1.5}" y="${pad * 1.5 + fs3}">${corner}</text>
    <text x="${w - pad * 1.5}" y="${pad * 1.5 + fs3}" text-anchor="end">${corner}</text>
    <text x="${pad * 1.5}" y="${h - pad * 1.5}">${corner}</text>
    <text x="${w - pad * 1.5}" y="${h - pad * 1.5}" text-anchor="end">${corner}</text>
  </g>
</svg>`;
}

for (const [i, item] of SET.entries()) {
  const file = path.join(OUT, `${item.id}.png`);
  await sharp(Buffer.from(svg(item, i))).png({ compressionLevel: 9 }).toFile(file);
  console.log(item.id, `${item.w}x${item.h}`);
}
fs.writeFileSync(path.join(OUT, 'placeholders.json'), JSON.stringify(SET.map(s => ({ ...s, isPlaceholder: true })), null, 2));

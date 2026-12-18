// Single source of truth for the "Sanctuary" chamber.
// Imported by BOTH the runtime scene (src/scene/chamber.js) and the offline
// lightmap baker (scripts/bake-lightmaps.mjs), so baked light always matches geometry.
//
// Abstract architectural nave: obsidian floor, monolithic wall fins,
// a continuous ceiling light-slot and a square oculus above the artwork frame.
// Units: metres. Axes: x = width, y = up, z = depth (camera travels toward -z).

export const CHAMBER = {
  width: 8,
  height: 6.5,
  length: 30,           // z from +15 (entrance) to -15 (artwork wall)
  slotWidth: 0.35,      // ceiling light-slot from the entrance…
  slotEnd: -9.3,        // …ending well before the oculus (avoids reading as a cross from below)
  perimeterGap: 0.22,   // "floating ceiling": light gap along both walls (wall-wash)
  oculus: { size: 2.2, z: -11.5 }, // square opening above the frame
  fins: {
    spacing: 2.0,       // centre-to-centre along z
    thickness: 0.28,
    depth: 1.1,         // how far a fin projects from the wall
    zStart: 13,
    zEnd: -9,
  },
  plinth: { w: 1.8, h: 0.42, d: 0.9, z: -11.5 },
  frame:  { w: 2.4, h: 1.6, d: 0.06, y: 2.15, z: -11.5 }, // artwork plane centre
  seamStrip: { height: 0.012 }, // iridescent silver line at floor/wall junction
};

const C = CHAMBER;
const hw = C.width / 2, hl = C.length / 2;

/** Fin z-positions (shared). */
export function finZs() {
  const zs = [];
  for (let z = C.fins.zStart; z >= C.fins.zEnd - 1e-6; z -= C.fins.spacing) zs.push(+z.toFixed(4));
  return zs;
}

/**
 * Solid ceiling rectangles [x0, z0, x1, z1]: a grid decomposition that leaves
 * open the centre slot (entrance → slotEnd), the perimeter gaps and the oculus.
 * Shared by the baker (occluders) and the runtime (ceiling + roof meshes).
 */
export function ceilingRects() {
  const s = C.slotWidth / 2, g = C.perimeterGap, o = C.oculus, ox = o.size / 2;
  const oz0 = o.z - ox, oz1 = o.z + ox;
  const xs = [-hw + g, -ox, -s, s, ox, hw - g];
  const zs = [-hl, oz0, oz1, C.slotEnd, hl];
  const open = (cx, cz) =>
    (Math.abs(cx) < s && cz > C.slotEnd) ||                       // slot
    (Math.abs(cx) < ox && cz > oz0 && cz < oz1);                   // oculus
  const out = [];
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < zs.length - 1; j++) {
    const cx = (xs[i] + xs[i + 1]) / 2, cz = (zs[j] + zs[j + 1]) / 2;
    if (!open(cx, cz)) out.push([xs[i], zs[j], xs[i + 1], zs[j + 1]]);
  }
  return out;
}

/**
 * Axis-aligned occluder boxes [minX,minY,minZ,maxX,maxY,maxZ] used for
 * shadow / AO rays. Room shell is made of thick slabs so rays leave only
 * through the slot and oculus.
 */
export function occluders() {
  const b = [];
  const T = 0.5; // slab thickness
  // floor, walls, end walls
  b.push([-hw - T, -T, -hl - T, hw + T, 0, hl + T]);
  b.push([-hw - T, 0, -hl - T, -hw, C.height, hl + T]);
  b.push([hw, 0, -hl - T, hw + T, C.height, hl + T]);
  b.push([-hw, 0, -hl - T, hw, C.height, -hl]);
  b.push([-hw, 0, hl, hw, C.height, hl + T]);
  // ceiling slab pieces (openings left free)
  for (const [x0, z0, x1, z1] of ceilingRects()) b.push([x0, C.height, z0, x1, C.height + T, z1]);
  // fins on both walls
  for (const z of finZs()) {
    const t = C.fins.thickness / 2;
    b.push([-hw, 0, z - t, -hw + C.fins.depth, C.height, z + t]);
    b.push([hw - C.fins.depth, 0, z - t, hw, C.height, z + t]);
  }
  // plinth + frame
  const p = C.plinth, f = C.frame;
  b.push([-p.w / 2, 0, p.z - p.d / 2, p.w / 2, p.h, p.z + p.d / 2]);
  b.push([-f.w / 2, f.y - f.h / 2, f.z - f.d / 2, f.w / 2, f.y + f.h / 2, f.z + f.d / 2]);
  return b;
}

/**
 * Baked surfaces. Each is a rectangle: origin + u*U + v*V, (u,v) in [0,1].
 * Runtime builds the same quad with uv=(u,v) and applies `lightmaps/<name>.webp`.
 * Texel density ≈ 3–4 cm.
 */
export function surfaces() {
  const H = C.height;
  return [
    { name: 'floor',   origin: [-hw, 0, hl],  U: [C.width, 0, 0], V: [0, 0, -C.length], normal: [0, 1, 0],  res: [256, 960] },
    { name: 'ceiling', origin: [-hw, H, -hl], U: [C.width, 0, 0], V: [0, 0, C.length],  normal: [0, -1, 0], res: [128, 480] },
    { name: 'wallL',   origin: [-hw, 0, hl],  U: [0, 0, -C.length], V: [0, H, 0],       normal: [1, 0, 0],  res: [960, 208] },
    { name: 'wallR',   origin: [hw, 0, -hl],  U: [0, 0, C.length],  V: [0, H, 0],       normal: [-1, 0, 0], res: [960, 208] },
    { name: 'endWall', origin: [-hw, 0, -hl], U: [C.width, 0, 0], V: [0, H, 0],         normal: [0, 0, 1],  res: [256, 208] },
  ];
}

/** Light sources used by the bake (radiance units are relative). */
export function lights() {
  const { slotWidth: s, oculus: o, perimeterGap: g } = C;
  return [
    // centre light-slot (the camera descends through it): dim, cool silver
    { center: [0, C.height + 0.02, (hl + C.slotEnd) / 2], U: [s, 0, 0], V: [0, 0, hl - C.slotEnd - 0.1], normal: [0, -1, 0], color: [0.82, 0.86, 1.0], power: 1.4, su: 1, sv: 40 },
    // perimeter gaps: wall-wash between the fins (fins block the gap → rhythmic bays)
    ...[-1, 1].map(side => ({ center: [side * (hw - g / 2), C.height + 0.02, 0], U: [g, 0, 0], V: [0, 0, C.length - 0.2], normal: [0, -1, 0], color: [0.78, 0.8, 1.0], power: 7.0, su: 1, sv: 96 })),
    // oculus above the artwork: the brightest pool, neutral white
    { center: [0, C.height + 0.02, o.z], U: [o.size, 0, 0], V: [0, 0, o.size], normal: [0, -1, 0], color: [1.0, 0.985, 0.97], power: 11, su: 7, sv: 7 },
    // floor-seam strips: faint indigo glow (the strips themselves are emissive at runtime)
    ...[-1, 1].map(side => ({ center: [side * (hw - 0.01), 0.02, 0], U: [0, 0.02, 0], V: [0, 0, C.length], normal: [-side, 0, 0], color: [0.55, 0.52, 1.0], power: 5, su: 1, sv: 48 })),
  ];
}

/** Camera path keyframes for the scroll-driven descent (position, lookAt). */
export const CAMERA_PATH = [
  { p: [0, 22, 6],    t: [0, 0, 2] },     // top-down above the roof (reference: top-down start)
  { p: [0, 9.5, 4],   t: [0, 0, -2] },    // aligned with the slot
  { p: [0, 4.2, 10],  t: [0, 2.6, -4] },  // inside the nave
  { p: [0, 2.2, 0],   t: [0, 2.1, -11.5] },
  { p: [0, 2.05, -7.3],t: [0, 2.15, -11.5] }, // framed on the artwork
];

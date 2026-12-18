import type { PhotoKey } from "@/lib/photos";

/* ---------- Shapes (all morphable: same 4-point polygon + per-corner radius) ---------- */
export type ShapeKey = "sq" | "circle" | "arch" | "archB" | "qtl" | "qbr" | "triTR" | "triBL" | "triTL" | "diamond";

type ShapeDef = { clip: string; r: [string, string, string, string] }; // tl tr br bl

const SQ = "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)";
const Z = "0%";
export const SHAPES: Record<ShapeKey, ShapeDef> = {
  sq: { clip: SQ, r: [Z, Z, Z, Z] },
  circle: { clip: SQ, r: ["50%", "50%", "50%", "50%"] },
  arch: { clip: SQ, r: ["50%", "50%", Z, Z] },
  archB: { clip: SQ, r: [Z, Z, "50%", "50%"] },
  qtl: { clip: SQ, r: ["100%", Z, Z, Z] },
  qbr: { clip: SQ, r: [Z, Z, "100%", Z] },
  triTR: { clip: "polygon(0% 0%, 100% 0%, 100% 100%, 100% 100%)", r: [Z, Z, Z, Z] },
  triBL: { clip: "polygon(0% 0%, 0% 0%, 100% 100%, 0% 100%)", r: [Z, Z, Z, Z] },
  triTL: { clip: "polygon(0% 0%, 100% 0%, 0% 100%, 0% 100%)", r: [Z, Z, Z, Z] },
  diamond: { clip: "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)", r: [Z, Z, Z, Z] },
};

export const shapeStyle = (k: ShapeKey) => {
  const s = SHAPES[k];
  return {
    clipPath: s.clip,
    borderTopLeftRadius: s.r[0],
    borderTopRightRadius: s.r[1],
    borderBottomRightRadius: s.r[2],
    borderBottomLeftRadius: s.r[3],
  };
};

/* ---------- Palette (restrained infrastructure tones + signal) ---------- */
export const TONES = {
  graphite: "#1b1f26",
  slate: "#4a5562",
  steel: "#9aa4af",
  pale: "#d3d8de",
  signal: "#ff5a1f",
  soft: "#ffb894",
} as const;
export type Tone = keyof typeof TONES;

/* ---------- Tile spec ---------- */
export type TileSpec =
  | { t: "photo"; photo: PhotoKey }
  | { t: "shape"; shape: ShapeKey; tone: Tone }
  | { t: "word"; word: string; index: string }
  | { t: "brand" }
  | { t: "spot" }
  | null; // empty cell

const P = (photo: PhotoKey): TileSpec => ({ t: "photo", photo });
const S = (shape: ShapeKey, tone: Tone): TileSpec => ({ t: "shape", shape, tone });
const W = (word: string, index: string): TileSpec => ({ t: "word", word, index });
const B: TileSpec = { t: "brand" };
const O: TileSpec = { t: "spot" };
const _ = null;

/** Desktop: 11 × 3, spot in the centre cell. */
export const DESKTOP: TileSpec[][] = [
  [S("sq", "pale"), P("aisle"), S("triTR", "signal"), _, W("Compute", "01"), P("chip"), S("sq", "graphite"), S("diamond", "signal"), P("hall"), _, S("arch", "steel")],
  [P("rack"), S("circle", "steel"), W("Power", "02"), S("triBL", "slate"), P("board"), O, P("corridor"), S("arch", "pale"), W("Cooling", "03"), S("sq", "soft"), P("aerial")],
  [S("sq", "slate"), _, P("cable"), S("qbr", "pale"), S("archB", "graphite"), B, W("Network", "04"), P("array"), S("triTL", "steel"), _, S("sq", "graphite")],
];

/** Mobile: 6 × 4. */
export const MOBILE: TileSpec[][] = [
  [P("aisle"), S("sq", "pale"), W("Compute", "01"), S("triTR", "signal"), P("chip"), _],
  [S("circle", "steel"), P("rack"), O, P("board"), W("Power", "02"), S("arch", "slate")],
  [_, S("sq", "graphite"), P("cable"), B, S("diamond", "signal"), P("hall")],
  [W("Cooling", "03"), P("corridor"), S("arch", "pale"), _, S("sq", "soft"), W("Network", "04")],
];

/* ---------- Sliding-puzzle choreography ---------- */
export type Move = { id: number; col: number; row: number };
type Pos = { col: number; row: number };

function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

/**
 * For each empty cell, slide a neighbouring tile into it (vertical moves
 * preferred 5:1, never straight back). `steps` go out, then the same steps
 * replay in reverse so every tile returns home and the loop never drifts.
 */
export function buildRound(
  layout: TileSpec[][],
  seed: number,
  steps = 3
): { out: Move[][]; back: Move[][] } {
  const rows = layout.length;
  const cols = layout[0].length;
  const rand = rng(seed);

  const occ = new Map<string, number>(); // "c,r" -> tile id
  const pos = new Map<number, Pos>();
  const lastFrom = new Map<number, Pos>();
  let empties: Pos[] = [];
  let id = 0;
  layout.forEach((row, r) =>
    row.forEach((spec, c) => {
      if (spec === null) empties.push({ col: c, row: r });
      else {
        if (spec.t !== "spot") {
          occ.set(`${c},${r}`, id);
          pos.set(id, { col: c, row: r });
        }
        id++;
      }
    })
  );

  const out: Move[][] = [];
  const back: Move[][] = [];
  for (let s = 0; s < steps; s++) {
    const moves: Move[] = [];
    const reverse: Move[] = [];
    const moved = new Set<number>();
    const nextEmpties: Pos[] = [];
    for (const e of empties) {
      const cands: { tid: number; w: number; from: Pos }[] = [];
      for (const [dc, dr] of [[0, -1], [0, 1], [-1, 0], [1, 0]] as const) {
        const n = { col: e.col + dc, row: e.row + dr };
        if (n.col < 0 || n.row < 0 || n.col >= cols || n.row >= rows) continue;
        const tid = occ.get(`${n.col},${n.row}`);
        if (tid === undefined || moved.has(tid)) continue;
        const lf = lastFrom.get(tid);
        if (lf && lf.col === e.col && lf.row === e.row) continue; // no straight back
        cands.push({ tid, w: dc === 0 ? 5 : 1, from: n });
      }
      if (!cands.length) {
        nextEmpties.push(e);
        continue;
      }
      let pick = rand() * cands.reduce((a, c) => a + c.w, 0);
      const ch = cands.find((c) => (pick -= c.w) <= 0) ?? cands[0];
      occ.delete(`${ch.from.col},${ch.from.row}`);
      occ.set(`${e.col},${e.row}`, ch.tid);
      pos.set(ch.tid, e);
      lastFrom.set(ch.tid, ch.from);
      moved.add(ch.tid);
      moves.push({ id: ch.tid, col: e.col, row: e.row });
      reverse.push({ id: ch.tid, col: ch.from.col, row: ch.from.row });
      nextEmpties.push(ch.from);
    }
    empties = nextEmpties;
    out.push(moves);
    back.unshift(reverse);
  }
  return { out, back };
}

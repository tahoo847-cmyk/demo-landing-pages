/** Tiny isometric projection kit for the About page's technical drawings. */

export const ISO_C = Math.cos(Math.PI / 6); // 0.866
export const ISO_S = 0.5;

export type Pt = [number, number];

/** Project a point (x right-back, y left-back, z up) onto the screen, in units of `u` px. */
export const iso = (x: number, y: number, z: number, u: number): Pt => [(x - y) * ISO_C * u, (x + y) * ISO_S * u - z * u];

const r1 = (n: number) => Math.round(n * 10) / 10;
export const pts = (p: Pt[]) => p.map(([x, y]) => `${r1(x)},${r1(y)}`).join(" ");
export const line = (a: Pt, b: Pt) => ({ x1: r1(a[0]), y1: r1(a[1]), x2: r1(b[0]), y2: r1(b[1]) });
export const d = (p: Pt[], close = false) => "M" + p.map(([x, y]) => `${r1(x)} ${r1(y)}`).join("L") + (close ? "Z" : "");

/** The three visible faces of an axis-aligned box (top, the +y "left" face, the +x "right" face). */
export function box(x: number, y: number, z: number, w: number, dp: number, h: number, u: number) {
  const P = (a: number, b: number, c: number) => iso(a, b, c, u);
  return {
    top: pts([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + dp, z + h), P(x, y + dp, z + h)]),
    left: pts([P(x, y + dp, z), P(x + w, y + dp, z), P(x + w, y + dp, z + h), P(x, y + dp, z + h)]),
    right: pts([P(x + w, y, z), P(x + w, y + dp, z), P(x + w, y + dp, z + h), P(x + w, y, z + h)]),
  };
}

/** An isometric circle lying in a horizontal plane. */
export function isoCircle(cx: number, cy: number, z: number, r: number, u: number) {
  const [x, y] = iso(cx, cy, z, u);
  return { cx: r1(x), cy: r1(y), rx: r1(r * Math.SQRT2 * ISO_C * u), ry: r1(r * Math.SQRT2 * ISO_S * u) };
}

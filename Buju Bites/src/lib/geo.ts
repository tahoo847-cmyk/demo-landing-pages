import type { Point } from '../types';

/** Map artwork is drawn in a 400 × 260 coordinate space. 100 units ≈ 1 mile (fictional). */
export const MAP_W = 400;
export const MAP_H = 260;
const UNITS_PER_MILE = 100;

/** Grid-following route: leave on the nearest avenue, run east–west, then north–south. */
export function routePath(a: Point, b: Point): Point[] {
  const midY = Math.round((a.y + b.y) / 2 / 20) * 20 + 4;
  return [a, { x: a.x, y: midY }, { x: b.x, y: midY }, b];
}

export function pathLength(pts: Point[]) {
  let d = 0;
  for (let i = 1; i < pts.length; i++) d += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  return d;
}

export function routeDistance(a: Point, b: Point) {
  return Math.max(0.4, Math.round((pathLength(routePath(a, b)) / UNITS_PER_MILE) * 10) / 10);
}

export function pointAlong(pts: Point[], t: number): Point {
  const total = pathLength(pts);
  let target = Math.min(1, Math.max(0, t)) * total;
  for (let i = 1; i < pts.length; i++) {
    const seg = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    if (target <= seg) {
      const k = seg === 0 ? 0 : target / seg;
      return { x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * k, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * k };
    }
    target -= seg;
  }
  return pts[pts.length - 1];
}

export const toPoints = (pts: Point[]) => pts.map((p) => `${p.x},${p.y}`).join(' ');

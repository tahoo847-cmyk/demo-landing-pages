import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

type P = [number, number];

/** Revolves a closed (radius, height) profile. Each edge is its own band, so chamfers keep crisp, machined edges. */
export function machined(profile: P[], segments = 128) {
  const bands: THREE.BufferGeometry[] = [];
  for (let i = 0; i < profile.length; i++) {
    const a = profile[i];
    const b = profile[(i + 1) % profile.length];
    if (a[0] < 1e-4 && b[0] < 1e-4) continue;
    bands.push(new THREE.LatheGeometry([new THREE.Vector2(...a), new THREE.Vector2(...b)], segments));
  }
  const merged = mergeGeometries(bands)!;
  bands.forEach((g) => g.dispose());
  return merged;
}

/** A turned ring with chamfered edges and a machined groove on both faces. Axis is Y. */
export function ringProfile(rIn: number, rOut: number, h: number, c = 0.012, groove = 0): P[] {
  const m = (rIn + rOut) / 2;
  const g = groove;
  const top: P[] = g
    ? [[rOut - c, h], [m + g, h], [m + g, h - g], [m - g, h - g], [m - g, h], [rIn + c, h]]
    : [[rOut - c, h], [rIn + c, h]];
  const bottom: P[] = g
    ? [[rIn + c, -h], [m - g, -h], [m - g, -h + g], [m + g, -h + g], [m + g, -h], [rOut - c, -h]]
    : [[rIn + c, -h], [rOut - c, -h]];
  return [[rOut, -h + c], [rOut, h - c], ...top, [rIn, h - c], [rIn, -h + c], ...bottom];
}

/** Solid turned disc (no bore) with chamfers. Axis is Y. */
export function discProfile(r: number, h: number, c = 0.01): P[] {
  return [[0, -h], [r - c, -h], [r, -h + c], [r, h - c], [r - c, h], [0, h]];
}

/** Flat ring facing +Y, used for emerald inlays seated in a groove. */
export function inlay(rIn: number, rOut: number, y: number, segments = 128) {
  const g = new THREE.RingGeometry(rIn, rOut, segments);
  g.rotateX(-Math.PI / 2);
  g.translate(0, y, 0);
  return g;
}

function roundedRect(w: number, d: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -d / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + d - r);
  s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d);
  s.quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** Bevelled slab lying flat: w along X, d along Z, rising from y = 0 to height. */
export function slab(w: number, d: number, height: number, radius: number, bevel = 0.012) {
  const g = new THREE.ExtrudeGeometry(roundedRect(w - bevel * 2, d - bevel * 2, radius), {
    depth: height - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 10,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, bevel, 0);
  return g;
}

/** Cradle plate: a bevelled fork whose saddle holds the outer ring. Lies in the XY plane, thickness along Z. */
export function cradle(saddleR: number, centerY: number, thickness: number) {
  const s = new THREE.Shape();
  const half = saddleR * 0.84;
  const foot = saddleR * 0.98;
  const arm = centerY - Math.sqrt(saddleR ** 2 - half ** 2);
  s.moveTo(-foot, 0);
  s.lineTo(foot, 0);
  s.lineTo(foot, 0.04);
  s.bezierCurveTo(foot, 0.2, half + 0.05, arm - 0.16, half + 0.03, arm);
  s.lineTo(half, arm);
  s.absarc(0, centerY, saddleR, -Math.acos(half / saddleR), -Math.PI + Math.acos(half / saddleR), true);
  s.lineTo(-half - 0.03, arm);
  s.bezierCurveTo(-half - 0.05, arm - 0.16, -foot, 0.2, -foot, 0.04);
  s.closePath();
  const bevel = 0.008;
  const g = new THREE.ExtrudeGeometry(s, {
    depth: thickness - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 48,
  });
  g.translate(0, 0, -thickness / 2 + bevel);
  return g;
}

/** Hex fasteners spaced around a ring face. Axis Y; returns matrices for an InstancedMesh. */
export function boltRing(count: number, r: number, y: number) {
  const out: THREE.Matrix4[] = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    out.push(new THREE.Matrix4().makeTranslation(Math.cos(a) * r, y, Math.sin(a) * r));
  }
  return out;
}

export const CORE_Y = 1.18;

/** Functional paths: asset input → orchestration core, and core → settlement. */
export const PATHS = {
  inbound: new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.42, 0.56, 0),
    new THREE.Vector3(-1.12, 0.6, 0),
    new THREE.Vector3(-0.8, 1.05, 0),
    new THREE.Vector3(-0.42, CORE_Y, 0),
    new THREE.Vector3(-0.2, CORE_Y, 0),
  ]),
  outbound: new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.2, CORE_Y, 0),
    new THREE.Vector3(0.42, CORE_Y, 0),
    new THREE.Vector3(0.8, 1.02, 0),
    new THREE.Vector3(1.12, 0.74, 0),
    new THREE.Vector3(1.42, 0.72, 0),
  ]),
  floor: new THREE.LineCurve3(new THREE.Vector3(-2.05, 0.152, 0.5), new THREE.Vector3(2.05, 0.152, 0.5)),
};

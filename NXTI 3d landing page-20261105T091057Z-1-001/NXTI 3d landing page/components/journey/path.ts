import * as THREE from "three";

/**
 * The journey's world, in scene units. One continuous space: the sender phone at the origin, a payment pathway that
 * runs away from it in depth past the four role nodes, and the receiver phone waiting at the far end.
 */
export const WORLD = {
  /** Sender phone where the journey starts. */
  a: new THREE.Vector3(0, 0, 0),
  /** Sender phone in the closing composition, beside the receiver. Moved there while out of shot. */
  aEnd: new THREE.Vector3(7.25, 0, -10.8),
  /** Receiver phone at the end of the pathway. */
  b: new THREE.Vector3(10.4, 0, -10.8),
  /** The coin's resting place in the closing composition: between the phones, a little above. */
  top: new THREE.Vector3(8.85, 1.2, -10.5),
};

/**
 * The pathway: out of the sender's display, past the payment, conversion, NxtFi and payout nodes at varying heights
 * and depths, into the receiver's display.
 */
const POINTS = [
  [0.05, 0.25, 0.25],
  [1.9, 0.75, -1.3],
  [3.9, 0.05, -3.7],
  [6.15, 0.85, -6.2],
  [8.45, 0.15, -8.75],
  // Ends at the receiver's left edge, so the trail meets the device rather than drawing across its display.
  [9.72, 0.2, -10.45],
].map((p) => new THREE.Vector3(...p));

export const PATH = new THREE.CatmullRomCurve3(POINTS, false, "centripetal");

/** Arc-length position of a control point, so the coin, the drawn trail and the nodes all use the same measure. */
function arcAt(index: number) {
  const target = POINTS[index];
  let best = 0;
  let bestD = Infinity;
  for (let i = 0; i <= 2000; i++) {
    const u = i / 2000;
    const d = PATH.getPointAt(u).distanceToSquared(target);
    if (d < bestD) {
      bestD = d;
      best = u;
    }
  }
  return best;
}

/** Where each role's node sits along the pathway (0 at the sender to 1 at the receiver). */
export const ROLE_AT = [1, 2, 3, 4].map(arcAt);
export const ROLE_POINTS = [1, 2, 3, 4].map((i) => POINTS[i]);

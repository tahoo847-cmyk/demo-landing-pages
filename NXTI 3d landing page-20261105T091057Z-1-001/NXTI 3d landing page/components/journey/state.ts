import type { Mode } from "@/components/hero/choreography";

const TURN = Math.PI * 2;

/**
 * Scroll-driven values for the shared Challenge + Solution scene. GSAP writes them, the render loop reads them,
 * so React never re-renders on scroll.
 */
export const jr = {
  // Camera position and the point it looks at.
  cx: 0, cy: 0, cz: 9,
  tx: 0, ty: 0, tz: 0,
  parallax: 1,

  // The NxtFi stablecoin: position, rotation, size and visibility.
  px: 0, py: 0, pz: 0,
  rx: 0, ry: 0, rz: 0,
  scale: 1,
  coin: 1,
  /** The Challenge's closing: four coins open into a stack, one per stage. */
  spread: 0,
  /** A slow light sweep across the coin's metal while it converts. */
  shine: 0,

  // Phone A, the UAE sender, and phone B, the India receiver. `a` and `b` bring each one in from below and depth.
  a: 0, aRx: 0, aRy: -0.45,
  /** 0 at the start of the journey, 1 beside the receiver for the closing shot. Only changes while A is out of shot. */
  aMove: 0,
  b: 0, bRy: 0.75,
  /** Sender screen: 0 confirm, 1 sent. `tap` presses the confirm button and rings outward. */
  sent: 0, tap: 0,
  /** Receiver screen: 0 awaiting, 1 received. `pulse` is the mint ring as the payout lands. */
  received: 0, pulse: 0,

  // The 3D payment pathway: visibility, drawn trail, and the coin's place along it (0 sender to 1 receiver).
  path: 0, trail: 0, at: 0, onPath: 0,
  /** 0 the camera holds its own framing; 1 it travels behind the coin along the pathway. */
  follow: 0,
  /** Highlight for each role: 0 waiting, 1 active. Roles already passed settle at `DONE`. */
  n0: 0, n1: 0, n2: 0, n3: 0,

  // DOM labels pinned to points in the scene, 0 hidden to 1 shown.
  lStack: 0, lA: 0, lB: 0,

  /** Warm studio light, and the ivory depth haze, once the ivory background is in. */
  warm: 0,
};

export type Journey = typeof jr;
type Key = Pick<Journey, "cx" | "cy" | "cz" | "px" | "py" | "pz" | "rx" | "ry" | "rz">;

/** The Challenge: entry, then its five stages. The coin makes one full turn: face, reverse for the detail, face again. */
export const challengeKeys: Record<Mode, Key[]> = {
  desktop: [
    { cx: 0, cy: 0, cz: 9.4, px: 0.3, py: -1.9, pz: -1, rx: -1.15, ry: 0.5, rz: 0.34 },
    { cx: 0, cy: 0, cz: 9, px: 0, py: -1.05, pz: 0, rx: -0.92, ry: 0.14, rz: 0.14 },
    { cx: 0, cy: 0.1, cz: 7.8, px: 0.95, py: 0, pz: 0, rx: -0.16, ry: -0.5, rz: -0.08 },
    { cx: -0.12, cy: -0.05, cz: 7.8, px: -0.8, py: 0, pz: 0, rx: 0.12, ry: -Math.PI - 0.4, rz: 0.08 },
    { cx: 0.3, cy: 0, cz: 8.4, px: 1.0, py: 0, pz: 0, rx: 0.05, ry: -Math.PI - 0.15, rz: 0.02 },
    { cx: 0, cy: 0, cz: 10, px: -0.45, py: -0.15, pz: 0, rx: -1.05, ry: -TURN, rz: 0 },
  ],
  compact: [
    { cx: 0, cy: 0, cz: 16.6, px: 0.3, py: -4, pz: -1, rx: -1.15, ry: 0.4, rz: 0.3 },
    { cx: 0, cy: 0, cz: 16, px: 0, py: -1.92, pz: 0, rx: -0.92, ry: 0.12, rz: 0.12 },
    { cx: 0, cy: 0.05, cz: 16, px: 0, py: 1, pz: 0, rx: -0.12, ry: -0.42, rz: -0.06 },
    { cx: 0.1, cy: 0, cz: 16, px: 0, py: 1, pz: 0, rx: 0.1, ry: -Math.PI - 0.36, rz: 0.06 },
    { cx: 0, cy: 0, cz: 14.6, px: 0, py: 1.72, pz: 0, rx: 0.04, ry: -Math.PI - 0.08, rz: 0.01 },
    { cx: 0, cy: 0, cz: 16, px: 0, py: 0.42, pz: 0, rx: -1.05, ry: -TURN, rz: 0 },
  ],
};

/** Highlight level for a role the payment has already passed: still legible, clearly behind the active one. */
export const DONE = 0.4;

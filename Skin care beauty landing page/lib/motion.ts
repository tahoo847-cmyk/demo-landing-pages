// Shared motion state. GSAP ScrollTriggers (components/Experience.tsx) write it; the R3F scene reads it every frame.
// Splitting "tour" (hero) from "assemble" (vision) lets two scrubbed timelines own separate values
// so scrolling backwards through either one reverses cleanly.
export const stage = {
  intro: 0, // 0..1 load-in (parts fly together)
  tour: 0, // 0..1 hero (pinned): close-up camera tour over the pump and the printed label
  assemble: 0, // 0..1 vision: the bottle settles smaller and starts its slow turn
  y: 0, // vertical offset of the bottle, fraction of viewport height
  size: 0.52, // bottle height as a fraction of viewport height
  dim: 0, // 0..1 exposure drop while the about copy sits over the burst
  dim2: 0, // 0..1 exposure drop behind the vision marquee
  x: 0, // horizontal offset of the bottle, fraction of the visible width (hero composition)
};

export const pointer = { x: 0, y: 0, active: false };

export const signals = { modelReady: false };

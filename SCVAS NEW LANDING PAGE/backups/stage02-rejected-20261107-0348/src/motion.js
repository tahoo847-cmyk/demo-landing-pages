// Shared, mutable motion state read by the 3D scenes every rendered frame.
// GSAP tweens and DOM listeners write here; both R3F canvases run on
// frameloop="demand", so writers call requestRender()/requestGapRender().

export const motion = {
  intro: [0, 0, 0, 0], // per-bar entrance progress 0..1
  light: 0, // lighting settle 0..1
  scroll: 0, // hero scroll progress 0..1 (ScrollTrigger scrubbed)
  depart: 0, // hero departure 0..1 while Section 02 slides over it
  pointer: { x: 0, y: 0 }, // normalized -1..1, 0 = rest
  reduced: false,
  heroActive: true, // hero on screen → hero canvas may render
}

// Section 02 — "The Execution Gap"
export const gapMotion = {
  enter: 0, // panel arrival 0..1
  w: [0, 0, 0, 0], // per-challenge emphasis 0..1
  align: 0, // closing: bars resolve into the aligned sculpture
  active: false, // section on screen → gap canvas may render
}

let invalidateFn = null
let invalidateGapFn = null

export function setInvalidate(fn) {
  invalidateFn = fn
}
export function setGapInvalidate(fn) {
  invalidateGapFn = fn
}

export function requestRender() {
  if (invalidateFn && motion.heroActive) invalidateFn()
}
export function requestGapRender() {
  if (invalidateGapFn && gapMotion.active) invalidateGapFn()
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    const gl = c.getContext('webgl2') || c.getContext('webgl')
    const ok = !!gl
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return ok
  } catch {
    return false
  }
}

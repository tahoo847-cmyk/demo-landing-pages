// Shared, mutable motion state read by the hero 3D scene every rendered frame.
// GSAP tweens and DOM listeners write here; the R3F canvas runs on
// frameloop="demand", so writers call requestRender().

export const motion = {
  intro: [0, 0, 0, 0], // per-bar entrance progress 0..1
  light: 0, // lighting settle 0..1
  scroll: 0, // hero scroll progress 0..1 (ScrollTrigger scrubbed)
  depart: 0, // hero departure 0..1 while Section 02 slides over it
  pointer: { x: 0, y: 0 }, // normalized -1..1, 0 = rest
  reduced: false,
  heroActive: true, // hero on screen → hero canvas may render
}

let invalidateFn = null

export function setInvalidate(fn) {
  invalidateFn = fn
}

export function requestRender() {
  if (invalidateFn && motion.heroActive) invalidateFn()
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

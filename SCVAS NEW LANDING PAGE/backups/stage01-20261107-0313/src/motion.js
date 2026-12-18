// Shared, mutable motion state read by the 3D scene every rendered frame.
// GSAP tweens and DOM listeners write here; the R3F canvas runs on
// frameloop="demand", so writers call requestRender() to schedule a frame.

export const motion = {
  intro: [0, 0, 0, 0], // per-bar entrance progress 0..1
  light: 0, // lighting settle 0..1
  scroll: 0, // hero scroll progress 0..1 (ScrollTrigger scrubbed)
  pointer: { x: 0, y: 0 }, // normalized -1..1, 0 = rest
  reduced: false,
}

let invalidateFn = null

export function setInvalidate(fn) {
  invalidateFn = fn
}

export function requestRender() {
  if (invalidateFn) invalidateFn()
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

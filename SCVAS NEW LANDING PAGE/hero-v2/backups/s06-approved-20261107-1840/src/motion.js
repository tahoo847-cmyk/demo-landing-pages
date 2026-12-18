// Shared mutable state read by the 3D scene each rendered frame. GSAP and DOM
// listeners write here; the canvas renders on demand, so writers call
// requestRender().
export const motion = {
  intro: 0, // building entrance 0..1
  light: 0, // environmental light intensity 0..1
  scroll: 0, // hero scroll story 0..1 (scrubbed)
  pointer: { x: 0, y: 0 }, // -1..1
  reduced: false,
  // Stage 04 shared correction: the hero canvas skips render requests while
  // the hero is off screen (pointer moves no longer redraw a hidden scene).
  heroVisible: true,
}

let invalidateFn = null
export const setInvalidate = (fn) => (invalidateFn = fn)
export const requestRender = () => invalidateFn && motion.heroVisible && invalidateFn()

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    const gl = c.getContext('webgl2') || c.getContext('webgl')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return !!gl
  } catch {
    return false
  }
}

export function waitForFonts(timeout = 2500) {
  if (!document.fonts) return Promise.resolve()
  const load = Promise.all([
    document.fonts.load('400 96px "Manrope Variable"'),
    document.fonts.load('500 18px "Manrope Variable"'),
    document.fonts.load('600 14px "Manrope Variable"'),
  ]).then(() => document.fonts.ready)
  return Promise.race([load, new Promise((r) => setTimeout(r, timeout))])
}

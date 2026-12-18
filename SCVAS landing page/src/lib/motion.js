/**
 * Shared, mutable motion state. GSAP tweens / ScrollTrigger write to it and the
 * 3D scene reads from it every frame, so React never re-renders for motion.
 */
export const motion = {
  intro: 0, // 0 → 1 entrance progress
  scroll: 0, // 0 → 1 hero scroll progress
  pointerX: 0, // -1 → 1
  pointerY: 0, // -1 → 1
}

export const reducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function hasWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    )
  } catch {
    return false
  }
}

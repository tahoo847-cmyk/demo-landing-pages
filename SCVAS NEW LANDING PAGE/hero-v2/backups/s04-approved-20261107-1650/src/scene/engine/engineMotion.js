// Section 04 shared state (GSAP writes, the engine scene reads per frame).
export const engineMotion = {
  enter: 0, // rise into frame 0..1 (arrival, scrubbed)
  p: 0, // narrative progress 0..1 across the three states (scrubbed)
  pointer: { x: 0, y: 0 },
}
let invalidateFn = null
export const setEngineInvalidate = (fn) => (invalidateFn = fn)
export const renderEngine = () => invalidateFn?.()

export const clamp01 = (v) => Math.min(1, Math.max(0, v))
export const span = (p, a, b) => clamp01((p - a) / (b - a))
export const smooth = (t) => {
  const c = clamp01(t)
  return c * c * (3 - 2 * c)
}

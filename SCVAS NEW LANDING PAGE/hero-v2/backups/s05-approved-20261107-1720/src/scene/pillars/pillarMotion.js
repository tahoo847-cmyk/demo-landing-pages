// Section 02 shared state. GSAP writes scroll-scrubbed progress here; each
// pillar canvas reads it per rendered frame (frameloop="demand").
export const pillarMotion = {
  p: [0, 0, 0], // composition progress per pillar 0..1 (scrubbed)
  focus: [0, 0, 0], // 1 = active pillar (lighting emphasis)
  tilt: [
    { x: 0, y: 0 },
    { x: 0, y: 0 },
    { x: 0, y: 0 },
  ], // hover tilt per card, -1..1
}

const invalidators = [null, null, null]
export const setPillarInvalidate = (i, fn) => (invalidators[i] = fn)
export const renderPillar = (i) => invalidators[i]?.()
export const renderPillars = () => invalidators.forEach((f) => f?.())

export const clamp01 = (v) => Math.min(1, Math.max(0, v))
export const smooth = (t) => {
  const c = clamp01(t)
  return c * c * (3 - 2 * c)
}
// sub-range of a 0..1 progress
export const span = (p, a, b) => clamp01((p - a) / (b - a))

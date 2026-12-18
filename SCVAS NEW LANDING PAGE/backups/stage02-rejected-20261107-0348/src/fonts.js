// Resolve once the brand faces are ready (or after a timeout) so GSAP never
// measures fallback-font metrics.
export function waitForFonts(timeout = 2500) {
  if (!document.fonts) return Promise.resolve()
  const load = Promise.all([
    document.fonts.load('500 96px "Plus Jakarta Sans Variable"'),
    document.fonts.load('400 18px "Plus Jakarta Sans Variable"'),
    document.fonts.load('600 14px "Plus Jakarta Sans Variable"'),
    document.fonts.load('600 18px "Manrope Variable"'),
  ]).then(() => document.fonts.ready)
  return Promise.race([load, new Promise((r) => setTimeout(r, timeout))])
}

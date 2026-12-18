// GPU quality tier: 'high' (discrete GPU) | 'mid' (integrated) | 'low' (mobile / weak). Override with ?q=high|mid|low
function detect() {
  const q = new URLSearchParams(location.search).get('q')
  if (q) return q
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const r = (ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : '').toLowerCase()
    if (/mali|adreno|powervr|apple gpu|swiftshader|llvmpipe/.test(r) || matchMedia('(pointer: coarse)').matches) return 'low'
    if (/intel|uhd|iris|hd graphics|radeon\(tm\) graphics|vega \d graphics/.test(r)) return 'mid'
    return 'high'
  } catch {
    return 'mid'
  }
}

export const TIER = detect()
export const Q = {
  high: { dpr: 1.75, transmission: true, dof: true, shadows: 1024, villi: 620, particles: 1400 },
  mid: { dpr: 1.25, transmission: false, dof: false, shadows: 512, villi: 420, particles: 900 },
  low: { dpr: 1.0, transmission: false, dof: false, shadows: 0, villi: 300, particles: 600 },
}[TIER] || { dpr: 1.25, transmission: false, dof: false, shadows: 512, villi: 420, particles: 900 }

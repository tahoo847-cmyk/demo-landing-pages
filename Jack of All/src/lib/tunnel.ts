/**
 * Canvas 2D perspective corridor. Frames sit along Z, rays radiate from the
 * vanishing point across floor, ceiling and walls. Camera Z is scroll-driven;
 * `project` exposes the same camera so DOM cards can live inside the corridor.
 */
export type TunnelState = { camZ: number; reveal: number; opacity: number }

const GREY = '150,155,166'
const BLUE = '47,107,255'

export function createTunnel(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!
  let w = 0
  let h = 0
  let dpr = 1
  const state: TunnelState = { camZ: 0, reveal: 0, opacity: 0 }

  const SPACING = 0.85
  const DEPTH = 22
  const FOCAL = 1.1
  const NEAR = 0.3

  const view = () => {
    const scale = Math.min(w, h * 1.6)
    return { cx: w / 2, cy: h * 0.48, scale, HW: (w / scale) * 0.56, HH: (h / scale) * 0.6 }
  }

  /** Screen position + scale factor (px per world unit) of a point `dz` ahead of the camera. */
  const project = (x: number, y: number, dz: number) => {
    const v = view()
    const k = (FOCAL / dz) * v.scale
    return { x: v.cx + x * k, y: v.cy + y * k, k }
  }

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    w = canvas.clientWidth
    h = canvas.clientHeight
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    draw()
  }

  function line(x1: number, y1: number, x2: number, y2: number, c: string, a1: number, a2: number) {
    const g = ctx.createLinearGradient(x1, y1, x2, y2)
    g.addColorStop(0, `rgba(${c},${a1})`)
    g.addColorStop(1, `rgba(${c},${a2})`)
    ctx.strokeStyle = g
    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.lineTo(x2, y2)
    ctx.stroke()
  }

  function draw() {
    const { camZ, reveal, opacity } = state
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)
    if (opacity <= 0.001 || reveal <= 0.001) return
    ctx.globalAlpha = opacity
    ctx.lineWidth = 1.1
    const { HW, HH } = view()
    const far = NEAR + DEPTH * reveal

    // Rays: floor & ceiling fans, wall rails, corners. Drawn from beyond the
    // screen edge (dz tiny) towards the vanishing point.
    const rays: [number, number, boolean][] = []
    const nF = 14
    for (let i = 0; i <= nF; i++) {
      const x = -HW * 2.4 + (HW * 4.8 * i) / nF
      rays.push([x, HH, i % 7 === 3], [x, -HH, i % 7 === 5])
    }
    for (let i = 0; i <= 6; i++) {
      const y = -HH * 2 + (HH * 4 * i) / 6
      rays.push([-HW, y, i === 2], [HW, y, i === 4])
    }
    for (const [x, y, accent] of rays) {
      const a = project(x, y, 0.55)
      const b = project(x, y, far)
      line(a.x, a.y, b.x, b.y, accent ? BLUE : GREY, accent ? 0.7 : 0.5, 0.04)
    }

    // Receding frames.
    const first = Math.floor(camZ / SPACING)
    for (let n = first; n < first + DEPTH / SPACING + 2; n++) {
      const dz = n * SPACING - camZ
      if (dz < NEAR || dz > far) continue
      const t = dz / DEPTH
      const a = Math.max(0, (1 - t) ** 1.8) * Math.min(1, (dz - NEAR) / 0.5)
      const accent = ((n % 4) + 4) % 4 === 0
      const p1 = project(-HW, -HH, dz)
      const p2 = project(HW, HH, dz)
      ctx.strokeStyle = `rgba(${accent ? BLUE : GREY},${(accent ? 0.8 : 0.6) * a})`
      ctx.strokeRect(p1.x, p1.y, p2.x - p1.x, p2.y - p1.y)
    }
    ctx.globalAlpha = 1
  }

  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  resize()

  return { state, draw, project, view, dispose: () => ro.disconnect() }
}

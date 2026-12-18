// Art-directed architectural plates for Section 02, drawn procedurally and
// finished with a duotone + grain "photographic" treatment.
// Loaded into a headless page by scripts/plates/generate.mjs.
// These are original placeholders — swap public/plates/*.webp for licensed
// photography at any time (same filenames, ~8:7 crop).
;(() => {
  const W = 1600
  const H = 1400

  function rng(seed) {
    return () => {
      seed |= 0
      seed = (seed + 0x6d2b79f5) | 0
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
  }
  const lerp = (a, b, t) => a + (b - a) * t
  const g = (l, a = 1) => `rgba(${Math.round(l * 255)},${Math.round(l * 255)},${Math.round(l * 255)},${a})`
  const bil = (q, u, v) => {
    // q: [bl, br, tr, tl] → point at (u along bottom/top, v bottom→top)
    const bx = lerp(q[0][0], q[1][0], u)
    const by = lerp(q[0][1], q[1][1], u)
    const tx = lerp(q[3][0], q[2][0], u)
    const ty = lerp(q[3][1], q[2][1], u)
    return [lerp(bx, tx, v), lerp(by, ty, v)]
  }
  const poly = (ctx, pts) => {
    ctx.beginPath()
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
    ctx.closePath()
  }

  // ---- finishing: duotone ramp, accent, grain, vignette -------------------
  const RAMP = [
    [0.0, [4, 13, 30]],
    [0.3, [12, 38, 74]],
    [0.58, [74, 104, 148]],
    [0.82, [196, 211, 231]],
    [1.0, [246, 249, 253]],
  ]
  function ramp(l) {
    for (let i = 1; i < RAMP.length; i++) {
      if (l <= RAMP[i][0]) {
        const [t0, c0] = RAMP[i - 1]
        const [t1, c1] = RAMP[i]
        const t = (l - t0) / (t1 - t0)
        return [lerp(c0[0], c1[0], t), lerp(c0[1], c1[1], t), lerp(c0[2], c1[2], t)]
      }
    }
    return RAMP[RAMP.length - 1][1]
  }
  function finish(ctx, { seed = 1, grain = 9, vignette = 0.38, accent = null } = {}) {
    const img = ctx.getImageData(0, 0, W, H)
    const d = img.data
    const r = rng(seed)
    for (let i = 0; i < d.length; i += 4) {
      const p = i / 4
      const x = p % W
      const y = (p / W) | 0
      let l = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255
      // blue channel of the source marks "accent" pixels (SCAS electric blue)
      const acc = accent ? Math.max(0, (d[i + 2] - d[i]) / 255) : 0
      const dx = x / W - 0.5
      const dy = y / H - 0.5
      l *= 1 - vignette * Math.min(1, (dx * dx + dy * dy) * 2.2)
      let [cr, cg, cb] = ramp(Math.min(1, Math.max(0, l)))
      if (acc > 0) {
        cr = lerp(cr, 0, acc)
        cg = lerp(cg, 123, acc)
        cb = lerp(cb, 255, acc)
      }
      const n = (r() - 0.5) * grain * 2
      d[i] = cr + n
      d[i + 1] = cg + n
      d[i + 2] = cb + n
    }
    ctx.putImageData(img, 0, 0)
  }

  // ---- photographic lens: edge depth-of-field + highlight bloom ----------
  function lens(ctx, { dof = 6, focus = [0.5, 0.5], sharp = 0.28, bloom = 0.32, haze = null } = {}) {
    const c = ctx.canvas
    const tmp = (draw) => {
      const t = document.createElement('canvas')
      t.width = W
      t.height = H
      const tc = t.getContext('2d')
      draw(tc)
      return t
    }
    if (haze) {
      const [hx, hy, hr, ha] = haze
      const hg = ctx.createRadialGradient(W * hx, H * hy, 0, W * hx, H * hy, W * hr)
      hg.addColorStop(0, g(1, ha))
      hg.addColorStop(1, g(1, 0))
      ctx.fillStyle = hg
      ctx.fillRect(0, 0, W, H)
    }
    if (dof > 0) {
      const blurred = tmp((tc) => {
        tc.filter = `blur(${dof}px)`
        tc.drawImage(c, 0, 0)
        tc.filter = 'none'
        tc.globalCompositeOperation = 'destination-in'
        const m = tc.createRadialGradient(W * focus[0], H * focus[1], W * sharp * 0.6, W * focus[0], H * focus[1], W * 0.8)
        m.addColorStop(0, 'rgba(0,0,0,0)')
        m.addColorStop(1, 'rgba(0,0,0,1)')
        tc.fillStyle = m
        tc.fillRect(0, 0, W, H)
      })
      ctx.drawImage(blurred, 0, 0)
    }
    if (bloom > 0) {
      const glow = tmp((tc) => {
        tc.filter = 'blur(34px) brightness(1.15) contrast(1.9)'
        tc.drawImage(c, 0, 0)
      })
      ctx.globalCompositeOperation = 'screen'
      ctx.globalAlpha = bloom
      ctx.drawImage(glow, 0, 0)
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
    }
  }

  // ---- 01 · Glass façade, looking up a tower corner -------------------------
  function facade(ctx) {
    const r = rng(11)
    const sky = ctx.createLinearGradient(0, 0, 0, H)
    sky.addColorStop(0, g(0.96))
    sky.addColorStop(1, g(0.7))
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, W, H)

    const eb = [W * 0.5, H * 1.08]
    const et = [W * 0.58, -H * 0.12]
    const faces = [
      { q: [[-W * 0.35, H * 1.08], eb, et, [W * 0.1, -H * 0.12]], cols: 13, base: 0.34, spec: 0.18 },
      { q: [eb, [W * 1.4, H * 1.08], [W * 1.06, -H * 0.12], et], cols: 15, base: 0.58, spec: 0.32 },
    ]
    const rows = 30
    const fv = (v) => 1 - Math.pow(1 - v, 1.55)
    faces.forEach((f, fi) => {
      for (let i = 0; i < f.cols; i++) {
        for (let j = 0; j < rows; j++) {
          const u0 = i / f.cols
          const u1 = (i + 1) / f.cols
          const v0 = fv(j / rows)
          const v1 = fv((j + 1) / rows)
          const pts = [bil(f.q, u0, v0), bil(f.q, u1, v0), bil(f.q, u1, v1), bil(f.q, u0, v1)]
          const sweep = Math.max(0, Math.sin((u0 * 2.2 + v0 * 1.6 + fi * 0.7) * Math.PI)) * f.spec
          const l = Math.min(0.97, f.base + sweep + (r() - 0.5) * 0.09 + v0 * 0.12)
          const gr = ctx.createLinearGradient(pts[0][0], pts[0][1], pts[2][0], pts[2][1])
          gr.addColorStop(0, g(l * 0.92))
          gr.addColorStop(1, g(Math.min(1, l * 1.08)))
          ctx.fillStyle = gr
          poly(ctx, pts)
          ctx.fill()
        }
      }
      // mullions + transoms
      ctx.strokeStyle = g(0.08)
      for (let i = 0; i <= f.cols; i++) {
        const a = bil(f.q, i / f.cols, 0)
        const b = bil(f.q, i / f.cols, 1)
        ctx.lineWidth = i % 3 === 0 ? 7 : 3.5
        ctx.beginPath()
        ctx.moveTo(...a)
        ctx.lineTo(...b)
        ctx.stroke()
      }
      for (let j = 0; j <= rows; j++) {
        const v = fv(j / rows)
        const a = bil(f.q, 0, v)
        const b = bil(f.q, 1, v)
        ctx.lineWidth = lerp(5, 1.4, v)
        ctx.beginPath()
        ctx.moveTo(...a)
        ctx.lineTo(...b)
        ctx.stroke()
      }
    })
    // corner edge highlight
    ctx.strokeStyle = g(1, 0.85)
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(...eb)
    ctx.lineTo(...et)
    ctx.stroke()
    // soft sun flare on the bright face
    const fl = ctx.createRadialGradient(W * 0.82, H * 0.18, 0, W * 0.82, H * 0.18, W * 0.5)
    fl.addColorStop(0, g(1, 0.55))
    fl.addColorStop(1, g(1, 0))
    ctx.fillStyle = fl
    ctx.fillRect(0, 0, W, H)
    lens(ctx, { dof: 5, focus: [0.62, 0.42], sharp: 0.32, bloom: 0.22 })
    finish(ctx, { seed: 101, vignette: 0.3 })
  }

  // ---- 02 · Multi-storey atrium, several light sources --------------------
  function atrium(ctx) {
    const r = rng(23)
    const vp = [W * 0.5, H * 0.44]
    const inner = { x0: W * 0.4, x1: W * 0.6, y0: H * 0.3, y1: H * 0.56 }
    ctx.fillStyle = g(0.22)
    ctx.fillRect(0, 0, W, H)
    // ceiling skylight
    const sk = ctx.createLinearGradient(0, 0, 0, inner.y0)
    sk.addColorStop(0, g(0.98))
    sk.addColorStop(1, g(0.8))
    ctx.fillStyle = sk
    poly(ctx, [[0, 0], [W, 0], [inner.x1, inner.y0], [inner.x0, inner.y0]])
    ctx.fill()
    ctx.strokeStyle = g(0.35, 0.8)
    ctx.lineWidth = 3
    for (let i = 0; i <= 16; i++) {
      const t = i / 16
      ctx.beginPath()
      ctx.moveTo(lerp(0, W, t), 0)
      ctx.lineTo(lerp(inner.x0, inner.x1, t), inner.y0)
      ctx.stroke()
    }
    for (let k = 1; k < 7; k++) {
      const s = Math.pow(k / 7, 1.6)
      ctx.beginPath()
      ctx.moveTo(lerp(0, inner.x0, s), lerp(0, inner.y0, s))
      ctx.lineTo(lerp(W, inner.x1, s), lerp(0, inner.y0, s))
      ctx.stroke()
    }
    // floor
    const fl = ctx.createLinearGradient(0, inner.y1, 0, H)
    fl.addColorStop(0, g(0.55))
    fl.addColorStop(1, g(0.2))
    ctx.fillStyle = fl
    poly(ctx, [[0, H], [W, H], [inner.x1, inner.y1], [inner.x0, inner.y1]])
    ctx.fill()
    // end wall: glass
    ctx.fillStyle = g(0.9)
    ctx.fillRect(inner.x0, inner.y0, inner.x1 - inner.x0, inner.y1 - inner.y0)
    ctx.strokeStyle = g(0.4)
    ctx.lineWidth = 2
    for (let i = 1; i < 6; i++) {
      const x = lerp(inner.x0, inner.x1, i / 6)
      ctx.beginPath()
      ctx.moveTo(x, inner.y0)
      ctx.lineTo(x, inner.y1)
      ctx.stroke()
    }
    // side walls with storeys converging to the vanishing point
    const sides = [
      { edge: 0, ix: inner.x0, shade: 0.3 },
      { edge: W, ix: inner.x1, shade: 0.42 },
    ]
    const floors = 9
    sides.forEach((s) => {
      ctx.fillStyle = g(s.shade)
      poly(ctx, [[s.edge, 0], [s.ix, inner.y0], [s.ix, inner.y1], [s.edge, H]])
      ctx.fill()
      for (let f = 0; f < floors; f++) {
        const yE = lerp(-H * 0.05, H * 1.02, f / floors)
        const yE2 = yE + H * 0.06
        const yI = lerp(inner.y0, inner.y1, f / floors)
        const yI2 = yI + (inner.y1 - inner.y0) * 0.06
        // glass balustrade band (bright) + slab edge (dark)
        ctx.fillStyle = g(0.62 + r() * 0.2, 0.9)
        poly(ctx, [[s.edge, yE], [s.ix, yI], [s.ix, yI2], [s.edge, yE2]])
        ctx.fill()
        ctx.fillStyle = g(0.07)
        poly(ctx, [[s.edge, yE2], [s.ix, yI2], [s.ix, yI2 + 1.5], [s.edge, yE2 + 9]])
        ctx.fill()
        // window bays behind the balustrade
        for (let b = 1; b < 7; b++) {
          const t = Math.pow(b / 7, 1.8)
          const x = lerp(s.edge, s.ix, t)
          const yt = lerp(yE2 + 9, yI2, t)
          const yb = lerp(yE + H * (1 / floors), inner.y0 + (inner.y1 - inner.y0) * ((f + 1) / floors), t)
          ctx.strokeStyle = g(0.14, 0.7)
          ctx.lineWidth = lerp(5, 1, t)
          ctx.beginPath()
          ctx.moveTo(x, yt)
          ctx.lineTo(x, yb)
          ctx.stroke()
        }
      }
    })
    // three competing light sources (split focal directions)
    ;[
      [W * 0.18, H * 0.2, 0.42],
      [W * 0.86, H * 0.34, 0.36],
      [W * 0.5, H * 0.9, 0.3],
    ].forEach(([x, y, a]) => {
      const lg = ctx.createRadialGradient(x, y, 0, x, y, W * 0.38)
      lg.addColorStop(0, g(1, a))
      lg.addColorStop(1, g(1, 0))
      ctx.fillStyle = lg
      ctx.fillRect(0, 0, W, H)
    })
    // soften the hard end wall into light, then haze + depth of field
    ctx.filter = 'blur(10px)'
    ctx.fillStyle = g(1, 0.5)
    ctx.fillRect(inner.x0 - 10, inner.y0 - 10, inner.x1 - inner.x0 + 20, inner.y1 - inner.y0 + 20)
    ctx.filter = 'none'
    lens(ctx, { dof: 9, focus: [0.5, 0.44], sharp: 0.22, bloom: 0.38, haze: [0.5, 0.44, 0.42, 0.55] })
    finish(ctx, { seed: 202, vignette: 0.42 })
  }

  // ---- 03 · Data ledger macro: dense figures, shallow depth of field -------
  function ledger(ctx) {
    const r = rng(37)
    const bg = ctx.createLinearGradient(0, 0, 0, H)
    bg.addColorStop(0, g(0.05))
    bg.addColorStop(1, g(0.13))
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, W, H)
    const horizon = -H * 0.02
    const focus = 3.4
    const digits = () => {
      const n = Math.floor(r() * 9000000) / 100
      return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    }
    for (let row = 70; row >= 0; row--) {
      const z = 1 + row * 0.16
      const y = horizon + (H * 1.15) / z
      const fs = 58 / z
      if (fs < 4) continue
      ctx.filter = `blur(${Math.min(9, Math.abs(z - focus) * 1.9).toFixed(1)}px)`
      ctx.font = `500 ${fs.toFixed(1)}px "Consolas", "Courier New", monospace`
      const shift = (W * 0.5) * (1 - 1 / z)
      let x = -W * 0.3 + shift * 0.4 + (r() - 0.5) * 40
      const span = W * 1.6 / Math.max(1, Math.sqrt(z))
      while (x < W * 1.2) {
        const accent = r() < 0.05
        ctx.fillStyle = accent ? 'rgba(40,120,255,0.95)' : g(0.55 + r() * 0.4, 0.95)
        const s = digits()
        ctx.fillText(s, x, y)
        x += ctx.measureText(s).width + fs * (1.4 + r() * 2.4)
        if (r() < 0.06) {
          // mini bar sparkline
          ctx.fillStyle = g(0.5, 0.6)
          for (let b = 0; b < 8; b++) {
            const h = fs * (0.2 + r() * 0.8)
            ctx.fillRect(x + b * fs * 0.45, y - h, fs * 0.28, h)
          }
          x += fs * 5
        }
        if (x > span + W) break
      }
      // ruled line under each row
      ctx.fillStyle = g(0.4, 0.18)
      ctx.fillRect(0, y + fs * 0.35, W, Math.max(1, 2 / z))
    }
    ctx.filter = 'none'
    // reading glow across the focal band
    const gl = ctx.createLinearGradient(0, H * 0.25, 0, H * 0.6)
    gl.addColorStop(0, g(1, 0))
    gl.addColorStop(0.5, g(1, 0.07))
    gl.addColorStop(1, g(1, 0))
    ctx.fillStyle = gl
    ctx.fillRect(0, 0, W, H)
    finish(ctx, { seed: 303, vignette: 0.5, accent: true, grain: 11 })
  }

  // ---- 04 · Institutional colonnade, symmetric and controlled -------------
  function colonnade(ctx) {
    const vp = [W * 0.5, H * 0.5]
    ctx.fillStyle = g(0.16)
    ctx.fillRect(0, 0, W, H)
    // far opening — bright institutional light
    const far = ctx.createRadialGradient(vp[0], vp[1], 0, vp[0], vp[1], W * 0.42)
    far.addColorStop(0, g(1))
    far.addColorStop(0.25, g(0.9))
    far.addColorStop(1, g(0.16, 0))
    ctx.fillStyle = far
    ctx.fillRect(0, 0, W, H)
    // floor with polished reflection
    const fl = ctx.createLinearGradient(0, vp[1], 0, H)
    fl.addColorStop(0, g(0.62))
    fl.addColorStop(1, g(0.12))
    ctx.fillStyle = fl
    poly(ctx, [[0, H], [W, H], [vp[0] + 40, vp[1] + 30], [vp[0] - 40, vp[1] + 30]])
    ctx.fill()
    // floor joints converging
    ctx.strokeStyle = g(0.05, 0.35)
    ctx.lineWidth = 2
    for (let i = -10; i <= 10; i++) {
      ctx.beginPath()
      ctx.moveTo(vp[0] + i * W * 0.12, H)
      ctx.lineTo(vp[0] + i * 4, vp[1] + 30)
      ctx.stroke()
    }
    // coffered ceiling
    ctx.fillStyle = g(0.1)
    poly(ctx, [[0, 0], [W, 0], [vp[0] + 40, vp[1] - 60], [vp[0] - 40, vp[1] - 60]])
    ctx.fill()
    ctx.strokeStyle = g(0.3, 0.5)
    for (let k = 1; k < 14; k++) {
      const s = 1 - 1 / (1 + k * 0.45)
      const y = lerp(0, vp[1] - 60, s)
      ctx.beginPath()
      ctx.moveTo(lerp(0, vp[0] - 40, s), y)
      ctx.lineTo(lerp(W, vp[0] + 40, s), y)
      ctx.stroke()
    }
    // columns, farthest first
    for (let i = 14; i >= 0; i--) {
      const z = 1 + i * 0.62
      ;[-1, 1].forEach((side) => {
        const cxp = vp[0] + side * (W * 0.58) / z
        const w = 190 / z
        const top = vp[1] - (H * 0.86) / z
        const bot = vp[1] + (H * 0.62) / z
        const lit = side < 0 ? [0.18, 0.78, 0.35] : [0.35, 0.78, 0.18]
        const gr = ctx.createLinearGradient(cxp - w / 2, 0, cxp + w / 2, 0)
        gr.addColorStop(0, g(lit[0]))
        gr.addColorStop(0.55, g(lit[1]))
        gr.addColorStop(1, g(lit[2]))
        ctx.fillStyle = gr
        ctx.fillRect(cxp - w / 2, top, w, bot - top)
        // fluting
        ctx.strokeStyle = g(0, 0.18)
        ctx.lineWidth = Math.max(0.6, 3 / z)
        for (let f = 1; f < 7; f++) {
          const x = cxp - w / 2 + (w * f) / 7
          ctx.beginPath()
          ctx.moveTo(x, top + w * 0.25)
          ctx.lineTo(x, bot - w * 0.2)
          ctx.stroke()
        }
        // capital + base
        ctx.fillStyle = g(0.82)
        ctx.fillRect(cxp - w * 0.62, top - w * 0.18, w * 1.24, w * 0.22)
        ctx.fillStyle = g(0.55)
        ctx.fillRect(cxp - w * 0.6, bot - w * 0.12, w * 1.2, w * 0.16)
        // reflection
        ctx.fillStyle = g(lit[1] * 0.5, 0.18)
        ctx.fillRect(cxp - w / 2, bot + w * 0.05, w, (bot - top) * 0.35)
      })
    }
    // light shafts
    ctx.globalCompositeOperation = 'screen'
    ;[-1, 1].forEach((side) => {
      const sg = ctx.createLinearGradient(0, 0, 0, H)
      sg.addColorStop(0, g(1, 0.16))
      sg.addColorStop(1, g(1, 0))
      ctx.fillStyle = sg
      poly(ctx, [
        [vp[0] + side * W * 0.18, 0],
        [vp[0] + side * W * 0.3, 0],
        [vp[0] + side * W * 0.08, H],
        [vp[0] - side * W * 0.04, H],
      ])
      ctx.fill()
    })
    ctx.globalCompositeOperation = 'source-over'
    finish(ctx, { seed: 404, vignette: 0.45 })
  }

  // ---- 04 (v2) · Colonnade with atmospheric perspective --------------------
  function colonnadeAtmos(ctx) {
    const vp = [W * 0.5, H * 0.47]
    const FOG = 0.9
    const bg = ctx.createLinearGradient(0, 0, 0, H)
    bg.addColorStop(0, g(0.12))
    bg.addColorStop(0.47, g(0.5))
    bg.addColorStop(1, g(0.1))
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, W, H)
    // polished floor
    const fl = ctx.createLinearGradient(0, vp[1], 0, H)
    fl.addColorStop(0, g(0.7))
    fl.addColorStop(0.4, g(0.36))
    fl.addColorStop(1, g(0.1))
    ctx.fillStyle = fl
    ctx.fillRect(0, vp[1], W, H - vp[1])
    ctx.strokeStyle = g(0, 0.22)
    ctx.lineWidth = 2
    for (let i = -12; i <= 12; i++) {
      ctx.beginPath()
      ctx.moveTo(vp[0] + i * W * 0.11, H)
      ctx.lineTo(vp[0] + i * 3, vp[1])
      ctx.stroke()
    }
    for (let k = 1; k < 16; k++) {
      const y = vp[1] + (H - vp[1]) * Math.pow(k / 16, 2.2)
      ctx.strokeStyle = g(0, 0.12)
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(W, y)
      ctx.stroke()
    }
    // ceiling beams
    for (let k = 0; k < 18; k++) {
      const s = 1 / (1 + k * 0.5)
      const y = vp[1] - (H * 0.95) * s
      ctx.fillStyle = g(lerp(0.08, FOG, 1 - s) * 0.9, 0.9)
      ctx.fillRect(vp[0] - W * 0.9 * s, y, W * 1.8 * s, Math.max(1, 26 * s))
    }
    // far light
    const far = ctx.createRadialGradient(vp[0], vp[1], 0, vp[0], vp[1], W * 0.34)
    far.addColorStop(0, g(1, 1))
    far.addColorStop(0.35, g(0.95, 0.75))
    far.addColorStop(1, g(0.9, 0))
    ctx.fillStyle = far
    ctx.fillRect(0, 0, W, H)
    // columns, farthest first, fading into the light with distance
    for (let i = 16; i >= 0; i--) {
      const z = 1 + i * 0.6
      const fog = Math.min(0.92, Math.pow(1 - 1 / z, 1.3))
      ;[-1, 1].forEach((side) => {
        const cxp = vp[0] + side * (W * 0.6) / z
        const w = 200 / z
        const top = vp[1] - (H * 0.95) / z
        const bot = vp[1] + (H * 0.6) / z
        const tone = (l) => lerp(l, FOG, fog)
        const lit = side < 0 ? [0.1, 0.62, 0.22] : [0.22, 0.62, 0.1]
        if (i <= 1) ctx.filter = `blur(${i === 0 ? 7 : 3}px)`
        const gr = ctx.createLinearGradient(cxp - w / 2, 0, cxp + w / 2, 0)
        gr.addColorStop(0, g(tone(lit[0])))
        gr.addColorStop(0.55, g(tone(lit[1])))
        gr.addColorStop(1, g(tone(lit[2])))
        ctx.fillStyle = gr
        ctx.fillRect(cxp - w / 2, top, w, bot - top)
        ctx.fillStyle = g(tone(0.7))
        ctx.fillRect(cxp - w * 0.6, top - w * 0.16, w * 1.2, w * 0.2)
        ctx.fillStyle = g(tone(0.4))
        ctx.fillRect(cxp - w * 0.58, bot - w * 0.1, w * 1.16, w * 0.14)
        // floor reflection
        const rg = ctx.createLinearGradient(0, bot, 0, bot + (bot - top) * 0.4)
        rg.addColorStop(0, g(tone(0.45), 0.35))
        rg.addColorStop(1, g(tone(0.45), 0))
        ctx.fillStyle = rg
        ctx.fillRect(cxp - w / 2, bot + w * 0.04, w, (bot - top) * 0.4)
        ctx.filter = 'none'
      })
    }
    // light shafts through the colonnade
    ctx.globalCompositeOperation = 'screen'
    ;[-1, 1].forEach((side) => {
      const sg = ctx.createLinearGradient(0, 0, 0, H)
      sg.addColorStop(0, g(1, 0.14))
      sg.addColorStop(1, g(1, 0))
      ctx.fillStyle = sg
      ctx.filter = 'blur(18px)'
      poly(ctx, [
        [vp[0] + side * W * 0.2, 0],
        [vp[0] + side * W * 0.34, 0],
        [vp[0] + side * W * 0.1, H],
        [vp[0] - side * W * 0.02, H],
      ])
      ctx.fill()
      ctx.filter = 'none'
    })
    ctx.globalCompositeOperation = 'source-over'
    lens(ctx, { dof: 4, focus: [0.5, 0.47], sharp: 0.3, bloom: 0.36, haze: [0.5, 0.47, 0.3, 0.35] })
    finish(ctx, { seed: 404, vignette: 0.42 })
  }

  const PLATES = { facade, atrium, ledger, colonnade: colonnadeAtmos }
  window.renderPlate = (name) => {
    const c = document.createElement('canvas')
    c.width = W
    c.height = H
    const ctx = c.getContext('2d', { willReadFrequently: true })
    PLATES[name](ctx)
    return c.toDataURL('image/webp', 0.84)
  }
})()

// Section 02 (Three Pillars) validation + hero regression.
// Usage: node scripts/validate-pillars.mjs [url] [outDir]   SIZES=1920x1080,… optional
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
import path from 'node:path'

const URL = process.argv[2] || 'http://127.0.0.1:5175/'
const OUT = process.argv[3] || 'screenshots/pillars'
const BASE = 'screenshots/baseline-hero'
const SIZES = (process.env.SIZES || '1920x1080,1728x892,1440x900,1366x768').split(',').map((s) => s.split('x').map(Number))
fs.mkdirSync(OUT, { recursive: true })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--hide-scrollbars'],
})

async function diff(a, b) {
  if (!fs.existsSync(a) || !fs.existsSync(b)) return null
  const p = await browser.newPage()
  const res = await p.evaluate(
    async (A, B) => {
      const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = s })
      const [x, y] = await Promise.all([load(A), load(B)])
      const px = (img) => { const c = new OffscreenCanvas(img.width, img.height).getContext('2d'); c.drawImage(img, 0, 0); return c.getImageData(0, 0, img.width, img.height).data }
      const da = px(x), db = px(y)
      let changed = 0, sum = 0
      for (let k = 0; k < da.length; k += 4) {
        const d = (Math.abs(da[k] - db[k]) + Math.abs(da[k + 1] - db[k + 1]) + Math.abs(da[k + 2] - db[k + 2])) / 3
        sum += d
        if (d > 24) changed++
      }
      return { meanDiff: +(sum / (da.length / 4)).toFixed(2), changedPct: +((changed / (da.length / 4)) * 100).toFixed(2) }
    },
    'data:image/png;base64,' + fs.readFileSync(a).toString('base64'),
    'data:image/png;base64,' + fs.readFileSync(b).toString('base64'),
  )
  await p.close()
  return res
}

const measure = (page) =>
  page.evaluate(() => {
    const r = (e) => e.getBoundingClientRect()
    const sec = document.getElementById('capabilities')
    const cards = [...sec.querySelectorAll('.pl-card')]
    const title = sec.querySelector('.pl-title')
    const fs = parseFloat(getComputedStyle(title).fontSize)
    const lede = r(sec.querySelector('.pl-lede'))
    return {
      titleOneLine: r(sec.querySelector('.pl-hl')).height < fs * 1.5,
      titlePx: Math.round(fs),
      ledeBottom: Math.round(lede.bottom),
      cards: cards.map((c) => {
        const b = r(c)
        const d = r(c.querySelector('.pl-drawer-in'))
        const cs = getComputedStyle(c)
        return {
          left: Math.round(b.left),
          right: Math.round(b.right),
          top: Math.round(b.top),
          bottom: Math.round(Math.max(b.bottom, d.bottom)),
          opacity: +(+cs.opacity).toFixed(2),
          dim: +(+cs.getPropertyValue('--dim') || 0).toFixed(2),
          drawerOpen: +(1 - Math.min(1, Math.max(0, (r(c.querySelector('.pl-drawer')).top - d.top) / d.height))).toFixed(2),
          nameFits: (() => { const n = c.querySelector('.pl-name'); return n.scrollWidth <= n.clientWidth + 1 })(),
        }
      }),
      inView: cards.every((c) => { const b = r(c); return +getComputedStyle(c).opacity < 0.05 || (b.left >= 0 && b.right <= innerWidth && b.bottom <= innerHeight) }),
      headClear: cards.every((c) => +getComputedStyle(c).opacity < 0.05 || r(c).top > lede.bottom + 8),
      canvases: sec.querySelectorAll('canvas').length,
      focusTick: [...sec.querySelectorAll('.pl-tick')].findIndex((t) => t.classList.contains('is-on')),
      p: window.__pillars ? window.__pillars.p.map((v) => +v.toFixed(2)) : null,
    }
  })

const report = []
for (const [w, h] of SIZES) {
  const tag = `${w}x${h}`
  const page = await browser.newPage()
  const errors = []
  page.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(e.message))
  await page.setViewport({ width: w, height: h })
  await page.goto(URL, { waitUntil: 'networkidle0' })
  await sleep(5000)
  const shot = (n) => page.screenshot({ path: path.join(OUT, `${tag}-${n}.png`) })
  const go = async (y, ms = 2600) => (await page.evaluate((v) => scrollTo(0, v), Math.round(y)), await sleep(ms))
  const geo = await page.evaluate(() => {
    const hero = document.querySelector('.hero-scroll')
    const s = document.getElementById('capabilities')
    return { heroEnd: hero.offsetHeight - innerHeight, top: s.offsetTop, seq: s.offsetHeight - innerHeight }
  })

  await shot('01-hero-rest')
  await go(geo.heroEnd)
  await shot('02-hero-end')
  const heroRest = await diff(path.join(OUT, `${tag}-01-hero-rest.png`), path.join(BASE, `${tag}-2-rest.png`))
  const heroEnd = await diff(path.join(OUT, `${tag}-02-hero-end.png`), path.join(BASE, `${tag}-4-scroll-end.png`))

  await go(geo.top - h * 0.45)
  await shot('03-arrival')
  const states = {}
  const P = { s1: 0.16, s2: 0.5, s3: 0.8, exit: 0.99 }
  let k = 4
  for (const [n, p] of Object.entries(P)) {
    await go(geo.top + geo.seq * p, 3000)
    await shot(`${String(k++).padStart(2, '0')}-${n}`)
    states[n] = await measure(page)
  }
  // reverse: exit → s2 must match the forward s2 frame
  await go(geo.top + geo.seq * 0.5, 3200)
  await shot('10-reverse-s2')
  const reverse = await diff(path.join(OUT, `${tag}-10-reverse-s2.png`), path.join(OUT, `${tag}-05-s2.png`))
  // hover on the active card in s2
  await page.mouse.move(w * 0.56, h * 0.42, { steps: 8 })
  await sleep(900)
  await shot('11-hover-s2')
  await page.mouse.move(w / 2, h / 2) // neutral pointer (hero parallax rest)

  const perf = await page.evaluate(async ({ top, seq }) => {
    scrollTo(0, top)
    await new Promise((r) => setTimeout(r, 500))
    const t = []
    let last = performance.now()
    for (let i = 0; i < 240; i++) {
      await new Promise((r) => requestAnimationFrame(r))
      const n = performance.now()
      t.push(n - last)
      last = n
      scrollTo(0, top + (seq * i) / 240)
    }
    t.sort((a, b) => a - b)
    return { avg: +(t.reduce((a, b) => a + b, 0) / t.length).toFixed(1), p95: +t[Math.floor(t.length * 0.95)].toFixed(1) }
  }, geo)

  await go(0, 3000)
  await shot('99-top')
  const backTop = await diff(path.join(OUT, `${tag}-99-top.png`), path.join(OUT, `${tag}-01-hero-rest.png`))
  report.push({ size: tag, heroRest, heroEnd, reverse, backTop, perf, states, errors })
  await page.close()
}
await browser.close()
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1))
for (const r of report) {
  console.log(`\n=== ${r.size} errors:${r.errors.length} heroRest:${JSON.stringify(r.heroRest)} heroEnd:${JSON.stringify(r.heroEnd)} reverse:${JSON.stringify(r.reverse)} backTop:${JSON.stringify(r.backTop)} perf:${JSON.stringify(r.perf)}`)
  for (const [n, s] of Object.entries(r.states))
    console.log(`  ${n.padEnd(5)} p:${s.p} tick:${s.focusTick} titleOneLine:${s.titleOneLine}(${s.titlePx}px) inView:${s.inView} headClear:${s.headClear} canvases:${s.canvases} cards:${s.cards.map((c) => `[x${c.left}-${c.right} y${c.top}-${c.bottom} o${c.opacity} dim${c.dim} drawer${c.drawerOpen} fit${c.nameFits}]`).join(' ')}`)
  if (r.errors.length) console.log('  ERRORS', r.errors.slice(0, 4))
}

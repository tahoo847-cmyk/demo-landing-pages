// Section 02 validation + hero regression check.
// Usage: node scripts/validate-gap.mjs [url] [outDir] [baselineDir]
// SIZES=1920x1080,1440x900 to limit sizes.
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
import path from 'node:path'

const URL = process.argv[2] || 'http://127.0.0.1:5173/'
const OUT = process.argv[3] || 'screenshots/section02'
const BASE = process.argv[4] || 'screenshots/baseline-stage01'
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const ALL = [
  [1920, 1080],
  [1728, 892],
  [1440, 900],
  [1366, 768],
]
const only = process.env.SIZES ? process.env.SIZES.split(',') : null
const SIZES = ALL.filter(([w, h]) => !only || only.includes(`${w}x${h}`))
fs.mkdirSync(OUT, { recursive: true })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--hide-scrollbars'],
})

// mean-abs pixel diff of two PNG files, computed in a blank page
async function diff(a, b) {
  if (!fs.existsSync(a) || !fs.existsSync(b)) return null
  const p = await browser.newPage()
  const res = await p.evaluate(
    async (A, B) => {
      const load = (src) =>
        new Promise((r) => {
          const i = new Image()
          i.onload = () => r(i)
          i.src = src
        })
      const [ia, ib] = await Promise.all([load(A), load(B)])
      if (ia.width !== ib.width || ia.height !== ib.height) return { sizeMismatch: true }
      const c = (img) => {
        const cv = new OffscreenCanvas(img.width, img.height)
        const g = cv.getContext('2d')
        g.drawImage(img, 0, 0)
        return g.getImageData(0, 0, img.width, img.height).data
      }
      const da = c(ia)
      const db = c(ib)
      let sum = 0
      let changed = 0
      for (let k = 0; k < da.length; k += 4) {
        const d = (Math.abs(da[k] - db[k]) + Math.abs(da[k + 1] - db[k + 1]) + Math.abs(da[k + 2] - db[k + 2])) / 3
        sum += d
        if (d > 24) changed++
      }
      const n = da.length / 4
      return { meanDiff: +(sum / n).toFixed(2), changedPct: +((changed / n) * 100).toFixed(2) }
    },
    'data:image/png;base64,' + fs.readFileSync(a).toString('base64'),
    'data:image/png;base64,' + fs.readFileSync(b).toString('base64'),
  )
  await p.close()
  return res
}

const report = []
for (const [w, h] of SIZES) {
  const tag = `${w}x${h}`
  const page = await browser.newPage()
  const errors = []
  page.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && errors.push(`${m.type()}: ${m.text()}`))
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
  await page.setViewport({ width: w, height: h })
  await page.goto(URL, { waitUntil: 'networkidle0' })
  await sleep(5700)

  const shot = (name) => page.screenshot({ path: path.join(OUT, `${tag}-${name}.png`) })
  const go = async (y, wait = 2400) => {
    await page.evaluate((v) => window.scrollTo(0, v), Math.round(y))
    await sleep(wait)
  }
  const geo = await page.evaluate(() => {
    const hero = document.querySelector('.hero-scroll')
    const gap = document.getElementById('execution-gap')
    return {
      storyEnd: hero.offsetHeight - 2 * innerHeight,
      gapTop: gap.getBoundingClientRect().top + scrollY,
      gapSeq: gap.offsetHeight - innerHeight,
      docH: document.documentElement.scrollHeight,
    }
  })

  // ---- Section 01 regression
  await shot('01-hero-rest')
  await go(geo.storyEnd, 2800)
  await shot('02-hero-story-end')
  const heroRestDiff = await diff(path.join(OUT, `${tag}-01-hero-rest.png`), path.join(BASE, `${tag}-2-final.png`))
  const heroEndDiff = await diff(path.join(OUT, `${tag}-02-hero-story-end.png`), path.join(BASE, 'labels', `${tag}-p100.png`))

  // ---- Animation A: departure
  await go(geo.gapTop - h * 0.65, 2200)
  await shot('03-depart-35')
  await go(geo.gapTop - h * 0.3, 2200)
  await shot('04-depart-70')

  // ---- Animation B: arrival / heading reveal
  await go(geo.gapTop, 2600)
  await shot('05-gap-arrived')

  const measure = () =>
    page.evaluate(() => {
      const r = (e) => e.getBoundingClientRect()
      const lines = [...document.querySelectorAll('.gap-title .gl')]
      const fs = parseFloat(getComputedStyle(document.querySelector('.gap-title')).fontSize)
      const bars = window.__scasGapBounds ? window.__scasGapBounds() : null
      const rect = (sel) => {
        const b = r(document.querySelector(sel))
        return { left: Math.round(b.left), right: Math.round(b.right), top: Math.round(b.top), bottom: Math.round(b.bottom) }
      }
      const inter = (a, b) => b && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
      const titleInner = [...document.querySelectorAll('.gap-title .gl-in')].map(r)
      const copy = rect('.gap-copy')
      const list = rect('.gap-list')
      const rows = [...document.querySelectorAll('.gap-item')]
      const titlesRight = Math.max(...rows.map((x) => r(x.querySelector('.gi-title')).right))
      return {
        titleFontPx: Math.round(fs),
        titleLines: lines.map((l) => Math.round(r(l).height)),
        titleSingleLines: lines.every((l) => r(l).height < fs * 1.6),
        titleUnclipped: titleInner.every((b, i) => b.right <= r(lines[i]).right + 1),
        titleRight: Math.round(Math.max(...titleInner.map((b) => b.right))),
        bars: bars && Object.fromEntries(Object.entries(bars).map(([k, v]) => [k, Math.round(v)])),
        barsInView: bars ? bars.left >= 0 && bars.right <= innerWidth && bars.top >= 0 && bars.bottom <= innerHeight : null,
        listRight: Math.round(titlesRight),
        textVsBarsGap: bars ? Math.round(bars.left - Math.max(titlesRight, copy.right)) : null,
        copyHitsBars: inter(copy, bars),
        listBottom: list.bottom,
        fitsViewport: list.bottom <= innerHeight - 8 && copy.bottom <= innerHeight,
        rowOpacity: rows.map((x) => +(+getComputedStyle(x).opacity).toFixed(2)),
        ledeOpacity: +(+getComputedStyle(document.querySelector('.gap-lede')).opacity).toFixed(2),
        closingOpacity: +(+getComputedStyle(document.querySelector('.gap-closing')).opacity).toFixed(2),
        counter: document.querySelector('.gc-cur').textContent,
        heroActive: window.__scasHeroActive ? window.__scasHeroActive() : 'n/a',
      }
    })
  const states = { arrived: await measure() }

  // ---- Animation C: challenge sequence (progress within sticky distance)
  const P = { 'c1': 0.12, 'c2': 0.31, 'c3': 0.5, 'c4': 0.69, 'resolved': 0.97 }
  let k = 6
  for (const [name, p] of Object.entries(P)) {
    await go(geo.gapTop + geo.gapSeq * p, 2600)
    await shot(`${String(k++).padStart(2, '0')}-${name}`)
    states[name] = await measure()
  }
  // back to top → hero restored
  await go(0, 2600)
  await shot('99-back-to-top')
  const backDiff = await diff(path.join(OUT, `${tag}-99-back-to-top.png`), path.join(OUT, `${tag}-01-hero-rest.png`))

  report.push({ size: tag, geo, heroRestDiff, heroEndDiff, backToTopDiff: backDiff, states, errors })
  await page.close()
}

// reduced motion
{
  const p = await browser.newPage()
  await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
  await p.setViewport({ width: 1440, height: 900 })
  const errs = []
  p.on('pageerror', (e) => errs.push(e.message))
  await p.goto(URL, { waitUntil: 'networkidle0' })
  await sleep(1500)
  const top = await p.evaluate(() => document.getElementById('execution-gap').offsetTop)
  await p.evaluate((y) => window.scrollTo(0, y), top)
  await sleep(1500)
  await p.screenshot({ path: path.join(OUT, '1440x900-reduced-motion.png') })
  const rm = await p.evaluate(() => ({
    rows: [...document.querySelectorAll('.gap-item')].map((x) => +getComputedStyle(x).opacity),
    closing: +getComputedStyle(document.querySelector('.gap-closing')).opacity,
    titleVisible: document.querySelector('.gap-title .gl-in').getBoundingClientRect().height > 0,
  }))
  report.push({ reducedMotion: { ...rm, errs } })
  await p.close()
}

await browser.close()
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2))
for (const r of report) {
  if (!r.size) {
    console.log(JSON.stringify(r))
    continue
  }
  console.log(`\n=== ${r.size}  errors:${r.errors.length}  heroRestDiff:${JSON.stringify(r.heroRestDiff)}  heroEndDiff:${JSON.stringify(r.heroEndDiff)}  backToTop:${JSON.stringify(r.backToTopDiff)}`)
  for (const [k, s] of Object.entries(r.states))
    console.log(
      `  ${k.padEnd(9)} title:${s.titleFontPx}px lines:${s.titleLines} single:${s.titleSingleLines} unclipped:${s.titleUnclipped} titleR:${s.titleRight} bars:${JSON.stringify(s.bars)} inView:${s.barsInView} textGap:${s.textVsBarsGap} fits:${s.fitsViewport} rows:${s.rowOpacity} lede:${s.ledeOpacity} closing:${s.closingOpacity} counter:${s.counter}`,
    )
  if (r.errors.length) console.log('  ERRORS:', r.errors.slice(0, 5))
}

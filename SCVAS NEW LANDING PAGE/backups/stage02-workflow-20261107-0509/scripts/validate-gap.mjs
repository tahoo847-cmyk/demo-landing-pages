// Section 02 (workflow schematic) validation + hero regression check.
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

async function diff(a, b) {
  if (!fs.existsSync(a) || !fs.existsSync(b)) return null
  const p = await browser.newPage()
  const res = await p.evaluate(
    async (A, B) => {
      const load = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = src })
      const [ia, ib] = await Promise.all([load(A), load(B)])
      if (ia.width !== ib.width || ia.height !== ib.height) return { sizeMismatch: true }
      const px = (img) => { const c = new OffscreenCanvas(img.width, img.height).getContext('2d'); c.drawImage(img, 0, 0); return c.getImageData(0, 0, img.width, img.height).data }
      const da = px(ia), db = px(ib)
      let sum = 0, changed = 0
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

const measure = (page) =>
  page.evaluate(() => {
    const r = (e) => e.getBoundingClientRect()
    const op = (e) => +(+getComputedStyle(e).opacity).toFixed(2)
    const sec = document.getElementById('execution-gap')
    const lines = [...sec.querySelectorAll('.gap-title .gl')]
    const fs = parseFloat(getComputedStyle(sec.querySelector('.gap-title')).fontSize)
    const left = r(sec.querySelector('.gap-left'))
    const list = r(sec.querySelector('.gap-list'))
    const svg = r(sec.querySelector('svg.wf'))
    const scale = svg.width / 680
    const titlesRight = Math.max(...[...sec.querySelectorAll('.gi-title, .gap-title .gl-in, .gap-lede')].map((e) => r(e).right))
    const caps = [...sec.querySelectorAll('.wf-cap')].map(op)
    return {
      canvasesInSection: sec.querySelectorAll('canvas').length,
      canvasesOnPage: document.querySelectorAll('canvas').length,
      titlePx: Math.round(fs),
      titleSingleLines: lines.length === 3 && lines.every((l) => r(l).height < fs * 1.6),
      titleUnclipped: [...sec.querySelectorAll('.gap-title .gl-in')].every((e, i) => r(e).right <= r(lines[i]).right + 1),
      leftRight: Math.round(titlesRight),
      svgLeft: Math.round(svg.left),
      columnsClear: titlesRight < svg.left - 12,
      fits: list.bottom <= innerHeight - 4 && svg.bottom <= innerHeight - 4 && svg.top >= 0,
      svgPx: { w: Math.round(svg.width), h: Math.round(svg.height), top: Math.round(svg.top), bottom: Math.round(svg.bottom) },
      minDiagramTextPx: +(11 * scale).toFixed(1),
      captionPx: +(16.5 * scale).toFixed(1),
      ov: [...sec.querySelectorAll('.wf-ov')].map(op),
      caps,
      visibleCaps: caps.filter((o) => o > 0.05).length,
      items: [...sec.querySelectorAll('.gap-item')].map(op),
      counter: sec.querySelector('.gp-count span').textContent,
      lede: op(sec.querySelector('.gap-lede')),
      closing: op(sec.querySelector('.gap-closing')),
      done: op(sec.querySelector('.wf-done')),
    }
  })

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
  const go = async (y, wait = 2600) => {
    await page.evaluate((v) => window.scrollTo(0, v), Math.round(y))
    await sleep(wait)
  }
  const geo = await page.evaluate(() => {
    const hero = document.querySelector('.hero-scroll')
    const gap = document.getElementById('execution-gap')
    return { storyEnd: hero.offsetHeight - 2 * innerHeight, gapTop: gap.getBoundingClientRect().top + scrollY, seq: gap.offsetHeight - innerHeight }
  })

  // Section 01 regression
  await shot('01-hero-rest')
  await go(geo.storyEnd, 2800)
  await shot('02-hero-story-end')
  const heroRestDiff = await diff(path.join(OUT, `${tag}-01-hero-rest.png`), path.join(BASE, `${tag}-2-final.png`))
  const heroEndDiff = await diff(path.join(OUT, `${tag}-02-hero-story-end.png`), path.join(BASE, 'labels', `${tag}-p100.png`))

  // transition + arrival
  await go(geo.gapTop - h * 0.5, 2200)
  await shot('03-transition')
  await go(geo.gapTop, 2600)
  await shot('04-arrived')
  const states = { arrived: await measure(page) }

  // four states + resolution
  const P = { s1: 0.16, s2: 0.37, s3: 0.59, s4: 0.8, resolved: 0.98 } // mid-hold of each state
  let k = 5
  for (const [name, p] of Object.entries(P)) {
    await go(geo.gapTop + geo.seq * p)
    await shot(`${String(k++).padStart(2, '0')}-${name}`)
    states[name] = await measure(page)
  }

  // caption overlap sweep across every state boundary (no stacked captions)
  let maxStacked = 0
  for (let p = 0.02; p <= 0.98; p += 0.02) {
    await go(geo.gapTop + geo.seq * p, 1500)
    const s = await measure(page)
    maxStacked = Math.max(maxStacked, s.visibleCaps)
  }

  // frame timing while scrolling through the sequence
  const perf = await page.evaluate(async ({ top, seq }) => {
    window.scrollTo(0, top)
    await new Promise((r) => setTimeout(r, 600))
    const times = []
    let last = performance.now()
    const steps = 240
    for (let i = 0; i < steps; i++) {
      await new Promise((r) => requestAnimationFrame(r))
      const now = performance.now()
      times.push(now - last)
      last = now
      window.scrollTo(0, top + (seq * i) / steps)
    }
    times.sort((a, b) => a - b)
    const avg = times.reduce((a, b) => a + b, 0) / times.length
    return { avgFrameMs: +avg.toFixed(1), p95FrameMs: +times[Math.floor(times.length * 0.95)].toFixed(1) }
  }, geo)

  await go(0, 2600)
  await shot('99-back-to-top')
  const backToTop = await diff(path.join(OUT, `${tag}-99-back-to-top.png`), path.join(OUT, `${tag}-01-hero-rest.png`))

  report.push({ size: tag, heroRestDiff, heroEndDiff, backToTop, maxStackedCaptions: maxStacked, perf, states, errors })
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
  await p.evaluate(() => window.scrollTo(0, document.getElementById('execution-gap').offsetTop))
  await sleep(1200)
  await p.screenshot({ path: path.join(OUT, '1440x900-reduced-motion.png') })
  report.push({ reducedMotion: { ...(await measure(p)), errs } })
  await p.close()
}

await browser.close()
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2))
for (const r of report) {
  if (!r.size) {
    const m = r.reducedMotion
    console.log('\nreduced-motion: items', m.items, 'closing', m.closing, 'done', m.done, 'errs', m.errs.length)
    continue
  }
  console.log(`\n=== ${r.size} errors:${r.errors.length} heroRest:${JSON.stringify(r.heroRestDiff)} heroEnd:${JSON.stringify(r.heroEndDiff)} backToTop:${JSON.stringify(r.backToTop)} maxStackedCaptions:${r.maxStackedCaptions} perf:${JSON.stringify(r.perf)}`)
  const a = r.states.arrived
  console.log(`  canvas section/page:${a.canvasesInSection}/${a.canvasesOnPage} title:${a.titlePx}px 3lines:${a.titleSingleLines} unclipped:${a.titleUnclipped} colsClear:${a.columnsClear}(${a.leftRight}<${a.svgLeft}) fits:${a.fits} svg:${JSON.stringify(a.svgPx)} minTextPx:${a.minDiagramTextPx} captionPx:${a.captionPx}`)
  for (const [k, s] of Object.entries(r.states))
    console.log(`  ${k.padEnd(9)} ov:${s.ov} caps:${s.caps} items:${s.items} counter:${s.counter} lede:${s.lede} closing:${s.closing} done:${s.done} fits:${s.fits}`)
  if (r.errors.length) console.log('  ERRORS:', r.errors.slice(0, 5))
}

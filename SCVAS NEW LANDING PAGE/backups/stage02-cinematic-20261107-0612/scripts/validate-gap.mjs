// Section 02 (cinematic chapters) validation + hero regression check.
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
    const sec = document.getElementById('execution-gap')
    const r = (e) => e.getBoundingClientRect()
    const op = (e) => +(+getComputedStyle(e).opacity).toFixed(2)
    const masked = (el) => {
      const a = r(el)
      const b = r(el.parentElement)
      const vis = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top))
      return a.height ? vis / a.height : 0
    }
    const titleVis = [...sec.querySelectorAll('.ch-title .gl-in')].map(masked)
    const chapVis = [...sec.querySelectorAll('.ch-chap')].map((c) => {
      const lines = [...c.querySelectorAll('.gl-in')].map(masked)
      return +(lines.reduce((s, v) => s + v, 0) / lines.length).toFixed(2)
    })
    const win = r(sec.querySelector('.ch-window'))
    const textRight = Math.max(...[...sec.querySelectorAll('.ch-chap .gl-in, .ch-row-title, .ch-index')].map((e) => r(e).right))
    const lines = [...sec.querySelectorAll('.ch-title .gl, .ch-name .gl')]
    const imgs = [...sec.querySelectorAll('.ch-plate img')]
    return {
      canvasesInSection: sec.querySelectorAll('canvas').length,
      imagesLoaded: imgs.every((i) => i.complete && i.naturalWidth > 0),
      titleVisible: +(titleVis.reduce((s, v) => s + v, 0) / titleVis.length).toFixed(2),
      ledeOpacity: op(sec.querySelector('.ch-lede')),
      chapterVisible: chapVis,
      chaptersShown: chapVis.filter((v) => v > 0.05).length,
      windowClip: getComputedStyle(sec.querySelector('.ch-window')).clipPath,
      plateClips: [...sec.querySelectorAll('.ch-plate')].map((p) => getComputedStyle(p).clipPath),
      active: [...sec.querySelectorAll('.ch-row')].map((x) => +(+getComputedStyle(x).getPropertyValue('--active')).toFixed(2)),
      fills: [...sec.querySelectorAll('.ch-row-fill')].map((x) => +(r(x).width / r(x.parentElement).width).toFixed(2)),
      caption: sec.querySelector('.ch-cap span').textContent,
      treatments: {
        stripsOffset: [...sec.querySelectorAll('.ch-strip')].map((s) => Math.round(r(s).top - win.top)),
        winA: getComputedStyle(sec.querySelector('.ch-win-a')).clipPath,
        focus: op(sec.querySelector('.ch-focus')),
        nests: [...sec.querySelectorAll('.ch-nest')].map(op),
      },
      noWrap: lines.every((l) => r(l).height < parseFloat(getComputedStyle(l).fontSize) * 1.6),
      window: { left: Math.round(win.left), right: Math.round(win.right), top: Math.round(win.top), bottom: Math.round(win.bottom) },
      textClearOfWindow: textRight < win.left - 16,
      textRight: Math.round(textRight),
      captionInView: r(sec.querySelector('.ch-cap')).bottom <= innerHeight - 4,
      indexInView: r(sec.querySelector('.ch-index')).bottom <= innerHeight - 4,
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
  const go = async (y, wait = 2800) => {
    await page.evaluate((v) => window.scrollTo(0, v), Math.round(y))
    await sleep(wait)
  }
  const geo = await page.evaluate(() => {
    const hero = document.querySelector('.hero-scroll')
    const gap = document.getElementById('execution-gap')
    return { storyEnd: hero.offsetHeight - 2 * innerHeight, gapTop: gap.getBoundingClientRect().top + scrollY, seq: gap.offsetHeight - innerHeight }
  })

  await shot('01-hero-rest')
  await go(geo.storyEnd)
  await shot('02-hero-story-end')
  const heroRestDiff = await diff(path.join(OUT, `${tag}-01-hero-rest.png`), path.join(BASE, `${tag}-2-final.png`))
  const heroEndDiff = await diff(path.join(OUT, `${tag}-02-hero-story-end.png`), path.join(BASE, 'labels', `${tag}-p100.png`))

  await go(geo.gapTop - h * 0.5, 2400)
  await shot('03-transition')

  const P = { intro: 0.02, ch1: 0.24, ch2: 0.45, ch3: 0.66, ch4: 0.88 }
  const states = {}
  let k = 4
  for (const [name, p] of Object.entries(P)) {
    await go(geo.gapTop + geo.seq * p)
    await shot(`${String(k++).padStart(2, '0')}-${name}`)
    states[name] = await measure(page)
  }

  // sweep: never more than one chapter heading on screen; never intro + chapter together
  let maxChapters = 0
  let introOverlap = 0
  for (let p = 0.0; p <= 1.0001; p += 0.02) {
    await go(geo.gapTop + geo.seq * p, 1600)
    const s = await measure(page)
    maxChapters = Math.max(maxChapters, s.chaptersShown)
    if (s.titleVisible > 0.15 && s.chaptersShown > 0) introOverlap++
  }

  // reverse scroll: back from the end to ch2 must restore ch2 exactly
  await go(geo.gapTop + geo.seq * 0.45)
  await shot('10-reverse-ch2')
  const reverseDiff = await diff(path.join(OUT, `${tag}-10-reverse-ch2.png`), path.join(OUT, `${tag}-06-ch2.png`))

  const perf = await page.evaluate(async ({ gapTop, seq }) => {
    window.scrollTo(0, gapTop)
    await new Promise((r) => setTimeout(r, 600))
    const times = []
    let last = performance.now()
    for (let i = 0; i < 240; i++) {
      await new Promise((r) => requestAnimationFrame(r))
      const now = performance.now()
      times.push(now - last)
      last = now
      window.scrollTo(0, gapTop + (seq * i) / 240)
    }
    times.sort((a, b) => a - b)
    return { avgFrameMs: +(times.reduce((a, b) => a + b, 0) / times.length).toFixed(1), p95FrameMs: +times[Math.floor(times.length * 0.95)].toFixed(1) }
  }, geo)

  await go(0)
  await shot('99-back-to-top')
  const backToTop = await diff(path.join(OUT, `${tag}-99-back-to-top.png`), path.join(OUT, `${tag}-01-hero-rest.png`))

  report.push({ size: tag, heroRestDiff, heroEndDiff, backToTop, reverseDiff, maxChapters, introOverlap, perf, states, errors })
  await page.close()
}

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
  report.push({ reducedMotion: { title: (await measure(p)).titleVisible, errs } })
  await p.close()
}

await browser.close()
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2))
for (const r of report) {
  if (!r.size) {
    console.log('\nreduced-motion:', JSON.stringify(r.reducedMotion))
    continue
  }
  console.log(
    `\n=== ${r.size} errors:${r.errors.length} heroRest:${JSON.stringify(r.heroRestDiff)} heroEnd:${JSON.stringify(r.heroEndDiff)} backToTop:${JSON.stringify(r.backToTop)} reverse:${JSON.stringify(r.reverseDiff)} maxChapters:${r.maxChapters} introOverlap:${r.introOverlap} perf:${JSON.stringify(r.perf)}`,
  )
  for (const [k, s] of Object.entries(r.states))
    console.log(
      `  ${k.padEnd(6)} title:${s.titleVisible} lede:${s.ledeOpacity} chap:${s.chapterVisible} active:${s.active} fills:${s.fills} cap:"${s.caption}" clip:${s.windowClip} plates:${s.plateClips.map((c) => (c === 'none' || c.startsWith('inset(0') ? 'open' : 'shut')).join('/')} strips:${s.treatments.stripsOffset} focus:${s.treatments.focus} nests:${s.treatments.nests} noWrap:${s.noWrap} textClear:${s.textClearOfWindow}(${s.textRight}<${s.window.left}) capInView:${s.captionInView} idxInView:${s.indexInView} imgs:${s.imagesLoaded} canvas:${s.canvasesInSection}`,
    )
  if (r.errors.length) console.log('  ERRORS:', r.errors.slice(0, 5))
}

// Chrome validation for the Stage 01 hero.
// Usage: node scripts/validate.mjs [url] [outDir]
// Captures intro / final / mid-scroll / end-scroll screenshots at each desktop
// size and checks fonts, headline layout, overlap, console errors, ScrollTrigger.
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
import path from 'node:path'

const URL = process.argv[2] || 'http://127.0.0.1:5173/'
const OUT = process.argv[3] || 'screenshots'
const CHROME =
  process.env.CHROME_PATH ||
  ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find(
    (p) => fs.existsSync(p),
  )

const SIZES = [
  [1920, 1080],
  [1728, 892],
  [1440, 900],
  [1366, 768],
]
const only = process.env.SIZES ? process.env.SIZES.split(',') : null

fs.mkdirSync(OUT, { recursive: true })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--hide-scrollbars'],
})

const report = []
for (const [w, h] of SIZES) {
  const tag = `${w}x${h}`
  if (only && !only.includes(tag)) continue
  const page = await browser.newPage()
  const errors = []
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') errors.push(`${m.type()}: ${m.text()}`)
  })
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 })
  await page.goto(URL, { waitUntil: 'networkidle0' })

  await sleep(1500)
  await page.screenshot({ path: path.join(OUT, `${tag}-1-intro.png`) })
  await sleep(4200)
  await page.screenshot({ path: path.join(OUT, `${tag}-2-final.png`) })

  const checks = await page.evaluate(() => {
    const r = (el) => el.getBoundingClientRect()
    const lines = [...document.querySelectorAll('.headline .line')].map(r)
    const words = [...document.querySelectorAll('.headline .word')].map(r)
    const lineH = parseFloat(getComputedStyle(document.querySelector('.headline')).fontSize)
    const copy = [...document.querySelectorAll('.hero-copy, .ctas')].map(r)
    const textRight = Math.max(...[...document.querySelectorAll('.headline .word, .lede, .ctas .btn')].map((e) => r(e).right))
    const sculpt = window.__scasBounds ? window.__scasBounds() : null
    const navItems = [...document.querySelectorAll('.nav [data-intro]')].map((e) => +getComputedStyle(e).opacity)
    const ctaBox = r(document.querySelector('.ctas'))
    const hit = document.elementFromPoint(ctaBox.left + 30, ctaBox.top + ctaBox.height / 2)
    return {
      fontLoaded: document.fonts.check('500 96px "Plus Jakarta Sans Variable"'),
      fontFamily: getComputedStyle(document.querySelector('.headline')).fontFamily.split(',')[0],
      headlineFontPx: Math.round(lineH),
      lineCount: lines.length,
      lineHeights: lines.map((l) => Math.round(l.height)),
      singleLineEach: lines.every((l) => l.height < lineH * 1.5),
      linesOverlap: lines[0].bottom > lines[1].top + 2,
      wordsInViewport: words.every((b) => b.right <= innerWidth && b.left >= 0),
      copyBottom: Math.round(Math.max(...copy.map((b) => b.bottom))),
      viewportH: innerHeight,
      textRight: Math.round(textRight),
      sculpt: sculpt && Object.fromEntries(Object.entries(sculpt).map(([k, v]) => [k, Math.round(v)])),
      gapTextToSculpt: sculpt ? Math.round(sculpt.left - textRight) : null,
      sculptInView: sculpt ? sculpt.top >= 0 && sculpt.bottom <= innerHeight && sculpt.right <= innerWidth : null,
      navVisible: navItems.every((o) => o > 0.99),
      ctaClickable: !!hit?.closest('.btn'),
      scrollTriggers: window.ScrollTrigger ? window.ScrollTrigger.getAll().length : 'n/a',
      docHeight: document.documentElement.scrollHeight,
    }
  })

  // mid and end of the scroll story
  // hero story range (the hero wrapper's last viewport is Section 02's runway)
  const maxScroll = await page.evaluate(() => document.querySelector('.hero-scroll').offsetHeight - 2 * innerHeight)
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(maxScroll * 0.5))
  await sleep(2200)
  await page.screenshot({ path: path.join(OUT, `${tag}-3-scroll-mid.png`) })
  await page.evaluate((y) => window.scrollTo(0, y), maxScroll)
  await sleep(2400)
  await page.screenshot({ path: path.join(OUT, `${tag}-4-scroll-end.png`) })
  const endState = await page.evaluate(() => ({
    sculpt: window.__scasBounds ? window.__scasBounds() : null,
    copyOpacity: +getComputedStyle(document.querySelector('.exit-b')).opacity,
  }))
  checks.endSculptInView = endState.sculpt
    ? endState.sculpt.top >= 0 && endState.sculpt.bottom <= h && endState.sculpt.left >= 0 && endState.sculpt.right <= w
    : null
  checks.endSculpt = endState.sculpt && Object.fromEntries(Object.entries(endState.sculpt).map(([k, v]) => [k, Math.round(v)]))
  checks.endCopyOpacity = endState.copyOpacity

  // back to top: hero must restore
  await page.evaluate(() => window.scrollTo(0, 0))
  await sleep(2200)
  checks.restoredCopyOpacity = await page.evaluate(() => +getComputedStyle(document.querySelector('.exit-b')).opacity)

  checks.consoleErrors = errors
  report.push({ size: tag, ...checks })
  await page.close()
}

// ---- Extra behaviour checks at 1920x1080 ------------------------------------
if (!only || only.includes('extras')) {
  const extras = {}

  // cursor parallax: sculpture responds, then returns to rest
  const page = await browser.newPage()
  await page.setViewport({ width: 1920, height: 1080 })
  await page.goto(URL, { waitUntil: 'networkidle0' })
  await sleep(5500)
  const rest = await page.evaluate(() => window.__scasBounds())
  await page.mouse.move(1900, 60, { steps: 8 })
  await sleep(1800)
  const moved = await page.evaluate(() => window.__scasBounds())
  await page.mouse.move(960, 540, { steps: 8 })
  await sleep(2500)
  const back = await page.evaluate(() => window.__scasBounds())
  extras.parallaxShiftPx = Math.round(Math.abs(moved.left - rest.left) + Math.abs(moved.top - rest.top))
  extras.parallaxReturnErrPx = Math.round(Math.abs(back.left - rest.left) + Math.abs(back.top - rest.top))
  await page.close()

  // reduced motion: everything visible immediately, no scroll story
  const rm = await browser.newPage()
  await rm.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
  await rm.setViewport({ width: 1920, height: 1080 })
  await rm.goto(URL, { waitUntil: 'networkidle0' })
  await sleep(1200)
  extras.reducedMotion = await rm.evaluate(() => ({
    headlineOpacity: +getComputedStyle(document.querySelector('.headline .word')).opacity,
    docHeight: document.documentElement.scrollHeight,
    scrollTriggers: window.ScrollTrigger.getAll().length,
  }))
  await rm.screenshot({ path: path.join(OUT, '1920x1080-reduced-motion.png') })
  await rm.close()
  extras.reducedMotion.ok = extras.reducedMotion.headlineOpacity === 1 && extras.reducedMotion.scrollTriggers <= 2

  report.push({ extras })
}

// ---- WebGL unavailable → static fallback ------------------------------------
if (!only || only.includes('extras')) {
  const noGL = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--disable-webgl', '--disable-webgl2', '--disable-gpu', '--disable-software-rasterizer'] })
  const p = await noGL.newPage()
  const errs = []
  p.on('pageerror', (e) => errs.push(e.message))
  await p.setViewport({ width: 1440, height: 900 })
  await p.goto(URL, { waitUntil: 'networkidle0' })
  await sleep(5500)
  const fb = await p.evaluate(() => ({
    fallbackShown: !!document.querySelector('.fallback-bars'),
    canvas: !!document.querySelector('canvas'),
    headlineOpacity: +getComputedStyle(document.querySelector('.headline .word')).opacity,
  }))
  await p.screenshot({ path: path.join(OUT, '1440x900-webgl-fallback.png') })
  report.push({ webglFallback: { ...fb, pageErrors: errs } })
  await noGL.close()
}

await browser.close()
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2))
console.log(JSON.stringify(report, null, 2))

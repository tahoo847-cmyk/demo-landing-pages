// Section 04 (Intelligence Engine) validation + regression for Sections 01–03.
// Usage: node scripts/validate-intelligence.mjs [url] [outDir]   SIZES=… optional
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
import path from 'node:path'

const URL = process.argv[2] || 'http://127.0.0.1:5175/'
const OUT = process.argv[3] || 'screenshots/intelligence'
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
      let changed = 0
      for (let k = 0; k < da.length; k += 4) if ((Math.abs(da[k] - db[k]) + Math.abs(da[k + 1] - db[k + 1]) + Math.abs(da[k + 2] - db[k + 2])) / 3 > 24) changed++
      return +((changed / (da.length / 4)) * 100).toFixed(2)
    },
    'data:image/png;base64,' + fs.readFileSync(a).toString('base64'),
    'data:image/png;base64,' + fs.readFileSync(b).toString('base64'),
  )
  await p.close()
  return res
}

const probe = (page) =>
  page.evaluate(() => {
    const r = (e) => e.getBoundingClientRect()
    const sec = document.getElementById('intelligence')
    const copy = r(sec.querySelector('.ie-copy'))
    const vis = r(sec.querySelector('.ie-visual'))
    const caps = [...sec.querySelectorAll('.ie-cap')]
    const lines = [...sec.querySelectorAll('.ie-hl, .ie-close-line')]
    const close = r(sec.querySelector('.ie-close'))
    const states = r(sec.querySelector('.ie-states'))
    return {
      p: window.__engine ? +window.__engine.p.toFixed(2) : null,
      enter: window.__engine ? +window.__engine.enter.toFixed(2) : null,
      active: caps.map((c) => +(+getComputedStyle(c).getPropertyValue('--on') || 0).toFixed(2)),
      state: [...sec.querySelectorAll('.ie-state-label')].findIndex((s) => s.classList.contains('is-on')),
      columnsClear: copy.right <= vis.left + 1,
      copyFits: copy.bottom <= innerHeight - 4 && copy.top >= 0,
      closeInView: close.bottom <= innerHeight && close.left >= vis.left,
      closeClearOfStates: close.top > states.bottom,
      linesNoWrap: lines.every((l) => l.getBoundingClientRect().height < parseFloat(getComputedStyle(l).fontSize) * 1.5),
      titlePx: Math.round(parseFloat(getComputedStyle(sec.querySelector('.ie-title')).fontSize)),
      capTitlePx: Math.round(parseFloat(getComputedStyle(sec.querySelector('.ie-cap-title')).fontSize)),
      capTextPx: Math.round(parseFloat(getComputedStyle(sec.querySelector('.ie-cap-text')).fontSize)),
      canvases: document.querySelectorAll('canvas').length,
      heroVisible: window.__scasMotion ? window.__scasMotion.heroVisible : null,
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
  const go = async (y, ms = 2800) => (await page.evaluate((v) => scrollTo(0, v), Math.round(y)), await sleep(ms))
  const geo = await page.evaluate(() => {
    const pl = document.getElementById('capabilities')
    const ex = document.getElementById('expertise')
    const ie = document.getElementById('intelligence')
    return {
      heroEnd: document.querySelector('.hero-scroll').offsetHeight - innerHeight,
      plTop: pl.offsetTop,
      plSeq: pl.offsetHeight - innerHeight,
      exList: ex.querySelector('.ex-topline').getBoundingClientRect().top + scrollY,
      ieTop: ie.offsetTop,
      ieSeq: ie.offsetHeight - innerHeight,
    }
  })

  // ---- regression: 01, 02, 03
  const reg = {}
  await shot('r01-hero-rest')
  reg.heroRest = await diff(path.join(OUT, `${tag}-r01-hero-rest.png`), path.join('screenshots/baseline-hero', `${tag}-2-rest.png`))
  for (const [n, p, f] of [['s1', 0.16, '04-s1'], ['s3', 0.8, '06-s3'], ['exit', 0.99, '07-exit']]) {
    await go(geo.plTop + geo.plSeq * p, 3000)
    await shot(`r-pl-${n}`)
    reg[`pl_${n}`] = await diff(path.join(OUT, `${tag}-r-pl-${n}.png`), path.join('screenshots/baseline-s02', `${tag}-${f}.png`))
  }
  await go(geo.exList - h * 0.12)
  await page.mouse.move(8, h - 8)
  await sleep(900)
  await shot('r-ex-rest')
  reg.ex_rest = await diff(path.join(OUT, `${tag}-r-ex-rest.png`), path.join('screenshots/baseline-s03', `${tag}-03-rest.png`))

  // ---- Section 04
  await page.mouse.move(w / 2, h / 2)
  await go(geo.ieTop - h * 0.5)
  await shot('01-arrival')
  const states = {}
  for (const [n, p, k] of [['s1', 0.14, '02'], ['s2', 0.5, '03'], ['s3', 0.84, '04'], ['exit', 0.995, '05']]) {
    await go(geo.ieTop + geo.ieSeq * p, 3200)
    await shot(`${k}-${n}`)
    states[n] = await probe(page)
  }
  // hero must not re-render while hidden: pointer moves here should not wake it
  for (let i = 0; i < 6; i++) await page.mouse.move(w * (0.2 + i * 0.1), h * 0.5)
  const heroHidden = await page.evaluate(() => window.__scasMotion?.heroVisible === false)
  await page.mouse.move(w / 2, h / 2) // neutral pointer before the reverse comparison

  await go(geo.ieTop + geo.ieSeq * 0.5, 3400)
  await shot('06-reverse-s2')
  const reverse = await diff(path.join(OUT, `${tag}-06-reverse-s2.png`), path.join(OUT, `${tag}-03-s2.png`))

  const perf = await page.evaluate(async ({ ieTop, ieSeq }) => {
    scrollTo(0, ieTop)
    await new Promise((r) => setTimeout(r, 500))
    const t = []
    let last = performance.now()
    for (let i = 0; i < 240; i++) {
      await new Promise((r) => requestAnimationFrame(r))
      const n = performance.now()
      t.push(n - last)
      last = n
      scrollTo(0, ieTop + (ieSeq * i) / 240)
    }
    t.sort((a, b) => a - b)
    return { avg: +(t.reduce((a, b) => a + b, 0) / t.length).toFixed(1), p95: +t[Math.floor(t.length * 0.95)].toFixed(1) }
  }, geo)

  await go(0, 3000)
  await shot('99-top')
  const backTop = await diff(path.join(OUT, `${tag}-99-top.png`), path.join(OUT, `${tag}-r01-hero-rest.png`))
  report.push({ size: tag, reg, states, heroHidden, reverse, backTop, perf, errors })
  await page.close()
}
await browser.close()
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1))
for (const r of report) {
  console.log(`\n=== ${r.size} errors:${r.errors.length} regression%:${JSON.stringify(r.reg)} reverse:${r.reverse}% backTop:${r.backTop}% heroPausedOffscreen:${r.heroHidden} perf:${JSON.stringify(r.perf)}`)
  for (const [n, s] of Object.entries(r.states))
    console.log(`  ${n.padEnd(4)} p:${s.p} enter:${s.enter} capsOn:${s.active} state:${s.state} colsClear:${s.columnsClear} copyFits:${s.copyFits} closeInView:${s.closeInView} closeClear:${s.closeClearOfStates} noWrap:${s.linesNoWrap} type:${s.titlePx}/${s.capTitlePx}/${s.capTextPx}px canvases:${s.canvases}`)
  if (r.errors.length) console.log('  ERRORS', r.errors.slice(0, 4))
}

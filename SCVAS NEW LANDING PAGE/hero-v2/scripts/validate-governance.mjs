// Section 05 (Governance Framework) validation + regression for Sections 01–04.
// Usage: node scripts/validate-governance.mjs [url] [outDir]   SIZES=… optional
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
import path from 'node:path'

const URL = process.argv[2] || 'http://127.0.0.1:5175/'
const OUT = process.argv[3] || 'screenshots/governance'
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
    const sec = document.getElementById('governance')
    // projected bounds of the CSS-3D framework = union of its face rects
    const faces = [...sec.querySelectorAll('.gf-world .f')].map(r).filter((b) => b.width > 0 && b.height > 0)
    const fw = faces.reduce((a, b) => ({ l: Math.min(a.l, b.left), t: Math.min(a.t, b.top), r: Math.max(a.r, b.right), b: Math.max(a.b, b.bottom) }), { l: 1e9, t: 1e9, r: -1e9, b: -1e9 })
    const inter = (a, b) => a.l < b.right && a.r > b.left && a.t < b.bottom && a.b > b.top
    const copy = r(sec.querySelector('.gv-copy'))
    const close = r(sec.querySelector('.gv-close'))
    const legend = r(sec.querySelector('.gf-legend'))
    const caps = [...sec.querySelectorAll('.gv-cap')]
    const parts = [...sec.querySelectorAll('.gf-part')]
    const cs = (e, v) => +(+getComputedStyle(e).getPropertyValue(v) || 0).toFixed(2)
    return {
      framework: { l: Math.round(fw.l), t: Math.round(fw.t), r: Math.round(fw.r), b: Math.round(fw.b) },
      frameworkInView: fw.l >= 0 && fw.r <= innerWidth && fw.t >= 0 && fw.b <= innerHeight,
      clearOfCopy: !inter(fw, copy),
      clearOfLegend: !inter(fw, legend),
      clearOfClose: !inter(fw, close) || +getComputedStyle(close).opacity === 0,
      closeClearOfCaps: !inter({ l: close.left, t: close.top, r: close.right, b: close.bottom }, r(sec.querySelector('.gv-caps'))),
      copyFits: copy.bottom <= innerHeight - 4,
      noWrap: [...sec.querySelectorAll('.gv-hl, .gv-close-in')].every((l) => l.getBoundingClientRect().height < parseFloat(getComputedStyle(l).fontSize) * 1.5),
      capsOn: caps.map((c) => cs(c, '--on')),
      partsHl: parts.map((p) => cs(p, '--hl')), // order: plinth, blades, canopy
      partsDim: parts.map((p) => cs(p, '--dim')),
      hoverAttr: sec.querySelector('.gf-world').dataset.hover,
      hoveredPart: parts.findIndex((p) => p.classList.contains('is-hover')),
      titlePx: Math.round(parseFloat(getComputedStyle(sec.querySelector('.gv-title')).fontSize)),
      capTextPx: Math.round(parseFloat(getComputedStyle(sec.querySelector('.gv-cap-text')).fontSize)),
      canvases: document.querySelectorAll('canvas').length,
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
    const t = (id) => document.getElementById(id)
    return {
      plTop: t('capabilities').offsetTop,
      plSeq: t('capabilities').offsetHeight - innerHeight,
      exList: t('expertise').querySelector('.ex-topline').getBoundingClientRect().top + scrollY,
      ieTop: t('intelligence').offsetTop,
      ieSeq: t('intelligence').offsetHeight - innerHeight,
      gvTop: t('governance').offsetTop,
      gvSeq: t('governance').offsetHeight - innerHeight,
    }
  })

  // ---- regression 01–04
  const reg = {}
  await shot('r01-hero')
  reg.hero = await diff(path.join(OUT, `${tag}-r01-hero.png`), path.join('screenshots/baseline-hero', `${tag}-2-rest.png`))
  await go(geo.plTop + geo.plSeq * 0.99, 3000)
  await shot('r02-pl-exit')
  reg.s02 = await diff(path.join(OUT, `${tag}-r02-pl-exit.png`), path.join('screenshots/baseline-s02', `${tag}-07-exit.png`))
  await go(geo.exList - h * 0.12)
  await page.mouse.move(8, h - 8)
  await sleep(900)
  await shot('r03-ex-rest')
  reg.s03 = await diff(path.join(OUT, `${tag}-r03-ex-rest.png`), path.join('screenshots/baseline-s03', `${tag}-03-rest.png`))
  await page.mouse.move(w / 2, h / 2)
  for (const [n, p, f] of [['s1', 0.14, '02-s1'], ['s3', 0.84, '04-s3']]) {
    await go(geo.ieTop + geo.ieSeq * p, 3200)
    await shot(`r04-${n}`)
    reg[`s04_${n}`] = await diff(path.join(OUT, `${tag}-r04-${n}.png`), path.join('screenshots/baseline-s04', `${tag}-${f}.png`))
  }

  // ---- Section 05 story
  await page.mouse.move(w - 4, 4) // park the pointer away from the capabilities
  await go(geo.gvTop - h * 0.45)
  await shot('01-intro')
  const states = {}
  for (const [n, p, k] of [['governance', 0.17, '02'], ['risk', 0.43, '03'], ['regulation', 0.69, '04'], ['closing', 0.98, '05']]) {
    await go(geo.gvTop + geo.gvSeq * p, 3000)
    await shot(`${k}-${n}`)
    states[n] = await probe(page)
  }
  // ---- hovers (in the governance state): each capability lights its part, then releases
  await go(geo.gvTop + geo.gvSeq * 0.17, 3000)
  const before = await probe(page)
  const hovers = []
  for (let i = 0; i < 3; i++) {
    const b = await page.evaluate((k) => { const e = document.querySelectorAll('.gv-cap')[k].getBoundingClientRect(); return { x: e.left + e.width * 0.4, y: e.top + e.height / 2 } }, i)
    await page.mouse.move(b.x, b.y, { steps: 8 })
    await sleep(700)
    await shot(`1${i}-hover-${i + 1}`)
    hovers.push(await probe(page))
  }
  await page.mouse.move(w - 4, 4, { steps: 6 })
  await sleep(800)
  const afterHover = await probe(page)

  // ---- reverse: closing → risk must match the forward risk frame
  await go(geo.gvTop + geo.gvSeq * 0.98, 2600)
  await go(geo.gvTop + geo.gvSeq * 0.43, 3200)
  await shot('06-reverse-risk')
  const reverse = await diff(path.join(OUT, `${tag}-06-reverse-risk.png`), path.join(OUT, `${tag}-03-risk.png`))

  const perf = await page.evaluate(async ({ gvTop, gvSeq }) => {
    scrollTo(0, gvTop)
    await new Promise((r) => setTimeout(r, 500))
    const t = []
    let last = performance.now()
    for (let i = 0; i < 240; i++) {
      await new Promise((r) => requestAnimationFrame(r))
      const n = performance.now()
      t.push(n - last)
      last = n
      scrollTo(0, gvTop + (gvSeq * i) / 240)
    }
    t.sort((a, b) => a - b)
    return { avg: +(t.reduce((a, b) => a + b, 0) / t.length).toFixed(1), p95: +t[Math.floor(t.length * 0.95)].toFixed(1) }
  }, geo)

  report.push({ size: tag, reg, states, before, hovers, afterHover, reverse, perf, errors })
  await page.close()
}
await browser.close()
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1))
for (const r of report) {
  console.log(`\n=== ${r.size} errors:${r.errors.length} regression%:${JSON.stringify(r.reg)} reverse:${r.reverse}% perf:${JSON.stringify(r.perf)}`)
  for (const [n, s] of Object.entries(r.states))
    console.log(`  ${n.padEnd(10)} capsOn:${s.capsOn} hl[plinth,blades,canopy]:${s.partsHl} dim:${s.partsDim} inView:${s.frameworkInView} clearCopy:${s.clearOfCopy} clearLegend:${s.clearOfLegend} clearClose:${s.clearOfClose} closeClearCaps:${s.closeClearOfCaps} copyFits:${s.copyFits} noWrap:${s.noWrap} type:${s.titlePx}/${s.capTextPx}px canvases:${s.canvases} fw:${JSON.stringify(s.framework)}`)
  r.hovers.forEach((x, i) => console.log(`  hover${i + 1}: data-hover:${x.hoverAttr} hoveredPart(DOM order plinth,blades,canopy):${x.hoveredPart} capsOn(scroll, unchanged):${x.capsOn}`))
  console.log(`  after hover: data-hover:${r.afterHover.hoverAttr} capsOn:${r.afterHover.capsOn} (before ${r.before.capsOn})`)
  if (r.errors.length) console.log('  ERRORS', r.errors.slice(0, 4))
}

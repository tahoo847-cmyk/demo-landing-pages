// Section 06 (Industries We Serve) validation + regression for Sections 01–05.
// Usage: node scripts/validate-industries.mjs [url] [outDir]   SIZES=… optional, QUICK=1 skips regression
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
import path from 'node:path'

const URL = process.argv[2] || 'http://127.0.0.1:5175/'
const OUT = process.argv[3] || 'screenshots/industries'
const SIZES = (process.env.SIZES || '1920x1080,1728x892,1440x900,1366x768').split(',').map((s) => s.split('x').map(Number))
const QUICK = !!process.env.QUICK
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
    const R = (b) => ({ l: b.left, t: b.top, r: b.right, b: b.bottom })
    const sec = document.getElementById('industries')
    const stage = sec.querySelector('.in-stage')
    const inter = (a, b) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t
    const slices = [...sec.querySelectorAll('.in-slice')].map(r)
    const vis = slices.reduce((a, b) => ({ l: Math.min(a.l, b.left), t: Math.min(a.t, b.top), r: Math.max(a.r, b.right), b: Math.max(a.b, b.bottom) }), { l: 1e9, t: 1e9, r: -1e9, b: -1e9 })
    const copy = R(r(sec.querySelector('.in-copy')))
    const close = sec.querySelector('.in-close')
    const closeShown = sec.querySelector('.in-close-in').getBoundingClientRect().top < close.getBoundingClientRect().bottom - 2
    // which photograph is on top & fully revealed in each slice
    const shownImg = [...sec.querySelectorAll('.in-slice')].map((s) => {
      const ls = [...s.querySelectorAll('.in-layer')]
      const full = ls.filter((l) => /^inset\(0(%|px)?( 0(%|px)?){0,3}\)$/.test(l.style.clipPath))
      full.sort((a, b) => (+b.style.zIndex || 0) - (+a.style.zIndex || 0))
      return full.length ? +full[0].dataset.i : -1
    })
    const inds = [...sec.querySelectorAll('.in-ind')]
    const textOn = inds.map((e) => +(+getComputedStyle(e).opacity).toFixed(2))
    const tabs = [...sec.querySelectorAll('.in-tab')]
    const imgs = [...sec.querySelectorAll('.in-layer img')]
    return {
      state: stage.dataset.state,
      shownImg,
      textOn,
      activeText: textOn.indexOf(1),
      selectedTab: tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true'),
      fills: tabs.map((t) => +(+t.style.getPropertyValue('--fill') || 0).toFixed(2)),
      visual: { l: Math.round(vis.l), t: Math.round(vis.t), r: Math.round(vis.r), b: Math.round(vis.b) },
      visualInView: vis.l >= 0 && vis.r <= innerWidth && vis.t >= 0 && vis.b <= innerHeight,
      clearOfCopy: !inter(vis, copy),
      closeClearOfVisual: !closeShown || !inter(vis, R(r(close))),
      closeClearOfCopy: !inter(R(r(close)), copy),
      copyFits: copy.b <= innerHeight - 4,
      noWrap: [...sec.querySelectorAll('.in-hl, .in-close-in, .in-ind-hl')].every((l) => l.getBoundingClientRect().height < parseFloat(getComputedStyle(l).fontSize) * 1.5),
      tabLabelLines: Math.max(...tabs.map((t) => { const l = t.querySelector('.in-tab-label'); return Math.round(l.getBoundingClientRect().height / parseFloat(getComputedStyle(l).lineHeight)) })),
      imgsLoaded: imgs.length && imgs.every((i) => i.complete && i.naturalWidth > 0),
      titlePx: Math.round(parseFloat(getComputedStyle(sec.querySelector('.in-title')).fontSize)),
      textPx: Math.round(parseFloat(getComputedStyle(sec.querySelector('.in-ind-text')).fontSize)),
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
      inTop: t('industries').offsetTop,
      inSeq: t('industries').offsetHeight - innerHeight,
    }
  })

  // ---- regression 01–05
  const reg = {}
  if (!QUICK) {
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
    await go(geo.ieTop + geo.ieSeq * 0.84, 3200)
    await shot('r04-s3')
    reg.s04 = await diff(path.join(OUT, `${tag}-r04-s3.png`), path.join('screenshots/baseline-s04', `${tag}-04-s3.png`))
    await page.mouse.move(w - 4, 4)
    for (const [n, p, f] of [['risk', 0.43, '03-risk'], ['closing', 0.98, '05-closing']]) {
      await go(geo.gvTop + geo.gvSeq * p, 3000)
      await shot(`r05-${n}`)
      reg[`s05_${n}`] = await diff(path.join(OUT, `${tag}-r05-${n}.png`), path.join('screenshots/baseline-s05', `${tag}-${f}.png`))
    }
  }

  // ---- Section 06 story (pointer parked away: no pointer parallax)
  await page.mouse.move(w - 4, h - 4)
  await go(geo.inTop - h * 0.4)
  await shot('01-intro')
  const states = {}
  for (const [n, p, k] of [['insurance', 0.1, '02'], ['reinsurance', 0.31, '03'], ['broking', 0.52, '04'], ['regulated', 0.73, '05'], ['closing', 0.98, '06']]) {
    await go(geo.inTop + geo.inSeq * p, 3200)
    await shot(`${k}-${n}`)
    states[n] = await probe(page)
  }

  // ---- fast jump: closing → insurance in one step must not leave the wrong industry active
  await go(geo.inTop + geo.inSeq * 0.98, 600)
  await go(geo.inTop + geo.inSeq * 0.1, 3200)
  const fastJump = await probe(page)

  // ---- reverse: from regulated back to reinsurance must match the forward frame
  await go(geo.inTop + geo.inSeq * 0.73, 2600)
  await go(geo.inTop + geo.inSeq * 0.31, 3400)
  await shot('07-reverse-reinsurance')
  const reverse = await diff(path.join(OUT, `${tag}-07-reverse-reinsurance.png`), path.join(OUT, `${tag}-03-reinsurance.png`))

  // ---- selector clicks (from the insurance state)
  await go(geo.inTop + geo.inSeq * 0.1, 2600)
  const clicks = []
  for (const i of [2, 3, 0, 1]) {
    const b = await page.evaluate((k) => { const e = document.querySelectorAll('.in-tab')[k].getBoundingClientRect(); return { x: e.left + e.width / 2, y: e.top + e.height / 2 } }, i)
    await page.mouse.click(b.x, b.y)
    await sleep(2600)
    const pr = await probe(page)
    const sp = await page.evaluate(({ inTop, inSeq }) => +((scrollY - inTop) / inSeq).toFixed(3), geo)
    await shot(`1${i}-select-${i + 1}`)
    clicks.push({ target: i, ...pr, seqProgress: sp })
    await page.mouse.move(w - 4, h - 4)
  }
  // ---- pointer depth: panel tilt responds to the cursor
  await page.mouse.move(w * 0.9, h * 0.2, { steps: 6 })
  await sleep(1200)
  await shot('20-pointer')
  const pointer = await page.evaluate(() => getComputedStyle(document.querySelector('.in-stage')).getPropertyValue('--mx'))
  await page.mouse.move(w - 4, h - 4)

  const perf = await page.evaluate(async ({ inTop, inSeq }) => {
    scrollTo(0, inTop)
    await new Promise((r) => setTimeout(r, 500))
    const t = []
    let last = performance.now()
    for (let i = 0; i < 300; i++) {
      await new Promise((r) => requestAnimationFrame(r))
      const n = performance.now()
      t.push(n - last)
      last = n
      scrollTo(0, inTop + (inSeq * i) / 300)
    }
    t.sort((a, b) => a - b)
    return { avg: +(t.reduce((a, b) => a + b, 0) / t.length).toFixed(1), p95: +t[Math.floor(t.length * 0.95)].toFixed(1) }
  }, geo)

  report.push({ size: tag, reg, states, fastJump, reverse, clicks, pointer, perf, errors })
  await page.close()
}
await browser.close()
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1))
for (const r of report) {
  console.log(`\n=== ${r.size} errors:${r.errors.length} regression%:${JSON.stringify(r.reg)} reverse:${r.reverse}% perf:${JSON.stringify(r.perf)} pointer--mx:${r.pointer}`)
  for (const [n, s] of Object.entries(r.states))
    console.log(`  ${n.padEnd(12)} state:${s.state} img:${s.shownImg} text:${s.activeText} tab:${s.selectedTab} fills:${s.fills} inView:${s.visualInView} clearCopy:${s.clearOfCopy} closeClearVis:${s.closeClearOfVisual} closeClearCopy:${s.closeClearOfCopy} copyFits:${s.copyFits} noWrap:${s.noWrap} tabLines:${s.tabLabelLines} imgs:${s.imgsLoaded} type:${s.titlePx}/${s.textPx}px canvases:${s.canvases} vis:${JSON.stringify(s.visual)}`)
  console.log(`  fastJump→insurance state:${r.fastJump.state} img:${r.fastJump.shownImg} text:${r.fastJump.activeText} tab:${r.fastJump.selectedTab}`)
  r.clicks.forEach((c) => console.log(`  click ${c.target}: state:${c.state} img:${c.shownImg} text:${c.activeText} tab:${c.selectedTab} seqP:${c.seqProgress}`))
  if (r.errors.length) console.log('  ERRORS', r.errors.slice(0, 5))
}

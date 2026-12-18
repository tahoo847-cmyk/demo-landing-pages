// Section 07 (Experience & Leadership) validation + regression for Sections 01–06.
// Usage: node scripts/validate-leadership.mjs [url] [outDir]   SIZES=… optional, QUICK=1 skips regression
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
import path from 'node:path'

const URL = process.argv[2] || 'http://127.0.0.1:5175/'
const OUT = process.argv[3] || 'screenshots/leadership'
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
    const sec = document.getElementById('leadership')
    const R = (e) => { const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom } }
    const inter = (a, b) => a.l < b.r - 1 && a.r > b.l + 1 && a.t < b.b - 1 && a.b > b.t + 1
    const q = (s) => sec.querySelector(s)
    const shown = (inner, outer) => inner.getBoundingClientRect().top < outer.getBoundingClientRect().bottom - 2
    const copy = R(q('.ld-copy')), plate = R(q('.ld-plate')), xp = R(q('.ld-xp')), close = R(q('.ld-close')), region = R(q('.ld-region'))
    const closeOn = shown(q('.ld-close-in'), q('.ld-close-line .ld-mask'))
    const cta = q('.ld-cta')
    const rows = [...sec.querySelectorAll('.ld-pr')]
    return {
      on: rows.map((r) => +(+getComputedStyle(r).getPropertyValue('--on') || 0).toFixed(2)),
      rowsOpacity: rows.map((r) => +(+getComputedStyle(r).opacity).toFixed(2)),
      xpShown: shown(q('.ld-xp-num-in'), q('.ld-xp-num')) && +getComputedStyle(q('.ld-xp-text')).opacity > 0.95,
      closeShown: closeOn,
      ctaOpacity: +(+getComputedStyle(cta).opacity).toFixed(2),
      ctaInert: cta.hasAttribute('inert'),
      ctaHref: cta.href,
      ctaTarget: cta.target + '/' + cta.rel,
      name: q('.ld-name').textContent.replace(/\s+/g, ' ').trim(),
      title: q('.ld-role-title').textContent.trim(),
      xpKicker: q('.ld-xp-kicker').textContent.trim(),
      plateInView: plate.l >= 0 && plate.r <= innerWidth && plate.t >= 0 && plate.b <= innerHeight,
      plateClearCopy: !inter(plate, copy),
      xpClearPlate: !inter(xp, plate),
      xpClearCopy: !inter(xp, copy),
      closeClear: !closeOn || (!inter(close, plate) && !inter(close, xp) && !inter(close, copy) && !inter(close, region)),
      regionClearCopy: !inter(region, copy),
      copyFits: copy.b <= innerHeight - 4,
      closeFits: close.b <= innerHeight - 4 && close.l >= 0,
      noWrap: [...sec.querySelectorAll('.ld-hl, .ld-close-in, .ld-name-in, .ld-xp-label-in')].every((l) => l.getBoundingClientRect().height < parseFloat(getComputedStyle(l).fontSize) * 1.5),
      typePx: [q('.ld-title'), q('.ld-pr-text'), q('.ld-xp-text')].map((e) => Math.round(parseFloat(getComputedStyle(e).fontSize))).join('/'),
      canvases: document.querySelectorAll('canvas').length,
      copyBottom: Math.round(copy.b),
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
      ldTop: t('leadership').offsetTop,
      ldSeq: t('leadership').offsetHeight - innerHeight,
      docH: document.documentElement.scrollHeight,
    }
  })

  // ---- regression 01–06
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
    await go(geo.gvTop + geo.gvSeq * 0.98, 3000)
    await shot('r05-closing')
    reg.s05 = await diff(path.join(OUT, `${tag}-r05-closing.png`), path.join('screenshots/baseline-s05', `${tag}-05-closing.png`))
    await page.mouse.move(w - 4, h - 4)
    for (const [n, p, f] of [['insurance', 0.1, '02-insurance'], ['closing', 0.98, '06-closing']]) {
      await go(geo.inTop + geo.inSeq * p, 3200)
      await shot(`r06-${n}`)
      reg[`s06_${n}`] = await diff(path.join(OUT, `${tag}-r06-${n}.png`), path.join('screenshots/baseline-s06', `${tag}-${f}.png`))
    }
  }

  // ---- Section 07 story (pointer parked away: no pointer depth)
  await page.mouse.move(w - 4, h - 4)
  await go(geo.ldTop - h * 0.4)
  await shot('01-intro-entering')
  await go(geo.ldTop + 2)
  await shot('01-intro')
  const states = { intro: await probe(page) }
  for (const [n, p, k] of [['experience', 0.2, '02'], ['clarity', 0.37, '03'], ['discipline', 0.55, '04'], ['outcomes', 0.72, '05'], ['closing', 0.985, '06']]) {
    await go(geo.ldTop + geo.ldSeq * p, 3200)
    await shot(`${k}-${n}`)
    states[n] = await probe(page)
  }
  // ---- reverse: closing → discipline must match the forward frame
  await go(geo.ldTop + geo.ldSeq * 0.55, 3400)
  await shot('07-reverse-discipline')
  const reverse = await diff(path.join(OUT, `${tag}-07-reverse-discipline.png`), path.join(OUT, `${tag}-04-discipline.png`))
  // ---- clean exit: scroll to the very end of the page (the stage releases; nothing sticky above it)
  await go(geo.docH, 2000)
  const exit = await page.evaluate(() => {
    const st = document.querySelector('.ld-stage').getBoundingClientRect()
    const prev = document.querySelector('.in-stage').getBoundingClientRect()
    return { stageBottom: Math.round(st.bottom), vh: innerHeight, prevStageOffscreen: prev.bottom <= 0, atEnd: Math.round(scrollY + innerHeight) >= document.documentElement.scrollHeight - 1 }
  })
  // ---- CTA hover (closing)
  await go(geo.ldTop + geo.ldSeq * 0.985, 2400)
  const cb = await page.evaluate(() => { const b = document.querySelector('.ld-cta').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 } })
  await page.mouse.move(cb.x, cb.y, { steps: 5 })
  await sleep(700)
  await shot('08-cta-hover')
  await page.mouse.move(w - 4, h - 4)

  const perf = await page.evaluate(async ({ ldTop, ldSeq }) => {
    scrollTo(0, ldTop)
    await new Promise((r) => setTimeout(r, 500))
    const t = []
    let last = performance.now()
    for (let i = 0; i < 300; i++) {
      await new Promise((r) => requestAnimationFrame(r))
      const n = performance.now()
      t.push(n - last)
      last = n
      scrollTo(0, ldTop + (ldSeq * i) / 300)
    }
    t.sort((a, b) => a - b)
    return { avg: +(t.reduce((a, b) => a + b, 0) / t.length).toFixed(1), p95: +t[Math.floor(t.length * 0.95)].toFixed(1) }
  }, geo)

  report.push({ size: tag, reg, states, reverse, exit, perf, errors })
  await page.close()
}
await browser.close()
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1))
for (const r of report) {
  console.log(`\n=== ${r.size} errors:${r.errors.length} regression%:${JSON.stringify(r.reg)} reverse:${r.reverse}% perf:${JSON.stringify(r.perf)} exit:${JSON.stringify(r.exit)}`)
  for (const [n, s] of Object.entries(r.states))
    console.log(`  ${n.padEnd(11)} on:${s.on} rowsOp:${s.rowsOpacity} xp:${s.xpShown} close:${s.closeShown} cta:${s.ctaOpacity}/inert:${s.ctaInert} plateIn:${s.plateInView} plate|copy:${s.plateClearCopy} xp|plate:${s.xpClearPlate} xp|copy:${s.xpClearCopy} closeClear:${s.closeClear} region|copy:${s.regionClearCopy} copyFits:${s.copyFits}(${s.copyBottom}) closeFits:${s.closeFits} noWrap:${s.noWrap} type:${s.typePx} canvases:${s.canvases}`)
  const c = r.states.closing
  console.log(`  content: "${c.name}" | "${c.title}" | kicker "${c.xpKicker}" | CTA ${c.ctaHref} ${c.ctaTarget}`)
  if (r.errors.length) console.log('  ERRORS', r.errors.slice(0, 5))
}

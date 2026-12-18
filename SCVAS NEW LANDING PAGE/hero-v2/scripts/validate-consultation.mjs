// Section 08 (Executive Consultation) validation + regression for Sections 01–07.
// Usage: node scripts/validate-consultation.mjs [url] [outDir]   SIZES=… optional, QUICK=1 skips regression
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
import path from 'node:path'

const URL = process.argv[2] || 'http://127.0.0.1:5175/?fullres'
const OUT = process.argv[3] || 'screenshots/consultation'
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
    const sec = document.getElementById('consultation')
    const q = (s) => sec.querySelector(s)
    const R = (e) => { const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom } }
    const inter = (a, b) => a.l < b.r - 1 && a.r > b.l + 1 && a.t < b.b - 1 && a.b > b.t + 1
    const copy = R(q('.cx-copy')), credit = R(q('.cx-credit'))
    const btns = [...sec.querySelectorAll('.cx-btn')]
    const rm = window.__room || {}
    return {
      ready: q('.cx-stage').classList.contains('is-ready'),
      canvas: !!q('canvas'),
      t: +(rm.t ?? -1).toFixed(3),
      light: +(rm.light ?? -1).toFixed(3),
      settle: +(rm.settle ?? -1).toFixed(3),
      headlineShown: q('.cx-hl').getBoundingClientRect().top < q('.cx-mask').getBoundingClientRect().bottom - 2,
      ledeOpacity: +(+getComputedStyle(q('.cx-lede')).opacity).toFixed(2),
      btnOpacity: btns.map((b) => +(+getComputedStyle(b).opacity).toFixed(2)),
      actionsInert: q('.cx-actions').hasAttribute('inert'),
      primary: btns[0].href + ' ' + btns[0].target,
      secondary: btns[1].getAttribute('href'),
      btnSize: btns.map((b) => { const r = b.getBoundingClientRect(); return `${Math.round(r.width)}x${Math.round(r.height)}` }).join(','),
      copyFits: copy.b <= innerHeight - 4 && copy.t >= 0,
      copyClearCredit: !inter(copy, credit),
      noWrap: [...sec.querySelectorAll('.cx-hl')].every((l) => l.getBoundingClientRect().height < parseFloat(getComputedStyle(l).fontSize) * 1.5),
      btnsOneRow: btns[0].getBoundingClientRect().top === btns[1].getBoundingClientRect().top,
      titlePx: Math.round(parseFloat(getComputedStyle(q('.cx-title')).fontSize)),
      canvases: document.querySelectorAll('canvas').length,
    }
  })

// mean luminance + contrast proxy of the region behind the copy (readability check)
const textBackdrop = (page) =>
  page.evaluate(async () => {
    const c = document.querySelector('#consultation canvas')
    if (!c) return null
    const r = document.querySelector('.cx-copy').getBoundingClientRect()
    return { copyRect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] }
  })

const report = []
for (const [w, h] of SIZES) {
  const tag = `${w}x${h}`
  const page = await browser.newPage()
  const errors = []
  page.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && !/GPU stall|ReadPixels|WebGL-.*Performance/i.test(m.text()) && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(e.message))
  await page.setViewport({ width: w, height: h })
  await page.goto(URL, { waitUntil: 'networkidle0', timeout: 120000 })
  await sleep(5000)
  const shot = (n) => page.screenshot({ path: path.join(OUT, `${tag}-${n}.png`) })
  const go = async (y, ms = 2800) => (await page.evaluate((v) => scrollTo(0, v), Math.round(y)), await sleep(ms))
  const geo = await page.evaluate(() => {
    const t = (id) => document.getElementById(id)
    return {
      plTop: t('capabilities').offsetTop,
      plSeq: t('capabilities').offsetHeight - innerHeight,
      exList: t('expertise').querySelector('.ex-topline').getBoundingClientRect().top + scrollY,
      exTop: t('expertise').getBoundingClientRect().top + scrollY,
      ieTop: t('intelligence').offsetTop,
      ieSeq: t('intelligence').offsetHeight - innerHeight,
      gvTop: t('governance').offsetTop,
      gvSeq: t('governance').offsetHeight - innerHeight,
      inTop: t('industries').offsetTop,
      inSeq: t('industries').offsetHeight - innerHeight,
      ldTop: t('leadership').offsetTop,
      ldSeq: t('leadership').offsetHeight - innerHeight,
      cxTop: t('consultation').offsetTop,
      cxSeq: t('consultation').offsetHeight - innerHeight,
      docH: document.documentElement.scrollHeight,
    }
  })

  // ---- regression 01–07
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
    await go(geo.gvTop + geo.gvSeq * 0.43, 3000) // via "risk" (S05's closing pose depends on the arrival path)
    await go(geo.gvTop + geo.gvSeq * 0.98, 3000)
    await shot('r05-closing')
    reg.s05 = await diff(path.join(OUT, `${tag}-r05-closing.png`), path.join('screenshots/baseline-s05', `${tag}-05-closing.png`))
    await page.mouse.move(w - 4, h - 4)
    for (const [n, p, f] of [['insurance', 0.1, '02-insurance'], ['closing', 0.98, '06-closing']]) {
      await go(geo.inTop + geo.inSeq * p, 3200)
      await shot(`r06-${n}`)
      reg[`s06_${n}`] = await diff(path.join(OUT, `${tag}-r06-${n}.png`), path.join('screenshots/baseline-s06', `${tag}-${f}.png`))
    }
    for (const [n, p, f] of [['discipline', 0.55, '04-discipline'], ['closing', 0.985, '06-closing']]) {
      await go(geo.ldTop + geo.ldSeq * p, 3200)
      await shot(`r07-${n}`)
      reg[`s07_${n}`] = await diff(path.join(OUT, `${tag}-r07-${n}.png`), path.join('screenshots/baseline-s07', `${tag}-${f}.png`))
    }
  }

  // ---- Section 08 story (pointer parked at the bottom-right corner: no parallax)
  await page.mouse.move(w - 2, h - 2)
  await go(geo.cxTop - h * 0.3, 1500)
  const t0 = Date.now()
  await page.waitForFunction(() => document.querySelector('.cx-stage.is-ready'), { timeout: 180000 }).catch(() => {})
  const loadMs = Date.now() - t0
  await sleep(1500)
  await shot('01-transition')
  const states = { transition: await probe(page) }
  for (const [n, p, k] of [['entering', 0.18, '02'], ['conversation', 0.47, '03'], ['cta', 0.68, '04'], ['final', 0.99, '05']]) {
    await go(geo.cxTop + geo.cxSeq * p, 3600)
    await shot(`${k}-${n}`)
    states[n] = await probe(page)
  }
  // ---- reverse: final → conversation must match the forward frame (pointer idle)
  await go(geo.cxTop + geo.cxSeq * 0.47, 4200)
  await shot('06-reverse-conversation')
  const reverse = await diff(path.join(OUT, `${tag}-06-reverse-conversation.png`), path.join(OUT, `${tag}-03-conversation.png`))
  // ---- jump straight from the hero to the final frame (path independence)
  await go(0, 1500)
  await go(geo.cxTop + geo.cxSeq * 0.99, 4200)
  await shot('07-jump-final')
  const jump = await diff(path.join(OUT, `${tag}-07-jump-final.png`), path.join(OUT, `${tag}-05-final.png`))
  // ---- pointer parallax: bounded offset, returns to rest
  await page.mouse.move(w * 0.95, h * 0.1, { steps: 10 })
  await sleep(2200)
  await shot('08-pointer')
  const pointerDiff = await diff(path.join(OUT, `${tag}-08-pointer.png`), path.join(OUT, `${tag}-05-final.png`))
  await page.mouse.move(w - 2, h - 2, { steps: 10 })
  await sleep(2600)
  // ---- CTA hover + secondary CTA scrolls to Our Expertise
  const pb = await page.evaluate(() => { const b = document.querySelector('.cx-btn-primary').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 } })
  await page.mouse.move(pb.x, pb.y, { steps: 5 })
  await sleep(600)
  await shot('09-cta-hover')
  const hoverBg = await page.evaluate(() => getComputedStyle(document.querySelector('.cx-btn-primary')).backgroundColor)
  const sb = await page.evaluate(() => { const b = document.querySelector('.cx-btn-ghost').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 } })
  await page.mouse.click(sb.x, sb.y)
  await sleep(6000)
  const anchor = await page.evaluate(() => ({ y: Math.round(scrollY), hash: location.hash, exTop: Math.round(document.getElementById('expertise').getBoundingClientRect().top) }))
  // ---- end of page: section releases, nothing trapped
  await go(geo.docH, 2500)
  const exit = await page.evaluate(() => ({ atEnd: Math.round(scrollY + innerHeight) >= document.documentElement.scrollHeight - 1, stageBottom: Math.round(document.querySelector('.cx-stage').getBoundingClientRect().bottom), vh: innerHeight, footer: !!document.querySelector('footer') }))

  const perf = await page.evaluate(async ({ cxTop, cxSeq }) => {
    scrollTo(0, cxTop - innerHeight)
    await new Promise((r) => setTimeout(r, 800))
    const t = []
    let last = performance.now()
    for (let i = 0; i < 300; i++) {
      await new Promise((r) => requestAnimationFrame(r))
      const n = performance.now()
      t.push(n - last)
      last = n
      scrollTo(0, cxTop - innerHeight + ((cxSeq + innerHeight) * i) / 300)
    }
    t.sort((a, b) => a - b)
    return { avg: +(t.reduce((a, b) => a + b, 0) / t.length).toFixed(1), p95: +t[Math.floor(t.length * 0.95)].toFixed(1) }
  }, geo)
  const gl = await page.evaluate(() => {
    const c = document.querySelector('#consultation canvas')
    const g = c && (c.getContext('webgl2') || c.getContext('webgl'))
    return g ? { w: c.width, h: c.height } : null
  })

  report.push({ size: tag, reg, loadMs, states, reverse, jump, pointerDiff, hoverBg, anchor, exTop: Math.round(geo.exTop), exit, perf, gl, errors })
  await page.close()
}
await browser.close()
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1))
for (const r of report) {
  console.log(`\n=== ${r.size} errors:${r.errors.length} load:${r.loadMs}ms regression%:${JSON.stringify(r.reg)} reverse:${r.reverse}% jump:${r.jump}% pointer:${r.pointerDiff}% perf:${JSON.stringify(r.perf)} canvasPx:${JSON.stringify(r.gl)}`)
  for (const [n, s] of Object.entries(r.states))
    console.log(`  ${n.padEnd(12)} ready:${s.ready} t:${s.t} light:${s.light} settle:${s.settle} hl:${s.headlineShown} lede:${s.ledeOpacity} btn:${s.btnOpacity} inert:${s.actionsInert} fits:${s.copyFits} clearCredit:${s.copyClearCredit} noWrap:${s.noWrap} oneRow:${s.btnsOneRow} btn:${s.btnSize} title:${s.titlePx}px canvases:${s.canvases}`)
  const f = r.states.final
  console.log(`  CTA primary: ${f.primary} | secondary: ${f.secondary} | hover bg ${r.hoverBg} | anchor → ${JSON.stringify(r.anchor)} (expertise top ${r.exTop}) | exit ${JSON.stringify(r.exit)}`)
  if (r.errors.length) console.log('  ERRORS', r.errors.slice(0, 6))
}

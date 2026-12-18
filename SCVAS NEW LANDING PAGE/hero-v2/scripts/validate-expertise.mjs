// Section 03 (Our Expertise) validation + regression for Sections 01 and 02.
// Usage: node scripts/validate-expertise.mjs [url] [outDir]   SIZES=… optional
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
import path from 'node:path'

const URL = process.argv[2] || 'http://127.0.0.1:5175/'
const OUT = process.argv[3] || 'screenshots/expertise'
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
    const sec = document.getElementById('expertise')
    const rows = [...sec.querySelectorAll('.ex-row')]
    const act = rows.findIndex((x) => x.classList.contains('is-active'))
    const media = r(sec.querySelector('.ex-media'))
    const out = {
      active: act,
      ctaTop: Math.round(r(sec.querySelector('.ex-cta')).top + scrollY),
      mediaOpacity: +(+getComputedStyle(sec.querySelector('.ex-media')).opacity).toFixed(2),
      titlesFit: rows.every((x) => { const t = x.querySelector('.ex-title-mask'); return t.scrollWidth <= t.clientWidth + 1 }),
      titleOneLine: rows.every((x) => { const t = x.querySelector('.ex-title-in'); return t.getBoundingClientRect().height < parseFloat(getComputedStyle(t).fontSize) * 1.5 }),
      titlePx: Math.round(parseFloat(getComputedStyle(rows[0].querySelector('.ex-name')).fontSize)),
      headPx: Math.round(parseFloat(getComputedStyle(sec.querySelector('.ex-title')).fontSize)),
      headLinesOk: [...sec.querySelectorAll('.ex-hl')].every((h) => h.getBoundingClientRect().height < parseFloat(getComputedStyle(h.parentElement.parentElement).fontSize) * 1.5),
      rowsRevealed: rows.map((x) => { const t = x.querySelector('.ex-title-in'); const m = new DOMMatrix(getComputedStyle(t).transform); return Math.abs(m.m42) < 1 }),
    }
    if (act >= 0) {
      const p = rows[act].querySelector('.ex-desc p')
      const pr = r(p)
      out.descPx = Math.round(parseFloat(getComputedStyle(p).fontSize))
      out.descOpacity = +(+getComputedStyle(p).opacity).toFixed(2)
      out.descInView = pr.top >= 0 && pr.bottom <= innerHeight
      // media must not cover the description text
      const words = document.createRange()
      words.selectNodeContents(p)
      const tr = words.getBoundingClientRect()
      out.mediaClearOfText = media.left >= tr.right - 2 || media.bottom <= tr.top || media.top >= tr.bottom
      out.mediaLeft = Math.round(media.left)
      out.textRight = Math.round(tr.right)
    }
    return out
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
    const pl = document.getElementById('capabilities')
    const ex = document.getElementById('expertise')
    const line = ex.querySelector('.ex-topline')
    return {
      heroEnd: hero.offsetHeight - innerHeight,
      plTop: pl.offsetTop,
      plSeq: pl.offsetHeight - innerHeight,
      exTop: ex.offsetTop,
      listTop: line.getBoundingClientRect().top + scrollY,
      max: document.documentElement.scrollHeight - innerHeight,
    }
  })

  // ---- regression: Section 01 + 02
  const reg = {}
  await shot('r01-hero-rest')
  reg.heroRest = await diff(path.join(OUT, `${tag}-r01-hero-rest.png`), path.join('screenshots/baseline-hero', `${tag}-2-rest.png`))
  await go(geo.heroEnd)
  await shot('r02-hero-end')
  reg.heroEnd = await diff(path.join(OUT, `${tag}-r02-hero-end.png`), path.join('screenshots/baseline-hero', `${tag}-4-scroll-end.png`))
  for (const [n, p, f] of [['s1', 0.16, '04-s1'], ['s2', 0.5, '05-s2'], ['s3', 0.8, '06-s3'], ['exit', 0.99, '07-exit']]) {
    await go(geo.plTop + geo.plSeq * p, 3000)
    await shot(`r-pl-${n}`)
    reg[`pl_${n}`] = await diff(path.join(OUT, `${tag}-r-pl-${n}.png`), path.join('screenshots/baseline-s02', `${tag}-${f}.png`))
  }

  // ---- Section 03: entrance, resting, hovers
  await go(geo.exTop - h * 0.35)
  await shot('01-entering')
  await go(geo.listTop - h * 0.42)
  await shot('02-intro')
  await go(geo.listTop - h * 0.12)
  await page.mouse.move(8, h - 8)
  await sleep(800)
  await shot('03-rest')
  const rest = await probe(page)
  const hovers = []
  const rowsBox = await page.evaluate(() => [...document.querySelectorAll('.ex-row-head')].map((e) => { const b = e.getBoundingClientRect(); return { x: b.left + b.width * 0.3, y: b.top + b.height / 2 } }))
  for (let i = 0; i < 5; i++) {
    const b = await page.evaluate((k) => { const e = document.querySelectorAll('.ex-row-head')[k].getBoundingClientRect(); return { x: e.left + e.width * 0.3, y: e.top + e.height / 2 } }, i)
    await page.mouse.move(b.x, b.y, { steps: 12 })
    await sleep(1300)
    await shot(`1${i}-hover-${i + 1}`)
    hovers.push(await probe(page))
  }
  // cursor follow: move within row 3 and check the media frame moves with it
  const m0 = await page.evaluate(() => document.querySelector('.ex-media').getBoundingClientRect().top)
  const r3 = rowsBox[2]
  await page.mouse.move(r3.x + 200, r3.y + 6, { steps: 6 })
  await sleep(900)
  const m1 = await page.evaluate(() => document.querySelector('.ex-media').getBoundingClientRect().top)
  await page.mouse.move(8, h - 8, { steps: 6 })
  await sleep(1200)
  const after = await probe(page)
  await shot('20-after-leave')

  // ---- end of page: every row must be fully revealed
  await go(geo.max, 2600)
  await shot('30-page-end')
  const end = await probe(page)
  // ---- reverse back into Section 02's closing frame
  await go(geo.plTop + geo.plSeq * 0.99, 3200)
  await shot('31-reverse-pl-exit')
  const reverse = await diff(path.join(OUT, `${tag}-31-reverse-pl-exit.png`), path.join('screenshots/baseline-s02', `${tag}-07-exit.png`))

  report.push({ size: tag, reg, rest, hovers, follow: Math.round(m1 - m0), after, end, reverse, errors })
  await page.close()
}
await browser.close()
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1))
for (const r of report) {
  console.log(`\n=== ${r.size} errors:${r.errors.length} regression(%px changed):${JSON.stringify(r.reg)} reverseToS02:${r.reverse}%`)
  console.log(`  rest: active:${r.rest.active} media:${r.rest.mediaOpacity} head:${r.rest.headPx}px linesOk:${r.rest.headLinesOk} title:${r.rest.titlePx}px oneLine:${r.rest.titleOneLine} fit:${r.rest.titlesFit}`)
  r.hovers.forEach((x, i) =>
    console.log(`  hover${i + 1}: active:${x.active} desc:${x.descPx}px op:${x.descOpacity} inView:${x.descInView} mediaClear:${x.mediaClearOfText}(${x.mediaLeft}>=${x.textRight}) media:${x.mediaOpacity} ctaTop:${x.ctaTop}`),
  )
  console.log(`  follow:${r.follow}px  afterLeave: active:${r.after.active} media:${r.after.mediaOpacity} ctaTop:${r.after.ctaTop} (rest ${r.rest.ctaTop})  pageEnd rowsRevealed:${r.end.rowsRevealed}`)
  if (r.errors.length) console.log('  ERRORS', r.errors.slice(0, 4))
}

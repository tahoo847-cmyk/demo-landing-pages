// Pillar-label typography check. Usage: node scripts/validate-labels.mjs [url] [outDir]
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
import path from 'node:path'

const URL = process.argv[2] || 'http://127.0.0.1:5173/'
const OUT = process.argv[3] || 'screenshots/labels'
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const SIZES = [
  [1920, 1080],
  [1440, 900],
  [1366, 768],
]
const STOPS = [0.68, 0.8, 1.0] // scroll progress: mid-reveal, revealing, final
fs.mkdirSync(OUT, { recursive: true })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--hide-scrollbars'],
})
const report = []
for (const [w, h] of SIZES) {
  const page = await browser.newPage()
  const errors = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(e.message))
  await page.setViewport({ width: w, height: h })
  await page.goto(URL, { waitUntil: 'networkidle0' })
  await sleep(5500)
  const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
  for (const p of STOPS) {
    await page.evaluate((y) => window.scrollTo(0, y), Math.round(max * p))
    await sleep(2600)
    const tag = `${w}x${h}-p${Math.round(p * 100)}`
    await page.screenshot({ path: path.join(OUT, `${tag}.png`) })
    const data = await page.evaluate(() => {
      const labels = [...document.querySelectorAll('.bar-label')]
      const rects = labels.map((l) => l.getBoundingClientRect())
      return labels.map((l, i) => {
        const anchor = l.parentElement.getBoundingClientRect() // projected bar edge
        const r = rects[i]
        const t = l.querySelector('.bl-title-inner')
        const n = l.querySelector('.bl-num')
        const cs = getComputedStyle(t)
        const tr = t.getBoundingClientRect()
        const overlapsNext = rects[i + 1] ? r.bottom > rects[i + 1].top && r.right > rects[i + 1].left : false
        return {
          text: l.textContent.replace(/\s+/g, ' ').trim(),
          family: cs.fontFamily.split(',')[0],
          titlePx: parseFloat(cs.fontSize),
          titleWeight: cs.fontWeight,
          titleSpacingEm: +(parseFloat(cs.letterSpacing) / parseFloat(cs.fontSize)).toFixed(3),
          numPx: parseFloat(getComputedStyle(n).fontSize),
          titleOpacity: +(+cs.opacity).toFixed(2),
          vOffsetPx: +((r.top + r.height / 2) - anchor.top).toFixed(1), // label centre vs bar-face centre
          gapToBarPx: +(anchor.left - r.right).toFixed(1),
          titleClipped: t.scrollWidth > t.clientWidth + 1,
          inViewport: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight,
          overlapsNext,
          titleTop: Math.round(tr.top),
        }
      })
    })
    report.push({ size: `${w}x${h}`, progress: p, labels: data })
  }
  report.push({ size: `${w}x${h}`, fontReady: await page.evaluate(() => document.fonts.check('600 18px "Manrope Variable"')), errors })
  await page.close()
}
await browser.close()
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2))
for (const r of report) {
  if (!r.labels) {
    console.log(r.size, 'manrope loaded:', r.fontReady, 'errors:', r.errors.length)
    continue
  }
  console.log(`${r.size} @${r.progress}`)
  for (const l of r.labels)
    console.log(
      `  ${l.text.padEnd(22)} ${l.family} ${l.titlePx}px/${l.titleWeight} ls${l.titleSpacingEm} num${l.numPx}px op${l.titleOpacity} dy${l.vOffsetPx} gap${l.gapToBarPx} view:${l.inViewport} clip:${l.titleClipped} overlap:${l.overlapsNext}`,
    )
}

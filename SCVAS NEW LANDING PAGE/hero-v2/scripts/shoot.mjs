// Screenshot + layout probe for the hero.
// Usage: node scripts/shoot.mjs [url] [outDir]   (SIZES=1672x941,1920x1080 …)
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
import path from 'node:path'

const URL = process.argv[2] || 'http://127.0.0.1:5175/'
const OUT = process.argv[3] || 'screenshots'
const SIZES = (process.env.SIZES || '1920x1080,1728x892,1440x900,1366x768').split(',').map((s) => s.split('x').map(Number))
fs.mkdirSync(OUT, { recursive: true })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--hide-scrollbars'],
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
  await sleep(1200)
  await page.screenshot({ path: path.join(OUT, `${tag}-1-intro.png`) })
  await sleep(3800)
  await page.screenshot({ path: path.join(OUT, `${tag}-2-rest.png`) })
  const probe = await page.evaluate(() => {
    const r = (s) => {
      const b = document.querySelector(s)?.getBoundingClientRect()
      return b && { x: Math.round(b.left), y: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height) }
    }
    const lines = [...document.querySelectorAll('.hl-mask')].map((e) => e.getBoundingClientRect())
    const fs = parseFloat(getComputedStyle(document.querySelector('.headline')).fontSize)
    return {
      font: document.fonts.check('400 96px "Manrope Variable"'),
      logo: r('.nav-logo'),
      links: r('.nav-links'),
      navCta: r('.nav-cta'),
      eyebrow: r('.eyebrow'),
      line1: r('.hl-mask:nth-child(1) .hl-line'),
      line2: r('.hl-mask:nth-child(2) .hl-line'),
      lede: r('.lede'),
      cta: r('.cta'),
      headlineFontPx: Math.round(fs),
      linesSingle: lines.every((l) => l.height < fs * 1.5),
      linesOverlap: lines[0].bottom > lines[1].top + fs * 0.25,
    }
  })
  const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
  await page.evaluate((y) => scrollTo(0, y), Math.round(max * 0.5))
  await sleep(2200)
  await page.screenshot({ path: path.join(OUT, `${tag}-3-scroll-mid.png`) })
  await page.evaluate((y) => scrollTo(0, y), max)
  await sleep(2400)
  await page.screenshot({ path: path.join(OUT, `${tag}-4-scroll-end.png`) })
  await page.evaluate(() => scrollTo(0, 0))
  await sleep(2200)
  probe.restoredCopy = await page.evaluate(() => +getComputedStyle(document.querySelector('.copy')).opacity)
  report.push({ size: tag, ...probe, errors })
  await page.close()
}
await browser.close()
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2))
console.log(JSON.stringify(report, null, 1))

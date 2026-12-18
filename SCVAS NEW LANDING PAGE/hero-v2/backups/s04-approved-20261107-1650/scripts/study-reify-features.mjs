// Reference study only: Reify's "Essential Features" section — layout,
// type metrics, scroll entrance and hover. Output: assets-src/reify-study/features-*
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'

const OUT = 'assets-src/reify-study'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--hide-scrollbars'] })
const p = await browser.newPage()
await p.setViewport({ width: 1440, height: 900 })
await p.goto('https://reify.framer.ai/', { waitUntil: 'networkidle2' })
await sleep(1500)
const top = await p.evaluate(() => {
  const h = [...document.querySelectorAll('h1,h2,h3,p')].find((e) => e.textContent.trim() === 'Essential Features')
  return h ? h.getBoundingClientRect().top + scrollY : null
})
const metrics = []
for (const off of [-700, -400, -150, 150, 500, 900]) {
  await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), top + off)
  await sleep(1300)
  await p.screenshot({ path: `${OUT}/features-${off}.png` })
}
// type metrics of the section
await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), top - 150)
await sleep(1200)
metrics.push(
  await p.evaluate(() =>
    ['Essential Features', 'Discover the Key Features that Make Reify Stand Out', 'Automated Portfolio Management', 'Effortlessly manage your investments with automated portfolio management tools.'].map((t) => {
      const e = [...document.querySelectorAll('h1,h2,h3,h4,p,span')].find((x) => x.childElementCount === 0 && x.textContent.trim() === t)
      if (!e) return { t, missing: true }
      const cs = getComputedStyle(e)
      const r = e.getBoundingClientRect()
      return { t: t.slice(0, 30), fs: cs.fontSize, fw: cs.fontWeight, lh: cs.lineHeight, ls: cs.letterSpacing, ff: cs.fontFamily.split(',')[0], color: cs.color, x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width) }
    }),
  ),
)
// hover the first feature tile
const tile = await p.evaluateHandle(() => [...document.querySelectorAll('h3,h4,p')].find((x) => x.textContent.trim() === 'Automated Portfolio Management'))
const b = await tile.asElement()?.boundingBox()
if (b) {
  await p.mouse.move(b.x + 20, b.y + 10, { steps: 8 })
  await sleep(900)
  await p.screenshot({ path: `${OUT}/features-hover.png` })
}
fs.writeFileSync(`${OUT}/features-metrics.json`, JSON.stringify({ top, metrics }, null, 1))
await browser.close()
console.log(JSON.stringify(metrics, null, 1))

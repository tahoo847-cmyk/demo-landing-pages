// Reference study only: Reify's "AI Budgeting Tools" section â€” composition,
// 3D placement, type metrics and scroll entrance. Output: assets-src/reify-study/sec-*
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
  const h = [...document.querySelectorAll('h1,h2,h3,p')].find((e) => e.textContent.trim() === 'Advanced Security')
  return h ? h.getBoundingClientRect().top + scrollY : null
})
for (const off of [-800, -500, -250, 0, 250, 550, 900, 1300]) {
  await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), top + off)
  await sleep(1300)
  await p.screenshot({ path: `${OUT}/sec-${off}.png` })
}
await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), top - 250)
await sleep(1200)
const metrics = await p.evaluate(() =>
  ['Advanced Security', 'Our suite of AI-powered budgeting tools provides real-time insights.', 'Expense Tracking', 'Track expenses effortlessly. Gain insights into your spending habits with real-time tracking.'].map((t) => {
    const e = [...document.querySelectorAll('h1,h2,h3,h4,p,span')].find((x) => x.childElementCount === 0 && x.textContent.trim() === t)
    if (!e) return { t, missing: true }
    const cs = getComputedStyle(e)
    const r = e.getBoundingClientRect()
    return { t: t.slice(0, 32), fs: cs.fontSize, fw: cs.fontWeight, lh: cs.lineHeight, ls: cs.letterSpacing, ff: cs.fontFamily.split(',')[0], color: cs.color, x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width) }
  }),
)
fs.writeFileSync(`${OUT}/sec-metrics.json`, JSON.stringify({ top, metrics }, null, 1))
await browser.close()
console.log(JSON.stringify(metrics, null, 1))


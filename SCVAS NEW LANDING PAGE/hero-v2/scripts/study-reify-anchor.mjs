// Reference study only: Reify's "Portfolio Diversification" section — composition,
// image treatment and scroll behaviour. Output: assets-src/reify-study/port-*
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'

const OUT = 'assets-src/reify-study'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--hide-scrollbars'] })
const p = await browser.newPage()
await p.setViewport({ width: 1440, height: 900 })
await p.goto('https://reify.framer.ai/', { waitUntil: 'networkidle2' })
await sleep(1500)
const info = await p.evaluate((ANCHOR) => {
  const h = [...document.querySelectorAll('h1,h2,h3,h4,p,span')].find((e) => e.childElementCount === 0 && e.textContent.trim() === ANCHOR)
  const heads = [...document.querySelectorAll('h1,h2,h3')].map((e) => ({ t: e.textContent.trim().slice(0, 60), y: Math.round(e.getBoundingClientRect().top + scrollY) }))
  return { top: h ? h.getBoundingClientRect().top + scrollY : null, text: h && h.textContent.trim(), heads, total: document.documentElement.scrollHeight }
}, process.env.ANCHOR)
console.log(JSON.stringify(info, null, 1))
if (info.top != null) {
  for (const off of [-900, -500, -200, 200, 600, 1000, 1400, 1800, 2200, 2700]) {
    await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), info.top + off)
    await sleep(1300)
    await p.screenshot({ path: `${OUT}/${process.env.PREFIX}-${off}.png` })
  }
}
fs.writeFileSync(`${OUT}/${process.env.PREFIX}-info.json`, JSON.stringify(info, null, 1))
await browser.close()

// Asset research: render thumbnails of candidate Unsplash photos into contact sheets.
// Usage: node scripts/contact-sheet.mjs <candidates.json>  ({ group: ["slugId|photo-xxx", ...] })
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'

const OUT = 'assets-src/photo-search'
fs.mkdirSync(OUT, { recursive: true })
const data = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
const p = await browser.newPage()
await p.setViewport({ width: 1500, height: 900 })
for (const [g, items] of Object.entries(data)) {
  const cells = items
    .map((s, i) => {
      const [id, ph] = s.split('|')
      return `<figure><img src="https://images.unsplash.com/${ph}?w=360&q=60"><figcaption>${i}. ${id}</figcaption></figure>`
    })
    .join('')
  await p.setContent(`<style>body{margin:8px;background:#111;color:#ddd;font:13px sans-serif;display:grid;grid-template-columns:repeat(5,1fr);gap:8px}figure{margin:0}img{width:100%;height:170px;object-fit:cover;display:block}</style>${cells}`, { waitUntil: 'domcontentloaded' })
  await p.evaluate(() => Promise.race([Promise.all([...document.images].map((i) => i.complete || new Promise((r) => (i.onload = i.onerror = r)))), new Promise((r) => setTimeout(r, 25000))]))
  await p.screenshot({ path: `${OUT}/sheet-${g}.png`, fullPage: true })
}
await browser.close()
console.log('ok')

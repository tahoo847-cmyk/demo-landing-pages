// Asset research: search Unsplash (free-licence filter only) and capture result grids.
// Usage: node scripts/find-photos.mjs "query one" "query two" ...   Output: assets-src/photo-search/
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'

const OUT = 'assets-src/photo-search'
fs.mkdirSync(OUT, { recursive: true })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--hide-scrollbars'] })
const p = await browser.newPage()
await p.setViewport({ width: 1600, height: 1400 })
const all = {}
for (const q of process.argv.slice(2)) {
  const slug = q.trim().replace(/\s+/g, '-')
  await p.goto(`https://unsplash.com/s/photos/${encodeURIComponent(slug)}?license=free&orientation=landscape`, { waitUntil: 'networkidle2', timeout: 60000 })
  await sleep(2500)
  const items = await p.evaluate(() =>
    [...document.querySelectorAll('a[href*="/photos/"]')]
      .map((a) => {
        const img = a.querySelector('img[src*="images.unsplash.com"]')
        return img && { href: a.href, alt: img.alt, src: img.src.split('?')[0] }
      })
      .filter(Boolean)
      .filter((v, i, arr) => arr.findIndex((x) => x.href === v.href) === i)
      .slice(0, 24),
  )
  all[q] = items
  await p.screenshot({ path: `${OUT}/${slug}.png` })
}
fs.writeFileSync(`${OUT}/results.json`, JSON.stringify(all, null, 1))
for (const [q, items] of Object.entries(all)) {
  console.log(`\n# ${q} (${items.length})`)
  items.forEach((x, i) => console.log(`${i}. ${x.href.replace('https://unsplash.com/photos/', '')} | ${x.alt.slice(0, 90)}`))
}
await browser.close()

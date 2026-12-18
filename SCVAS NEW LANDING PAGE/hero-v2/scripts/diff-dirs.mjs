// Pixel-diff matching PNGs in two folders: node scripts/diff-dirs.mjs <a> <b> [filter]
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
import path from 'node:path'

const [A, B, filter = ''] = process.argv.slice(2)
const files = fs.readdirSync(A).filter((f) => f.endsWith('.png') && f.includes(filter) && fs.existsSync(path.join(B, f)))
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
const p = await browser.newPage()
for (const f of files) {
  const pct = await p.evaluate(
    async (x, y) => {
      const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = s })
      const [a, b] = await Promise.all([load(x), load(y)])
      const px = (img) => { const c = new OffscreenCanvas(img.width, img.height).getContext('2d'); c.drawImage(img, 0, 0); return c.getImageData(0, 0, img.width, img.height).data }
      const da = px(a), db = px(b)
      let n = 0
      for (let k = 0; k < da.length; k += 4) if ((Math.abs(da[k] - db[k]) + Math.abs(da[k + 1] - db[k + 1]) + Math.abs(da[k + 2] - db[k + 2])) / 3 > 24) n++
      return +((n / (da.length / 4)) * 100).toFixed(2)
    },
    'data:image/png;base64,' + fs.readFileSync(path.join(A, f)).toString('base64'),
    'data:image/png;base64,' + fs.readFileSync(path.join(B, f)).toString('base64'),
  )
  console.log(`${f}: ${pct}%`)
}
await browser.close()

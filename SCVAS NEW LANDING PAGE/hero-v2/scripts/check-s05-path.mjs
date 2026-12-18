// Diagnostic: does Section 05's closing frame depend on how it is reached?
// Compares (a) jump S04 → S05 closing and (b) S05 risk → closing against the S05 baseline.
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const [w, h] = (process.env.SIZE || '1366x768').split('x').map(Number)
const tag = `${w}x${h}`
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--hide-scrollbars'] })
async function diff(a, b) {
  const p = await browser.newPage()
  const r = await p.evaluate(async (A, B) => {
    const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = s })
    const [x, y] = await Promise.all([load(A), load(B)])
    const px = (img) => { const c = new OffscreenCanvas(img.width, img.height).getContext('2d'); c.drawImage(img, 0, 0); return c.getImageData(0, 0, img.width, img.height).data }
    const da = px(x), db = px(y)
    let n = 0
    for (let k = 0; k < da.length; k += 4) if ((Math.abs(da[k] - db[k]) + Math.abs(da[k + 1] - db[k + 1]) + Math.abs(da[k + 2] - db[k + 2])) / 3 > 24) n++
    return +((n / (da.length / 4)) * 100).toFixed(2)
  }, 'data:image/png;base64,' + fs.readFileSync(a).toString('base64'), 'data:image/png;base64,' + fs.readFileSync(b).toString('base64'))
  await p.close()
  return r
}
const out = {}
for (const mode of ['jump-from-s04', 'via-risk']) {
  const p = await browser.newPage()
  await p.setViewport({ width: w, height: h })
  await p.goto(process.argv[2] || 'http://127.0.0.1:5175/', { waitUntil: 'networkidle0' })
  await sleep(5000)
  await p.mouse.move(w - 4, 4)
  const g = await p.evaluate(() => ({ ie: document.getElementById('intelligence'), gv: document.getElementById('governance') }) && ({ ieTop: document.getElementById('intelligence').offsetTop, ieSeq: document.getElementById('intelligence').offsetHeight - innerHeight, gvTop: document.getElementById('governance').offsetTop, gvSeq: document.getElementById('governance').offsetHeight - innerHeight }))
  if (mode === 'jump-from-s04') { await p.evaluate((y) => scrollTo(0, y), g.ieTop + g.ieSeq * 0.84); await sleep(3200) }
  else { await p.evaluate((y) => scrollTo(0, y), g.gvTop + g.gvSeq * 0.43); await sleep(3000) }
  await p.evaluate((y) => scrollTo(0, y), g.gvTop + g.gvSeq * 0.98)
  await sleep(3000)
  const f = `screenshots/leadership/${tag}-diag-s05-${mode}.png`
  await p.screenshot({ path: f })
  out[mode] = await diff(f, `screenshots/baseline-s05/${tag}-05-closing.png`)
  await p.close()
}
console.log(tag, JSON.stringify(out))
await browser.close()

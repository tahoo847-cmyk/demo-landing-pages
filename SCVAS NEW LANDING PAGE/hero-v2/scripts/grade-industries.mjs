// Section 06 image pipeline: resize + SCAS navy grade + WebP encode (Chrome canvas).
// Source: assets-src/unsplash-industries/*.jpg (Unsplash License). Output: public/industries/*.webp
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
import path from 'node:path'

const SRC = 'assets-src/unsplash-industries'
const OUT = 'public/industries'
fs.mkdirSync(OUT, { recursive: true })
// name: [source id, grade strength, warm-highlight keep]
const JOBS = {
  insurance: ['7xKmidpErYE', 0.78, 0.0],
  reinsurance: ['7jya7iDFGtY', 0.62, 0.25],
  broking: ['io5clS15h9Q', 0.58, 0.45],
  regulated: ['QZFmcIYwpmE', 0.8, 0.0],
}
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
const p = await browser.newPage()
for (const [name, [id, k, warm]] of Object.entries(JOBS)) {
  const data = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(SRC, `${id}.jpg`)).toString('base64')
  const webp = await p.evaluate(
    async (src, k, warm) => {
      const img = await new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = src })
      const W = 1600
      const H = Math.round((img.height / img.width) * W)
      const c = new OffscreenCanvas(W, H)
      const g = c.getContext('2d')
      g.imageSmoothingQuality = 'high'
      g.drawImage(img, 0, 0, W, H)
      const d = g.getImageData(0, 0, W, H)
      const a = d.data
      // duotone ramp: deep navy -> brand blue -> ice
      const ramp = (t) => {
        const s = [[4, 12, 28], [10, 35, 66], [0, 70, 150], [120, 190, 235], [236, 246, 255]]
        const x = Math.min(0.9999, Math.max(0, t)) * (s.length - 1)
        const i = Math.floor(x), f = x - i
        return s[i].map((v, j) => v + (s[i + 1][j] - v) * f)
      }
      for (let i = 0; i < a.length; i += 4) {
        const r = a[i], gg = a[i + 1], b = a[i + 2]
        const l = (0.2126 * r + 0.7152 * gg + 0.0722 * b) / 255
        const t = Math.pow(l, 1.08)
        const [dr, dg, db] = ramp(t)
        // keep a little of the original warmth in bright warm pixels (lit interiors)
        const warmth = Math.max(0, (r - b) / 255) * l * warm
        const kk = k * (1 - warmth)
        a[i] = r * (1 - kk) + dr * kk
        a[i + 1] = gg * (1 - kk) + dg * kk
        a[i + 2] = b * (1 - kk) + db * kk
      }
      g.putImageData(d, 0, 0)
      const blob = await c.convertToBlob({ type: 'image/webp', quality: 0.8 })
      const buf = new Uint8Array(await blob.arrayBuffer())
      let s = ''
      for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000))
      return { b64: btoa(s), W, H }
    },
    data,
    k,
    warm,
  )
  fs.writeFileSync(path.join(OUT, `${name}.webp`), Buffer.from(webp.b64, 'base64'))
  console.log(name, `${webp.W}x${webp.H}`, Math.round(Buffer.from(webp.b64, 'base64').length / 1024) + ' KB')
}
await browser.close()

// Dev-only: render room-lab.html for a list of material highlights and compose a labelled contact sheet.
// node scripts/lab/lab-shots.mjs <glbUrl> <out.png> "<cam>" "<look>" mat1 mat2 ...   (mat "none" = plain render)
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
const [src, out, cam, look, ...mats] = process.argv.slice(2)
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] })
const p = await browser.newPage()
await p.setViewport({ width: 800, height: 450 })
const cells = []
for (const m of mats) {
  const q = new URLSearchParams({ src, cam, look })
  if (m !== 'none') q.set('hl', m)
  await p.goto(`http://127.0.0.1:5175/scripts/lab/room-lab.html?${q}`, { waitUntil: 'load' })
  await p.waitForFunction(() => window.__ready, { timeout: 180000 })
  const b64 = await p.screenshot({ encoding: 'base64', type: 'jpeg', quality: 70 })
  cells.push(`<figure><img src="data:image/jpeg;base64,${b64}"><figcaption>${m}</figcaption></figure>`)
}
const g = await browser.newPage()
await g.setViewport({ width: 1600, height: 900 })
await g.setContent(`<style>body{margin:6px;background:#111;color:#eee;font:14px sans-serif;display:grid;grid-template-columns:repeat(${mats.length > 4 ? 4 : mats.length},1fr);gap:6px}figure{margin:0}img{width:100%;display:block}</style>${cells.join('')}`)
await g.screenshot({ path: out, fullPage: true })
await browser.close()
console.log('ok', out)

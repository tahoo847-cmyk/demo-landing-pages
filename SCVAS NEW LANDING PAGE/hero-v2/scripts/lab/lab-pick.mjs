// Dev-only: which material is at given pixels of room-lab.html (800x450 viewport).
// node scripts/lab/lab-pick.mjs <glbUrl> "<cam>" "<look>" "x,y;x,y;..."
import puppeteer from 'puppeteer-core'
const [src, cam, look, pick] = process.argv.slice(2)
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] })
const p = await browser.newPage()
await p.setViewport({ width: 800, height: 450 })
await p.goto(`http://127.0.0.1:5175/scripts/lab/room-lab.html?${new URLSearchParams({ src, cam, look, pick })}`)
await p.waitForFunction(() => window.__ready, { timeout: 180000 })
console.log((await p.evaluate(() => window.__pick)).join('\n'))
await browser.close()

// Pre-render the Section 08 final frame (scene only) as the loading / no-WebGL poster.
// Output: public/consultation/room-poster.webp
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
fs.mkdirSync('public/consultation', { recursive: true })
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--hide-scrollbars'] })
const p = await browser.newPage()
await p.setViewport({ width: 1600, height: 900 })
await p.goto(process.argv[2] || 'http://127.0.0.1:5175/', { waitUntil: 'networkidle0', timeout: 120000 })
await sleep(3000)
await p.mouse.move(1598, 898)
await p.evaluate(() => { const s = document.getElementById('consultation'); scrollTo(0, s.offsetTop + (s.offsetHeight - innerHeight) * 0.99) })
await p.waitForFunction(() => document.querySelector('.cx-stage.is-ready'), { timeout: 180000 })
await sleep(4500)
await p.addStyleTag({ content: '.cx-copy,.cx-credit,.cx-shade,.cx-veil{visibility:hidden!important}' })
await sleep(600)
await p.screenshot({ path: 'public/consultation/room-poster.webp', type: 'webp', quality: 72 })
await browser.close()
console.log('poster', fs.statSync('public/consultation/room-poster.webp').size, 'bytes')

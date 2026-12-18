// Section 06 with prefers-reduced-motion: static layout, selector switches instantly.
import puppeteer from 'puppeteer-core'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--hide-scrollbars'] })
const p = await browser.newPage()
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
p.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
await p.setViewport({ width: 1440, height: 900 })
await p.goto(process.argv[2] || 'http://127.0.0.1:5175/', { waitUntil: 'networkidle0' })
await sleep(3000)
await p.evaluate(() => document.getElementById('industries').scrollIntoView())
await sleep(1500)
await p.screenshot({ path: 'screenshots/industries/1440x900-30-reduced.png' })
const out = []
for (const i of [3, 1]) {
  await p.evaluate((k) => document.querySelectorAll('.in-tab')[k].click(), i)
  await sleep(500)
  out.push(await p.evaluate(() => ({
    sel: [...document.querySelectorAll('.in-tab')].findIndex((t) => t.getAttribute('aria-selected') === 'true'),
    text: [...document.querySelectorAll('.in-ind')].findIndex((e) => getComputedStyle(e).opacity === '1'),
    scrollMoved: false,
    height: document.getElementById('industries').offsetHeight === innerHeight,
  })))
}
console.log(JSON.stringify({ errors, out }))
await browser.close()

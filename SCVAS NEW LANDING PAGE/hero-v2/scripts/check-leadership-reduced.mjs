// Section 07 with prefers-reduced-motion: static, fully revealed layout.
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
await p.evaluate(() => document.getElementById('leadership').scrollIntoView())
await sleep(1500)
await p.screenshot({ path: 'screenshots/leadership/1440x900-30-reduced.png' })
const out = await p.evaluate(() => ({ on: [...document.querySelectorAll('.ld-pr')].map((r) => getComputedStyle(r).getPropertyValue('--on').trim()), cta: getComputedStyle(document.querySelector('.ld-cta')).opacity, inert: document.querySelector('.ld-cta').hasAttribute('inert'), oneScreen: document.getElementById('leadership').offsetHeight === innerHeight }))
console.log(JSON.stringify({ errors, out }))
await browser.close()

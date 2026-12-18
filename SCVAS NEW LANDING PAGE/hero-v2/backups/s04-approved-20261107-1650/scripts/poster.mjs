// Renders the WebGL-fallback poster (scene only, no UI) to public/hero-poster.webp
import puppeteer from 'puppeteer-core'

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--hide-scrollbars'],
})
const p = await browser.newPage()
await p.setViewport({ width: 1920, height: 1080 })
await p.goto('http://127.0.0.1:5175/?still', { waitUntil: 'networkidle0' })
await new Promise((r) => setTimeout(r, 5500))
await p.addStyleTag({ content: '.nav,.copy{visibility:hidden!important}' })
await new Promise((r) => setTimeout(r, 300))
await p.screenshot({ path: 'public/hero-poster.webp', type: 'webp', quality: 78 })
await browser.close()
console.log('public/hero-poster.webp written')

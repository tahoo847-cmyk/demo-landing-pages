// Dev helper: render framing variants (query overrides) at the reference size.
// Usage: node scripts/framing.mjs "ry=1.2&cp=-9,1.3,22&cl=-5.5,4.6,0" "ry=2&..."
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'

const variants = process.argv.slice(2)
fs.mkdirSync('screenshots/framing', { recursive: true })
const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--hide-scrollbars'],
})
for (const [i, v] of variants.entries()) {
  const p = await browser.newPage()
  await p.setViewport({ width: 1672, height: 941 })
  await p.goto(`http://127.0.0.1:5175/?still&${v}`, { waitUntil: 'networkidle0' })
  await new Promise((r) => setTimeout(r, 5200))
  await p.screenshot({ path: `screenshots/framing/v${i}.png` })
  console.log(`v${i}: ${v}`)
  await p.close()
}
await browser.close()

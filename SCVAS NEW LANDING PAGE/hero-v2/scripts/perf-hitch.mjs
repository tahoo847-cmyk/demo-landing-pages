// Dev diagnostic: locate long frames while scrolling from Section 07 into Section 08 (real GPU).
import puppeteer from 'puppeteer-core'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--hide-scrollbars', '--disable-frame-rate-limit'],
})
const p = await browser.newPage()
await p.setViewport({ width: 1920, height: 1080 })
await p.goto(process.argv[2] || 'http://127.0.0.1:5175/', { waitUntil: 'networkidle0', timeout: 120000 })
await sleep(3000)
const mode = process.env.MODE || 'cold' // cold: never visited S08 before; warm: visited once
if (mode === 'warm') {
  await p.evaluate(() => { const s = document.getElementById('consultation'); scrollTo(0, s.offsetTop) })
  await p.waitForFunction(() => document.querySelector('.cx-stage.is-ready'), { timeout: 180000 })
  await sleep(1500)
}
await p.evaluate(() => { const s = document.getElementById('leadership'); scrollTo(0, s.offsetTop + s.offsetHeight * 0.5) })
if (mode === 'cold') await p.waitForFunction(() => document.querySelector('.cx-stage.is-ready'), { timeout: 180000 })
await sleep(2500)
const log = await p.evaluate(async () => {
  const s = document.getElementById('consultation')
  const from = scrollY
  const to = s.offsetTop + innerHeight * 0.6
  const out = []
  let last = performance.now()
  for (let i = 0; i < 200; i++) {
    await new Promise((r) => requestAnimationFrame(r))
    const n = performance.now()
    const dt = n - last
    last = n
    if (dt > 60) out.push({ i, dt: Math.round(dt), y: Math.round(scrollY - s.offsetTop), ready: !!document.querySelector('.cx-stage.is-ready'), vis: window.__room.visible })
    scrollTo(0, from + ((to - from) * i) / 200)
  }
  return out
})
console.log(mode, JSON.stringify(log))
await browser.close()

// Frame-time measurement on the machine's real GPU (ANGLE/D3D11), whole-page context.
// Scrolls through each 3D-bearing section and Section 08 at 1920x1080.
import puppeteer from 'puppeteer-core'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const [w, h] = (process.env.SIZE || '1920x1080').split('x').map(Number)
const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--hide-scrollbars', '--disable-frame-rate-limit'],
})
const p = await browser.newPage()
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
p.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
await p.setViewport({ width: w, height: h })
await p.goto(process.argv[2] || 'http://127.0.0.1:5175/', { waitUntil: 'networkidle0', timeout: 120000 })
await sleep(4000)
const renderer = await p.evaluate(() => {
  const c = document.createElement('canvas').getContext('webgl')
  const e = c && c.getExtension('WEBGL_debug_renderer_info')
  return e ? c.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'unknown'
})
// make sure the room is loaded before measuring
await p.evaluate(() => { const s = document.getElementById('consultation'); scrollTo(0, s.offsetTop) })
await p.waitForFunction(() => document.querySelector('.cx-stage.is-ready'), { timeout: 180000 })
const sections = ['top', 'capabilities', 'intelligence', 'industries', 'leadership', 'consultation']
const res = {}
for (const id of sections) {
  res[id] = await p.evaluate(async (id) => {
    const el = id === 'top' ? document.body : document.getElementById(id)
    const top = id === 'top' ? 0 : el.offsetTop - innerHeight * 0.5
    const len = id === 'top' ? innerHeight * 1.2 : el.offsetHeight
    scrollTo(0, top)
    await new Promise((r) => setTimeout(r, 900))
    const t = []
    let last = performance.now()
    for (let i = 0; i < 240; i++) {
      await new Promise((r) => requestAnimationFrame(r))
      const n = performance.now()
      t.push(n - last)
      last = n
      scrollTo(0, top + (len * i) / 240)
    }
    t.sort((a, b) => a - b)
    return { avg: +(t.reduce((a, b) => a + b, 0) / t.length).toFixed(1), p95: +t[Math.floor(t.length * 0.95)].toFixed(1), max: +t[t.length - 1].toFixed(1) }
  }, id)
}
// idle on the final frame with pointer motion (ambient + parallax)
await p.evaluate(() => { const s = document.getElementById('consultation'); scrollTo(0, s.offsetTop + s.offsetHeight - innerHeight) })
await sleep(1500)
const idle = await p.evaluate(async () => {
  const t = []
  let last = performance.now()
  for (let i = 0; i < 180; i++) {
    await new Promise((r) => requestAnimationFrame(r))
    const n = performance.now()
    t.push(n - last)
    last = n
    document.querySelector('.cx-stage').dispatchEvent(new PointerEvent('pointermove', { clientX: innerWidth * (0.5 + 0.4 * Math.sin(i / 20)), clientY: innerHeight * 0.5, bubbles: true }))
  }
  t.sort((a, b) => a - b)
  return { avg: +(t.reduce((a, b) => a + b, 0) / t.length).toFixed(1), p95: +t[Math.floor(t.length * 0.95)].toFixed(1) }
})
const calibration = await p.evaluate(() => window.__room && window.__room.calibration)
const mem = await p.evaluate(() => (performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) + ' MB JS heap' : 'n/a'))
console.log(JSON.stringify({ size: `${w}x${h}`, renderer, scroll: res, finalFrameWithPointer: idle, calibration, mem, errors }, null, 1))
await browser.close()

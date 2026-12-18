// Dev diagnostic: isolate Section 08 frame cost on the real GPU by toggling suspects.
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
await p.evaluate(() => { const s = document.getElementById('consultation'); scrollTo(0, s.offsetTop + s.offsetHeight - innerHeight) })
await p.waitForFunction(() => document.querySelector('.cx-stage.is-ready'), { timeout: 180000 })
await sleep(2000)
const measure = (label, setup) =>
  p.evaluate(async (setup) => {
    // eslint-disable-next-line no-new-func
    new Function(setup)()
    await new Promise((r) => setTimeout(r, 600))
    const t = []
    let last = performance.now()
    for (let i = 0; i < 150; i++) {
      await new Promise((r) => requestAnimationFrame(r))
      const n = performance.now()
      t.push(n - last)
      last = n
      document.querySelector('.cx-stage').dispatchEvent(new PointerEvent('pointermove', { clientX: innerWidth * (0.5 + 0.4 * Math.sin(i / 15)), clientY: innerHeight * 0.5, bubbles: true }))
    }
    t.sort((a, b) => a - b)
    return { avg: +(t.reduce((a, b) => a + b, 0) / t.length).toFixed(1), p50: +t[75].toFixed(1), p95: +t[142].toFixed(1) }
  }, setup).then((r) => console.log(label.padEnd(34), JSON.stringify(r)))

await measure('baseline (pointer moving)', '')
await measure('no pointer (ambient only)', "window.__noPtr=1")
await measure('canvas hidden', "document.querySelector('.cx-canvas').style.visibility='hidden'")
await measure('canvas back, shade+veil+before hidden', "document.querySelector('.cx-canvas').style.visibility='';for(const s of ['.cx-shade','.cx-veil'])document.querySelector(s).style.display='none'")
await measure('film transform none', "document.querySelector('.cx-film').style.transform='none'")
await measure('dpr 0.6', 'window.__roomDebug.setDpr(0.6)')
await measure('dpr 1 + antialias stays', 'window.__roomDebug.setDpr(1)')
const info = await p.evaluate(() => ({ calls: window.__roomDebug.gl.info.render.calls, tris: window.__roomDebug.gl.info.render.triangles, programs: window.__roomDebug.gl.info.programs.length, geos: window.__roomDebug.gl.info.memory.geometries, tex: window.__roomDebug.gl.info.memory.textures }))
console.log('renderer info', JSON.stringify(info))
await browser.close()

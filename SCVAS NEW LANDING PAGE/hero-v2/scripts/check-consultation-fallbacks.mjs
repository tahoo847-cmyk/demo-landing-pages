// Section 08 fallbacks: (a) WebGL unavailable → poster frame; (b) prefers-reduced-motion → static final composition.
import puppeteer from 'puppeteer-core'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const URL = process.argv[2] || 'http://127.0.0.1:5175/'
const out = {}
for (const mode of ['no-webgl', 'reduced']) {
  const args = mode === 'no-webgl' ? ['--disable-3d-apis', '--disable-webgl', '--hide-scrollbars'] : ['--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--hide-scrollbars']
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args })
  const p = await browser.newPage()
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  if (mode === 'reduced') await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
  await p.setViewport({ width: 1440, height: 900 })
  await p.goto(URL, { waitUntil: 'networkidle0', timeout: 120000 })
  await sleep(3000)
  await p.evaluate(() => { const s = document.getElementById('consultation'); scrollTo(0, s.offsetTop + s.offsetHeight - innerHeight) })
  await sleep(mode === 'reduced' ? 9000 : 3000)
  await p.screenshot({ path: `screenshots/consultation/1440x900-30-${mode}.png` })
  out[mode] = await p.evaluate(() => {
    const s = document.getElementById('consultation')
    const btns = [...s.querySelectorAll('.cx-btn')]
    return {
      canvas: !!s.querySelector('canvas'),
      posterShown: getComputedStyle(s.querySelector('.cx-poster')).visibility !== 'hidden' && s.querySelector('.cx-poster').complete && s.querySelector('.cx-poster').naturalWidth > 0,
      btnOpacity: btns.map((b) => getComputedStyle(b).opacity),
      inert: s.querySelector('.cx-actions').hasAttribute('inert'),
      oneScreen: s.offsetHeight === innerHeight,
      room: window.__room && { t: window.__room.t, light: window.__room.light },
    }
  })
  out[mode].errors = errors.filter((e) => !/WebGL|webgl|THREE/.test(e) || mode !== 'no-webgl')
  await browser.close()
}
console.log(JSON.stringify(out, null, 1))

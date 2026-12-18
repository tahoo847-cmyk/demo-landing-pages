// Reference study only: captures Reify's card showcase (screenshots + the
// computed transforms of the card elements) at entrance times and scroll
// positions. Output stays in assets-src/reify-study (not shipped).
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'

const OUT = 'assets-src/reify-study'
fs.mkdirSync(OUT, { recursive: true })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--hide-scrollbars'],
})
const p = await browser.newPage()
await p.setViewport({ width: 1440, height: 900 })
await p.goto('https://reify.framer.ai/', { waitUntil: 'domcontentloaded' })

// find card containers by their tier labels and walk up to the transformed box
const probe = () =>
  p.evaluate(() => {
    const labels = ['ELITE', 'PLUS', 'CORE']
    const out = {}
    for (const L of labels) {
      const el = [...document.querySelectorAll('p,span,div,h1,h2,h3')].find((e) => e.childElementCount === 0 && e.textContent.trim() === L)
      if (!el) continue
      let n = el
      const chain = []
      for (let i = 0; i < 9 && n; i++) {
        const cs = getComputedStyle(n)
        if (cs.transform !== 'none' || cs.opacity !== '1' || cs.perspective !== 'none')
          chain.push({ depth: i, transform: cs.transform, opacity: cs.opacity, persp: cs.perspective, origin: cs.transformOrigin })
        n = n.parentElement
      }
      const r = el.closest('div')?.parentElement?.getBoundingClientRect()
      out[L] = { chain: chain.slice(0, 4), labelRect: el.getBoundingClientRect().toJSON() }
    }
    const h = [...document.querySelectorAll('h1,h2')].map((e) => ({ t: e.textContent.trim().slice(0, 40), fs: getComputedStyle(e).fontSize, fw: getComputedStyle(e).fontWeight, ff: getComputedStyle(e).fontFamily.split(',')[0], top: Math.round(e.getBoundingClientRect().top) }))
    return { scrollY, docH: document.documentElement.scrollHeight, cards: out, headings: h.slice(0, 3), bg: getComputedStyle(document.body).backgroundColor }
  })

const log = []
for (const t of [300, 900, 1600, 3000]) {
  await sleep(t - (log.at(-1)?.t || 0))
  await p.screenshot({ path: `${OUT}/intro-${t}ms.png` })
  log.push({ t, ...(await probe()) })
}
for (const y of [200, 450, 700, 950, 1200, 1500, 1900]) {
  await p.evaluate((v) => window.scrollTo({ top: v, behavior: 'instant' }), y)
  await sleep(1400)
  await p.screenshot({ path: `${OUT}/scroll-${y}.png` })
  log.push({ y, ...(await probe()) })
}
// hover the middle card at top of page
await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
await sleep(1200)
const plus = await p.evaluateHandle(() => [...document.querySelectorAll('p,span,div')].find((e) => e.childElementCount === 0 && e.textContent.trim() === 'PLUS'))
const box = await plus.asElement()?.boundingBox()
if (box) {
  await p.mouse.move(box.x + 40, box.y + 40, { steps: 10 })
  await sleep(900)
  await p.screenshot({ path: `${OUT}/hover-plus.png` })
  log.push({ hover: 'PLUS', ...(await probe()) })
}
fs.writeFileSync(`${OUT}/probe.json`, JSON.stringify(log, null, 1))
await browser.close()
console.log('captured', fs.readdirSync(OUT).length, 'files')

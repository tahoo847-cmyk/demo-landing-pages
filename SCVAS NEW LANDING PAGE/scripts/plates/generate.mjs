// Renders the Section 02 image plates to public/plates/*.webp.
// Usage: node scripts/plates/generate.mjs
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const out = path.resolve(here, '../../public/plates')
fs.mkdirSync(out, { recursive: true })

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
})
const page = await browser.newPage()
await page.setContent('<!doctype html><html><body></body></html>')
await page.addScriptTag({ path: path.join(here, 'draw.js') })

// optional: node scripts/plates/generate.mjs facade atrium
const names = process.argv.slice(2).length ? process.argv.slice(2) : ['facade', 'atrium', 'ledger', 'colonnade']
for (const name of names) {
  const url = await page.evaluate((n) => window.renderPlate(n), name)
  const buf = Buffer.from(url.split(',')[1], 'base64')
  fs.writeFileSync(path.join(out, `${name}.webp`), buf)
  console.log(`${name}.webp  ${(buf.length / 1024).toFixed(0)} KB`)
}
await browser.close()

// Renders cv.html (content from js/content.js) to cv/Raul-Alberto-CV.pdf.
// Needs the site served locally:  python -m http.server 8123   then:  node scripts/build-cv-pdf.mjs
// Playwright is resolved from the local install, or from PLAYWRIGHT_PATH (e.g. the global npm root + /playwright).
import { createRequire } from 'module'
import { fileURLToPath } from 'url'
import path from 'path'
const require = createRequire(import.meta.url)
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright')
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const url = process.env.CV_URL || 'http://localhost:8123/cv.html'
const out = path.join(root, 'cv', 'Raul-Alberto-CV.pdf')
const browser = await chromium.launch()
const page = await browser.newPage()
await page.goto(url, { waitUntil: 'networkidle' })
await page.waitForSelector('body[data-ready="1"]')
await page.evaluate(() => document.fonts.ready)
await page.emulateMedia({ media: 'print' })
await page.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true })
await browser.close()
console.log('wrote', out)

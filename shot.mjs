import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import puppeteer from 'puppeteer'

const DIST = path.resolve('dist')
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png' }
const server = http.createServer((req, res) => {
  let url = req.url.split('?')[0]
  if (url.startsWith('/chemlab-3d/')) url = url.slice('/chemlab-3d'.length)
  if (url === '/' || url === '') url = '/index.html'
  const file = path.join(DIST, url)
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404); res.end('nf'); return
  }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' })
  fs.createReadStream(file).pipe(res)
})
await new Promise((r) => server.listen(8099, r))

const browser = await puppeteer.launch({
  headless: 'new',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader', '--disable-dev-shm-usage'],
})
const errors = []
const out = '/tmp/shots'
fs.mkdirSync(out, { recursive: true })

async function visit(page, hash, name, wait = 2500) {
  await page.goto('http://localhost:8099/chemlab-3d/#' + hash, { waitUntil: 'networkidle2' })
  await new Promise((r) => setTimeout(r, wait))
  await page.screenshot({ path: `${out}/${name}.png` })
  const text = await page.evaluate(() => document.body.innerText.slice(0, 400))
  console.log(`== ${name}: ${text.replace(/\n/g, ' | ').slice(0, 200)}`)
}

const page = await browser.newPage()
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 300)) })
page.on('pageerror', (e) => errors.push('pageerror: ' + String(e).slice(0, 300)))

await page.setViewport({ width: 1440, height: 900 })
const pages = [
  ['/', 'home'], ['/lab', 'lab-intro', 3500], ['/experiments', 'experiments'],
  ['/periodic-table', 'periodic'], ['/molecules', 'molecules'], ['/chemicals', 'chemicals'],
  ['/equipment', 'equipment'], ['/safety', 'safety'], ['/notebook', 'notebook'],
  ['/assistant', 'assistant'], ['/dashboard', 'dashboard'], ['/teacher', 'teacher'], ['/progress', 'progress'],
]
for (const [hash, name, wait] of pages) await visit(page, hash, name, wait)

// lab interaction test
await page.goto('http://localhost:8099/chemlab-3d/#/lab', { waitUntil: 'networkidle2' })
await new Promise((r) => setTimeout(r, 3000))
const clicked = await page.evaluate(() => {
  const btns = [...document.querySelectorAll('button')]
  const b = btns.find((x) => x.textContent.includes('ابدأ التجربة'))
  if (b) { b.click(); return true }
  return false
})
console.log('start clicked:', clicked)
await new Promise((r) => setTimeout(r, 1500))
await page.screenshot({ path: `${out}/lab-start.png` })
// walk forward toward the bench
await page.keyboard.down('KeyW')
await new Promise((r) => setTimeout(r, 1400))
await page.keyboard.up('KeyW')
await new Promise((r) => setTimeout(r, 500))
await page.screenshot({ path: `${out}/lab-walk.png` })
const prompt = await page.evaluate(() => {
  const p = document.querySelector('.lab-prompt')
  return p ? p.innerText : 'no prompt'
})
console.log('prompt after walk:', prompt)

// mobile
const m = await browser.newPage()
m.on('pageerror', (e) => errors.push('mobile pageerror: ' + String(e).slice(0, 300)))
await m.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })
await visit(m, '/', 'm-home')
await visit(m, '/lab', 'm-lab', 3500)

console.log('ERRORS:', JSON.stringify(errors.slice(0, 12), null, 1))
await browser.close()
server.close()

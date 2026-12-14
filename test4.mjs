import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import puppeteer from 'puppeteer'
const DIST = path.resolve('dist')
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }
const server = http.createServer((req, res) => {
  let url = req.url.split('?')[0]
  if (url.startsWith('/chemlab-3d/')) url = url.slice('/chemlab-3d'.length)
  if (url === '/' || url === '') url = '/index.html'
  const file = path.join(DIST, url)
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end('nf'); return }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' })
  fs.createReadStream(file).pipe(res)
})
await new Promise((r) => server.listen(8099, r))
const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] })
const page = await browser.newPage()
const errs = []
page.on('pageerror', (e) => errs.push(String(e).slice(0, 200)))
await page.setViewport({ width: 1440, height: 900 })
await page.goto('http://localhost:8099/chemlab-3d/#/lab', { waitUntil: 'networkidle2' })
await new Promise((r) => setTimeout(r, 2500))
await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.includes('ابدأ التجربة')); if (b) b.click() })
await new Promise((r) => setTimeout(r, 800))
const views = [
  ['cabinet', [5.2, 0.6, -1.5708]],
  ['bench', [0, -1.9, 0]],
  ['hood', [4.5, -2.4, -0.62]],
  ['sink', [-5.0, 1.4, 2.2]],
  ['room', [0, 3.4, 0]],
]
for (const [name, tp] of views) {
  await page.evaluate((t) => { window.__chemlab.input.teleport = t }, tp)
  await new Promise((r) => setTimeout(r, 1400))
  await page.screenshot({ path: `/tmp/shots/v-${name}.png` })
  console.log(name, await page.evaluate(() => (document.querySelector('.lab-prompt') || {}).innerText || 'none'))
}
console.log('errors', JSON.stringify(errs))
await browser.close(); server.close()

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
const errs = []
const page = await browser.newPage()
page.on('pageerror', (e) => errs.push(String(e).slice(0, 160)))
await page.setViewport({ width: 1440, height: 900 })
await page.goto('http://localhost:8099/chemlab-3d/#/lab', { waitUntil: 'networkidle2' })
await new Promise((r) => setTimeout(r, 2500))
await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.includes('ابدأ التجربة')); if (b) b.click() })
await new Promise((r) => setTimeout(r, 800))
const views = [['bench', [0, -1.9, 0]], ['hood', [4.4, -2.6, -0.6]], ['sink', [-5.0, 1.2, 2.1]], ['cabinet', [5.2, 0.4, -1.5708]], ['room', [0, 3.6, 0]]]
for (const [name, tp] of views) {
  await page.evaluate((t) => { window.__chemlab.input.teleport = t }, tp)
  await new Promise((r) => setTimeout(r, 1500))
  await page.screenshot({ path: `/tmp/shots/f-${name}.png` })
}
await page.evaluate(async () => {
  const a = window.__chemlab.actions
  a.takeGlassware('beaker'); await new Promise(r => setTimeout(r, 60))
  a.addChemical('cuso4'); await new Promise(r => setTimeout(r, 60))
  a.addChemical('naoh'); await new Promise(r => setTimeout(r, 60))
  a.placeHeld(); await new Promise(r => setTimeout(r, 60))
})
await page.evaluate(() => { window.__chemlab.input.teleport = [0.2, -1.6, 0] })
await new Promise((r) => setTimeout(r, 1600))
await page.screenshot({ path: '/tmp/shots/f-reaction.png' })
const m = await browser.newPage()
m.on('pageerror', (e) => errs.push('m:' + String(e).slice(0, 160)))
await m.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })
await m.goto('http://localhost:8099/chemlab-3d/#/lab', { waitUntil: 'networkidle2' })
await new Promise((r) => setTimeout(r, 2500))
await m.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.includes('ابدأ التجربة')); if (b) b.click() })
await new Promise((r) => setTimeout(r, 1200))
await m.evaluate(async () => {
  const a = window.__chemlab.actions
  a.takeGlassware('beaker'); await new Promise(r => setTimeout(r, 80))
  a.addChemical('vinegar'); await new Promise(r => setTimeout(r, 80))
  a.addChemical('nahco3'); await new Promise(r => setTimeout(r, 80))
})
await new Promise((r) => setTimeout(r, 1200))
await m.screenshot({ path: '/tmp/shots/f-m-lab.png' })
console.log('errors', JSON.stringify(errs))
await browser.close(); server.close()

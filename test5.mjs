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
await page.goto('http://localhost:8099/chemlab-3d/#/experiments/filtration-sand', { waitUntil: 'networkidle2' })
await new Promise((r) => setTimeout(r, 800))
await page.screenshot({ path: '/tmp/shots/exp-detail.png' })
await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.includes('ابدأ التجربة في المعمل')); if (b) b.click() })
await new Promise((r) => setTimeout(r, 2500))
await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.includes('ابدأ التجربة')); if (b) b.click() })
await new Promise((r) => setTimeout(r, 800))
console.log('mission panel:', (await page.evaluate(() => (document.querySelector('.lab-steps') || {}).innerText || 'none')).replace(/\n/g, ' / ').slice(0, 160))
await page.evaluate(async () => {
  const a = window.__chemlab.actions
  a.takeGlassware('beaker'); await new Promise(r => setTimeout(r, 80))
  a.placeHeld(); await new Promise(r => setTimeout(r, 80))
  a.takeGlassware('beaker'); await new Promise(r => setTimeout(r, 80))
  a.addChemical('water'); await new Promise(r => setTimeout(r, 80))
  a.addChemical('sand'); await new Promise(r => setTimeout(r, 80))
  a.measureHeld('mass'); await new Promise(r => setTimeout(r, 80))
  a.filterHeld(); await new Promise(r => setTimeout(r, 120))
})
await page.evaluate(() => { window.__chemlab.input.teleport = [0, -1.9, 0] })
await new Promise((r) => setTimeout(r, 1600))
await page.screenshot({ path: '/tmp/shots/mission-done.png' })
console.log('mission after:', (await page.evaluate(() => (document.querySelector('.lab-steps') || {}).innerText || 'none')).replace(/\n/g, ' / ').slice(0, 240))
console.log('errors', JSON.stringify(errs))
await browser.close(); server.close()

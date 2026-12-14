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
await page.evaluate(() => { window.__chemlab.input.teleport = [3.1, -2.0] })
await new Promise((r) => setTimeout(r, 600))
console.log('pos:', await page.evaluate(() => window.__chemlab.input.pos))
console.log('prompt1:', await page.evaluate(() => (document.querySelector('.lab-prompt') || {}).innerText || 'none'))
await page.screenshot({ path: '/tmp/shots/lab-rack.png' })
await page.keyboard.press('KeyE')
await new Promise((r) => setTimeout(r, 500))
console.log('held after E:', await page.evaluate(() => window.__chemlab.lab.held && window.__chemlab.lab.held.kind))
await page.evaluate(() => { window.__chemlab.input.teleport = [6.0, -2.3] })
await new Promise((r) => setTimeout(r, 600))
console.log('prompt2:', await page.evaluate(() => (document.querySelector('.lab-prompt') || {}).innerText || 'none'))
await page.screenshot({ path: '/tmp/shots/lab-cabinet.png' })
await page.keyboard.press('KeyE')
await new Promise((r) => setTimeout(r, 400))
console.log('contents:', await page.evaluate(() => JSON.stringify(window.__chemlab.lab.held && window.__chemlab.lab.held.species)))
await page.evaluate(() => { window.__chemlab.input.teleport = [0, -1.9] })
await new Promise((r) => setTimeout(r, 500))
console.log('prompt3:', await page.evaluate(() => (document.querySelector('.lab-prompt') || {}).innerText || 'none'))
await page.keyboard.press('KeyQ')
await new Promise((r) => setTimeout(r, 500))
await page.screenshot({ path: '/tmp/shots/lab-placed.png' })
console.log('containers:', await page.evaluate(() => window.__chemlab.lab.containers.length))
console.log('errors:', JSON.stringify(errs))
await browser.close(); server.close()

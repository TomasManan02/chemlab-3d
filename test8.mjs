import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import puppeteer from 'puppeteer'
const DIST = path.resolve('dist')
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }
const server = http.createServer((req, res) => {
  let u = req.url.split('?')[0]
  if (u.startsWith('/chemlab-3d/')) u = u.slice(11)
  if (u === '/' || u === '') u = '/index.html'
  const f = path.join(DIST, u)
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('nf'); return }
  res.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' })
  fs.createReadStream(f).pipe(res)
})
await new Promise((r) => server.listen(8099, r))
const b = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] })
const p = await b.newPage()
const errs = []
p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)))
await p.setViewport({ width: 1440, height: 900 })
await p.goto('http://localhost:8099/chemlab-3d/#/lab', { waitUntil: 'networkidle2' })
await new Promise((r) => setTimeout(r, 3000))
await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find((e) => e.textContent.includes('ابدأ التجربة')); if (x) x.click() })
await new Promise((r) => setTimeout(r, 1500))
await p.screenshot({ path: '/tmp/shots/h-spawn.png' })
await p.evaluate(() => { window.__chemlab.input.teleport = [4.4, -1.9, -0.3] })
await new Promise((r) => setTimeout(r, 1500))
console.log('prompt@electro:', await p.evaluate(() => (document.querySelector('.lab-prompt') || {}).innerText || 'none'))
await p.keyboard.press('KeyE')
await new Promise((r) => setTimeout(r, 6000))
console.log('electro:', await p.evaluate(() => JSON.stringify(window.__chemlab.lab.electrolysis)))
await p.screenshot({ path: '/tmp/shots/h-electro.png' })
await p.evaluate(async () => {
  const a = window.__chemlab.actions
  a.takeGlassware('beaker'); await new Promise(r => setTimeout(r, 80))
  a.addChemical('water'); await new Promise(r => setTimeout(r, 80))
  a.addChemical('sand'); await new Promise(r => setTimeout(r, 80))
})
await p.evaluate(() => { window.__chemlab.input.teleport = [-4.4, -1.9, 0] })
await new Promise((r) => setTimeout(r, 1500))
console.log('prompt@funnel:', await p.evaluate(() => (document.querySelector('.lab-prompt') || {}).innerText || 'none'))
await p.keyboard.press('KeyE')
await new Promise((r) => setTimeout(r, 800))
console.log('filtered:', await p.evaluate(() => JSON.stringify(window.__chemlab.lab.readings.slice(0,1))))
await p.screenshot({ path: '/tmp/shots/h-funnel.png' })
console.log('errors', JSON.stringify(errs))
await b.close(); server.close()

import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import puppeteer from 'puppeteer'

const DIST = path.resolve('dist')
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' }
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
await new Promise((r) => setTimeout(r, 3000))
await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.includes('ابدأ التجربة')); if (b) b.click() })
await new Promise((r) => setTimeout(r, 1200))
await page.screenshot({ path: '/tmp/shots/lab-view.png' })

// walk forward to the bench and read the prompt
await page.keyboard.down('KeyW')
await new Promise((r) => setTimeout(r, 2100))
await page.keyboard.up('KeyW')
await new Promise((r) => setTimeout(r, 400))
console.log('prompt:', await page.evaluate(() => (document.querySelector('.lab-prompt') || {}).innerText || 'none'))
await page.screenshot({ path: '/tmp/shots/lab-near-bench.png' })

// drive the lab through its own actions: reaction end to end
const res = await page.evaluate(async () => {
  const a = window.__chemlab.actions
  a.takeGlassware('beaker')
  await new Promise((r) => setTimeout(r, 60))
  a.addChemical('cuso4')
  await new Promise((r) => setTimeout(r, 60))
  a.addChemical('naoh')
  await new Promise((r) => setTimeout(r, 200))
  const lab = window.__chemlab.lab
  return { events: lab.events.map((e) => e.title + ' :: ' + (e.equation || '')), held: lab.held && { vol: lab.held.volume, ph: lab.held.ph, precip: lab.held.precipitate } }
})
console.log('reaction:', JSON.stringify(res))
await page.screenshot({ path: '/tmp/shots/lab-reaction.png' })

const res2 = await page.evaluate(async () => {
  const a = window.__chemlab.actions
  a.placeHeld()
  await new Promise((r) => setTimeout(r, 100))
  a.takeGlassware('flask')
  await new Promise((r) => setTimeout(r, 60))
  a.addChemical('hcl')
  await new Promise((r) => setTimeout(r, 60))
  a.addChemical('zn')
  await new Promise((r) => setTimeout(r, 100))
  const blocked = window.__chemlab.lab.events[0].title
  a.toggleHood()
  await new Promise((r) => setTimeout(r, 100))
  a.addChemical('zn')
  await new Promise((r) => setTimeout(r, 150))
  return { blocked, after: window.__chemlab.lab.events.slice(0, 3).map((e) => e.title) }
})
console.log('hood test:', JSON.stringify(res2))
await page.screenshot({ path: '/tmp/shots/lab-hood.png' })
console.log('errors:', JSON.stringify(errs))
await browser.close(); server.close()

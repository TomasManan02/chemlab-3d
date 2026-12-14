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
const b = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] })
const base = 'http://localhost:8099/chemlab-3d/#'
const clickText = (t) => p.evaluate((txt) => { const x = [...document.querySelectorAll('button')].find((e) => e.textContent.includes(txt)); if (x) { x.click(); return true } return false }, t)
const setSel = (v) => p.evaluate((val) => { const s = document.querySelector('select'); if (!s) return false; const set = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set; set.call(s, val); s.dispatchEvent(new Event('change', { bubbles: true })); return true }, v)
const addChem = async (id) => { await setSel(id); await new Promise((r) => setTimeout(r, 200)); await clickText('أضف'); await new Promise((r) => setTimeout(r, 500)) }
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
let p = await b.newPage()
await p.setViewport({ width: 1360, height: 900 })
await p.goto(base + '/experiments/titration', { waitUntil: 'networkidle2' })
await wait(700)
await clickText('دورق مخروطي'); await wait(400)
await addChem('hcl'); await addChem('indicator'); await addChem('naoh'); await clickText('قيس pH'); await wait(500)
await p.evaluate(() => { const el = document.querySelector('.bench-steps'); if (el) el.scrollIntoView({ block: 'center' }) })
await wait(400)
console.log('counter', await p.evaluate(() => document.querySelector('.bench-steps small').textContent.trim()))
await p.screenshot({ path: '/tmp/shots/z-exp.png' })
// phone
p = await b.newPage()
await p.setViewport({ width: 390, height: 844 })
await p.goto(base + '/experiments/filtration-sand', { waitUntil: 'networkidle2' })
await wait(700)
await clickText('كأس زجاجي'); await wait(400)
await addChem('water'); await addChem('sand'); await clickText('قيس الكتلة'); await wait(400); await clickText('رشّح'); await wait(500)
await p.evaluate(() => { const el = document.querySelector('.bench-steps'); if (el) el.scrollIntoView({ block: 'center' }) })
await wait(400)
console.log('phone counter', await p.evaluate(() => document.querySelector('.bench-steps small').textContent.trim()))
await p.screenshot({ path: '/tmp/shots/z-exp-phone.png' })
// home stats
const h = await b.newPage()
await h.setViewport({ width: 1360, height: 900 })
await h.goto(base + '/', { waitUntil: 'networkidle2' })
await wait(600)
console.log('home stats', await h.evaluate(() => document.querySelector('.hero-actions').parentElement.innerText.split('\n').slice(-1)[0]))
await b.close(); server.close()

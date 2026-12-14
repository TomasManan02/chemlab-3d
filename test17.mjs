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
const p = await b.newPage()
await p.setViewport({ width: 1280, height: 950 })
const base = 'http://localhost:8099/chemlab-3d/#'
const clickText = (t) => p.evaluate((txt) => { const x = [...document.querySelectorAll('button')].find((e) => e.textContent.includes(txt)); if (x) { x.click(); return true } return false }, t)
const setSel = (v) => p.evaluate((val) => { const s = document.querySelector('select'); if (!s) return false; const set = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set; set.call(s, val); s.dispatchEvent(new Event('change', { bubbles: true })); return true }, v)
const addChem = async (id) => { await setSel(id); await new Promise((r) => setTimeout(r, 150)); await clickText('أضف'); await new Promise((r) => setTimeout(r, 400)) }
const state = () => p.evaluate(() => ({
  steps: [...document.querySelectorAll('.bench-steps li')].map((li) => li.className || 'none'),
  readouts: [...document.querySelectorAll('.bench-readouts .pill')].map((e) => e.textContent.trim()),
  events: [...document.querySelectorAll('.event')].map((e) => e.innerText.replace(/\n/g, ' / ').slice(0, 110)),
}))
const go = async (id) => { await p.goto(base + '/experiments/' + id, { waitUntil: 'networkidle2' }); await new Promise((r) => setTimeout(r, 700)) }
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
await go('filtration-sand')
await clickText('كأس زجاجي'); await wait(300)
await addChem('water'); await addChem('sand')
console.log('after add', JSON.stringify(await state(), null, 1))
await clickText('قيس الكتلة'); await wait(400)
await clickText('رشّح'); await wait(500)
console.log('after filter', JSON.stringify(await state(), null, 1))
await b.close(); server.close()

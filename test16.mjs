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
const errs = []
p.on('pageerror', (e) => errs.push(String(e).slice(0, 160)))
const clickText = (t) => p.evaluate((txt) => { const x = [...document.querySelectorAll('button')].find((e) => e.textContent.includes(txt)); if (x) { x.click(); return true } return false }, t)
const setSel = (v) => p.evaluate((val) => { const s = document.querySelector('select'); if (!s) return false; const set = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set; set.call(s, val); s.dispatchEvent(new Event('change', { bubbles: true })); return true }, v)
const addChem = async (id) => { await setSel(id); await new Promise((r) => setTimeout(r, 150)); await clickText('أضف'); await new Promise((r) => setTimeout(r, 400)) }
const counter = () => p.evaluate(() => { const el = [...document.querySelectorAll('.bench-steps small')][0]; return el ? el.textContent.trim() : 'n/a' })
const go = async (id) => { await p.goto(base + '/experiments/' + id, { waitUntil: 'networkidle2' }); await new Promise((r) => setTimeout(r, 700)) }
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const out = []
await go('filtration-sand')
await clickText('كأس زجاجي'); await wait(300)
await addChem('water'); await addChem('sand')
await clickText('قيس الكتلة'); await wait(400)
await clickText('رشّح'); await wait(500)
out.push(['filtration-sand', await counter()])
await go('titration')
await clickText('دورق مخروطي'); await wait(300)
await addChem('hcl'); await addChem('indicator'); await addChem('naoh')
await clickText('قيس pH'); await wait(400)
out.push(['titration', await counter()])
await go('co2-test')
await clickText('كأس زجاجي'); await wait(300)
await addChem('hcl'); await addChem('nahco3'); await addChem('limewater')
out.push(['co2-test', await counter()])
await go('evaporation-salt')
await clickText('كأس زجاجي'); await wait(300)
await addChem('water'); await addChem('nacl')
for (let i = 0; i < 8; i += 1) { await clickText('سخّن'); await wait(220) }
out.push(['evaporation-salt', await counter()])
await go('electrolysis')
await clickText('التحليل الكهربائي'); await wait(8000)
await clickText('التحليل الكهربائي'); await wait(600)
out.push(['electrolysis', await counter()])
await go('zinc-acid-hood')
await clickText('دولاب الغازات'); await wait(300)
await clickText('كأس زجاجي'); await wait(300)
await addChem('hcl'); await addChem('zn')
out.push(['zinc-acid-hood', await counter()])
await go('precipitation')
await clickText('كأس زجاجي'); await wait(300)
await addChem('agno3'); await addChem('nacl'); await wait(400)
await clickText('اغسل وافرغ'); await wait(400)
await addChem('cuso4'); await addChem('naoh')
out.push(['precipitation', await counter()])
console.log(JSON.stringify(out))
console.log('ERRORS', JSON.stringify([...new Set(errs)].slice(0, 6)))
await p.screenshot({ path: '/tmp/shots/x-evap.png' })
await b.close(); server.close()

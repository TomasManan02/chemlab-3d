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
const addChem = async (id) => { await setSel(id); await new Promise((r) => setTimeout(r, 120)); await clickText('أضف'); await new Promise((r) => setTimeout(r, 350)) }
const steps = () => p.evaluate(() => [...document.querySelectorAll('.bench-steps li')].map((li) => (li.className === 'done' ? 1 : 0)).join(''))
const go = async (id) => { await p.goto(base + '/experiments/' + id, { waitUntil: 'networkidle2' }); await new Promise((r) => setTimeout(r, 600)) }
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const out = []
await go('titration'); await clickText('دورق مخروطي'); await wait(250)
await addChem('hcl'); await addChem('indicator'); await addChem('naoh'); await clickText('قيس pH'); await wait(300)
out.push(['titration', await steps()])
await go('co2-test'); await clickText('كأس زجاجي'); await wait(250)
await addChem('hcl'); await addChem('nahco3'); await addChem('limewater')
out.push(['co2-test', await steps()])
await go('zinc-acid-hood'); await clickText('دولاب الغازات'); await wait(250); await clickText('كأس زجاجي'); await wait(250)
await addChem('hcl'); await addChem('zn')
out.push(['zinc-acid-hood', await steps()])
await go('precipitation'); await clickText('كأس زجاجي'); await wait(250)
await addChem('agno3'); await addChem('nacl'); await wait(300); await clickText('اغسل وافرغ'); await wait(300)
await addChem('cuso4'); await addChem('naoh')
out.push(['precipitation', await steps()])
await go('evaporation-salt'); await clickText('كأس زجاجي'); await wait(250)
await addChem('water'); await addChem('nacl')
for (let i = 0; i < 8; i += 1) { await clickText('سخّن'); await wait(180) }
out.push(['evaporation-salt', await steps()])
await go('solution-concentration'); await clickText('كأس زجاجي'); await wait(250)
await addChem('water'); await addChem('nacl'); await clickText('قيس الكتلة'); await wait(300)
out.push(['solution-concentration', await steps()])
await go('crystals'); await clickText('كأس زجاجي'); await wait(250)
await addChem('water'); await addChem('cuso4')
for (let i = 0; i < 8; i += 1) { await clickText('سخّن'); await wait(180) }
out.push(['crystals', await steps()])
await go('measure-ph'); await clickText('كأس زجاجي'); await wait(250)
await addChem('water'); await addChem('hcl'); await addChem('indicator'); await clickText('قيس pH'); await wait(300)
out.push(['measure-ph', await steps()])
await go('neutralization'); await clickText('كأس زجاجي'); await wait(250)
await addChem('hcl'); await addChem('naoh'); await addChem('indicator'); await clickText('قيس pH'); await wait(300)
out.push(['neutralization', await steps()])
await go('vinegar-bicarbonate'); await clickText('كأس زجاجي'); await wait(250)
await addChem('vinegar'); await addChem('nahco3')
out.push(['vinegar', await steps()])
await go('acids-bases'); await clickText('كأس زجاجي'); await wait(250)
await addChem('hcl'); await addChem('indicator'); await wait(300); await clickText('اغسل وافرغ'); await wait(300); await addChem('naoh'); await addChem('indicator')
out.push(['acids-bases', await steps()])
await go('temperature-rate'); await clickText('كأس زجاجي'); await wait(250)
await addChem('hcl'); await clickText('سخّن'); await wait(300); await addChem('nahco3')
out.push(['temperature-rate', await steps()])
await go('redox'); await clickText('كأس زجاجي'); await wait(250)
await addChem('cuso4'); await addChem('fe'); await addChem('fe')
out.push(['redox', await steps()])
await go('reaction-rates'); await clickText('كأس زجاجي'); await wait(250)
await addChem('hcl'); await addChem('nahco3'); await clickText('حط على الطاولة'); await wait(400)
await clickText('كأس زجاجي'); await wait(250); await addChem('hcl'); await clickText('سخّن'); await wait(300); await addChem('nahco3'); await clickText('حط على الطاولة'); await wait(500)
out.push(['reaction-rates', await steps()])
await go('filtration-sand'); await clickText('كأس زجاجي'); await wait(250)
await addChem('water'); await addChem('sand'); await clickText('قيس الكتلة'); await wait(300); await clickText('رشّح')
out.push(['filtration', await steps()])
console.log(JSON.stringify(out))
await p.screenshot({ path: '/tmp/shots/y-exp.png' })
await b.close(); server.close()

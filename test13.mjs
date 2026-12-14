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
const errs = []
const mk = async (w, h) => {
  const p = await b.newPage()
  p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)))
  await p.setViewport({ width: w, height: h })
  return p
}
const go = async (p, r) => { await p.goto(base + r, { waitUntil: 'networkidle2' }); await new Promise((x) => setTimeout(x, 800)) }
const lens = []
const d = await mk(1440, 900)
for (const r of ['/', '/dashboard', '/lab', '/experiments', '/reactions', '/periodic-table', '/molecules', '/library', '/safety', '/progress']) {
  await go(d, r)
  const info = await d.evaluate(() => ({ len: document.body.innerText.length, h1: (document.querySelector('h1') || {}).innerText || '' }))
  lens.push([r, info.len, info.h1.slice(0, 40)])
}
console.log(JSON.stringify(lens))

await go(d, '/')
await d.screenshot({ path: '/tmp/shots/n-home.png' })
await go(d, '/lab')
await d.evaluate(() => { const x = [...document.querySelectorAll('button')].find((e) => e.textContent.includes('كأس زجاجي')); if (x) x.click() })
await new Promise((r) => setTimeout(r, 400))
const setSel = async (v) => d.evaluate((val) => { const s = document.querySelector('select'); const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set; setter.call(s, val); s.dispatchEvent(new Event('change', { bubbles: true })) }, v)
await setSel('hcl')
await new Promise((r) => setTimeout(r, 300))
await d.evaluate(() => { const x = [...document.querySelectorAll('button')].find((e) => e.textContent.includes('أضف')); if (x) x.click() })
await new Promise((r) => setTimeout(r, 500))
await setSel('nahco3')
await new Promise((r) => setTimeout(r, 300))
await d.evaluate(() => { const x = [...document.querySelectorAll('button')].find((e) => e.textContent.includes('أضف')); if (x) x.click() })
await new Promise((r) => setTimeout(r, 900))
await d.screenshot({ path: '/tmp/shots/n-lab.png' })
await go(d, '/reactions')
await d.evaluate(() => { const x = [...document.querySelectorAll('button')].find((e) => e.textContent.includes('امزج المادتين')); if (x) x.click() })
await new Promise((r) => setTimeout(r, 800))
await d.screenshot({ path: '/tmp/shots/n-reactions.png' })
await go(d, '/periodic-table')
await d.evaluate(() => { const x = [...document.querySelectorAll('.pcell')].find((e) => e.textContent.includes('Fe')); if (x) x.click() })
await new Promise((r) => setTimeout(r, 600))
await d.screenshot({ path: '/tmp/shots/n-periodic.png' })
await go(d, '/molecules')
await d.screenshot({ path: '/tmp/shots/n-molecules.png' })
await go(d, '/experiments/vinegar-bicarbonate')
await d.screenshot({ path: '/tmp/shots/n-exp.png' })
await go(d, '/progress')
await d.evaluate(() => { const x = [...document.querySelectorAll('button')].find((e) => e.textContent.trim() === 'صح'); if (x) x.click() })
await new Promise((r) => setTimeout(r, 500))
await d.screenshot({ path: '/tmp/shots/n-progress.png' })
await go(d, '/library')
await d.screenshot({ path: '/tmp/shots/n-library.png' })
const m = await mk(390, 844)
await go(m, '/')
await m.screenshot({ path: '/tmp/shots/n-home-phone.png' })
await go(m, '/lab')
await m.evaluate(() => { const x = [...document.querySelectorAll('button')].find((e) => e.textContent.includes('كأس زجاجي')); if (x) x.click() })
await new Promise((r) => setTimeout(r, 500))
await m.screenshot({ path: '/tmp/shots/n-lab-phone.png' })
await go(m, '/periodic-table')
await m.screenshot({ path: '/tmp/shots/n-periodic-phone.png' })
await go(m, '/molecules')
await m.screenshot({ path: '/tmp/shots/n-molecules-phone.png' })
await go(m, '/dashboard')
await m.screenshot({ path: '/tmp/shots/n-dashboard-phone.png' })
console.log('ERRORS', JSON.stringify([...new Set(errs)].slice(0, 10)))
await b.close(); server.close()

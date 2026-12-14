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
const mk = async (w, h) => { const p = await b.newPage(); p.on('pageerror', (e) => errs.push(String(e).slice(0, 160))); await p.setViewport({ width: w, height: h }); return p }
const go = async (p, r) => { await p.goto(base + r, { waitUntil: 'networkidle2' }); await new Promise((x) => setTimeout(x, 800)) }
const d = await mk(1440, 900)
await go(d, '/')
await d.screenshot({ path: '/tmp/shots/v-home.png' })
await go(d, '/periodic-table')
await d.evaluate(() => { const x = [...document.querySelectorAll('.pcell')].find((e) => e.textContent.includes('Fe')); if (x) x.click() })
await new Promise((r) => setTimeout(r, 500))
await d.evaluate(() => { const el = document.querySelector('.bohr-svg'); if (el) el.scrollIntoView({ block: 'center' }) })
await new Promise((r) => setTimeout(r, 400))
await d.screenshot({ path: '/tmp/shots/v-periodic.png' })
await go(d, '/experiments/vinegar-bicarbonate')
await d.evaluate(() => { const el = document.querySelector('.bench-stage'); if (el) el.scrollIntoView({ block: 'center' }) })
await new Promise((r) => setTimeout(r, 300))
await d.screenshot({ path: '/tmp/shots/v-exp.png' })
await go(d, '/library')
await d.evaluate(() => { const x = [...document.querySelectorAll('button')].find((e) => e.textContent.trim() === 'القوانين'); if (x) x.click() })
await new Promise((r) => setTimeout(r, 500))
await d.screenshot({ path: '/tmp/shots/v-library.png' })
await go(d, '/progress')
await d.evaluate(() => { const x = [...document.querySelectorAll('button')].find((e) => e.textContent.trim() === 'اختبار شامل'); if (x) x.click() })
await new Promise((r) => setTimeout(r, 400))
await d.evaluate(() => { const x = [...document.querySelectorAll('.quiz-opt')].slice(0, 3); x.forEach((e) => e.click()) })
await new Promise((r) => setTimeout(r, 500))
await d.screenshot({ path: '/tmp/shots/v-progress.png' })
await go(d, '/safety')
await d.screenshot({ path: '/tmp/shots/v-safety.png' })
const m = await mk(390, 844)
await go(m, '/')
await m.screenshot({ path: '/tmp/shots/v-home-phone.png' })
await go(m, '/dashboard')
await m.screenshot({ path: '/tmp/shots/v-dashboard-phone.png' })
await go(m, '/experiments')
await m.screenshot({ path: '/tmp/shots/v-experiments-phone.png' })
await go(m, '/molecules')
await m.screenshot({ path: '/tmp/shots/v-molecules-phone.png' })
console.log('ERRORS', JSON.stringify([...new Set(errs)].slice(0, 8)))
await b.close(); server.close()

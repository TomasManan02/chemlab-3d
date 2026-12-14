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
const routes = ['/', '/dashboard', '/lab', '/experiments', '/experiments/vinegar-bicarbonate', '/reactions', '/periodic-table', '/molecules', '/library', '/safety', '/notebook', '/assistant', '/progress', '/teacher', '/equipment', '/chemicals']
const p = await b.newPage()
p.on('pageerror', (e) => errs.push(String(e).slice(0, 160)))
p.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 160)) })
await p.setViewport({ width: 1440, height: 900 })
const results = []
for (const r of routes) {
  await p.goto(base + r, { waitUntil: 'networkidle2' })
  await new Promise((res) => setTimeout(res, 700))
  const txt = await p.evaluate(() => document.body.innerText.slice(0, 120).replace(/\n/g, ' | '))
  results.push([r, txt.length, txt.slice(0, 80)])
}
console.log(JSON.stringify(results, null, 1))
console.log('ERRORS', JSON.stringify([...new Set(errs)].slice(0, 12), null, 1))
await b.close(); server.close()

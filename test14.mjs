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
await p.setViewport({ width: 1200, height: 900 })
await p.goto('http://localhost:8099/chemlab-3d/#/reactions', { waitUntil: 'networkidle2' })
await new Promise((r) => setTimeout(r, 800))
const info = await p.evaluate(() => [...document.querySelectorAll('select')].map((s) => ({ value: s.value, selected: s.selectedIndex, opts: [...s.options].map((o) => o.value) })))
console.log(JSON.stringify(info))
await b.close(); server.close()

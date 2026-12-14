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
await p.setViewport({ width: 900, height: 1100 })
await p.evaluateOnNewDocument(() => {
  window.print = () => {}
  localStorage.setItem('chemlab3d.progress.v1', JSON.stringify({
    notebook: [{ id: 'r1', date: new Date().toISOString(), title: 'تجربة التحليل الكهربائي للماء', objective: 'نفصل مكونات الماء', equipment: 'جهاز تحليل كهربائي', chemicals: 'ماء مقطر', procedure: '1. نملأ\n2. نوصل', observations: 'غاز عند الكاثود ضعف الأنود', measurements: 'H2 = 20 مل', result: '2H2O → 2H2 + O2', conclusion: 'نسبة 2:1' }]
  }))
})
await p.goto('http://localhost:8099/chemlab-3d/#/notebook', { waitUntil: 'networkidle2' })
await new Promise((r) => setTimeout(r, 900))
await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find((e) => e.textContent.includes('طباعة / PDF')); if (x) x.click() })
await new Promise((r) => setTimeout(r, 600))
await p.emulateMediaType('print')
await new Promise((r) => setTimeout(r, 300))
const info = await p.evaluate(() => {
  const out = []
  const add = (sel) => { const e = document.querySelector(sel); if (!e) return; const r = e.getBoundingClientRect(); out.push([sel, Math.round(r.left), Math.round(r.right), Math.round(r.width), getComputedStyle(e).direction]) }
  ;['html', 'body', '#root', 'main.page', '.report', '.report .grid'].forEach(add)
  out.push(['docWidth', document.documentElement.scrollWidth, window.innerWidth])
  return out
})
console.log(JSON.stringify(info, null, 1))
await p.pdf({ path: '/tmp/shots/nb.pdf', format: 'a4', printBackground: true })
await b.close(); server.close()

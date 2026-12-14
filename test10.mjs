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
  window.print = () => { window.__printed = true }
  localStorage.setItem('chemlab3d.progress.v1', JSON.stringify({
    notebook: [{ id: 'r1', date: new Date().toISOString(), title: 'تجربة التحليل الكهربائي للماء', objective: 'نفصل مكونات الماء بالتيار الكهربائي', equipment: 'جهاز تحليل كهربائي، أنابيب تجميع غاز', chemicals: 'ماء مقطر + قطرات حمض كبريتي', procedure: '1. نملأ الأنابيب\n2. نوصل التيار\n3. نقرأ حجم الغاز', observations: 'غاز عند الكاثود ضعف غاز الأنود', measurements: 'H2 = 20 مل، O2 = 10 مل', result: '2H2O → 2H2 + O2', conclusion: 'الماء بيتحلل بنسبة 2:1 هيدروجين لأكسجين' }],
    completed: ['electrolysis'], attempts: {}
  }))
})
await p.goto('http://localhost:8099/chemlab-3d/#/notebook', { waitUntil: 'networkidle2' })
await new Promise((r) => setTimeout(r, 1200))
await p.screenshot({ path: '/tmp/shots/nb-screen.png' })
await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find((e) => e.textContent.includes('طباعة / PDF')); if (x) x.click() })
await new Promise((r) => setTimeout(r, 700))
console.log('printed flag', await p.evaluate(() => !!window.__printed))
await p.emulateMediaType('print')
await new Promise((r) => setTimeout(r, 400))
await p.screenshot({ path: '/tmp/shots/print.png', fullPage: true })
await b.close(); server.close()

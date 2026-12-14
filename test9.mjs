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
const b = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] })
const errs = []
const mk = async (w, h) => {
  const p = await b.newPage()
  p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)))
  await p.setViewport({ width: w, height: h })
  await p.evaluateOnNewDocument(() => {
    localStorage.setItem('chemlab3d.progress.v1', JSON.stringify({
      notebook: [{ id: 'r1', date: new Date().toISOString(), title: 'تجربة التحليل الكهربائي للماء', objective: 'نفصل مكونات الماء بالتيار الكهربائي', equipment: 'جهاز تحليل كهربائي، أنابيب تجميع غاز', chemicals: 'ماء مقطر + قطرات حمض كبريتي', procedure: '1. نملأ الأنابيب\n2. نوصل التيار\n3. نقرأ حجم الغاز', observations: 'غاز عند الكاثود ضعف غاز الأنود', measurements: 'H2 = 20 مل، O2 = 10 مل', result: '2H2O → 2H2 + O2', conclusion: 'الماء بيتحلل بنسبة 2:1 هيدروجين لأكسجين' }],
      completed: ['electrolysis'], attempts: {}
    }))
  })
  return p
}
const base = 'http://localhost:8099/chemlab-3d/#'
// desktop equipment page
const d = await mk(1440, 900)
await d.goto(base + '/equipment', { waitUntil: 'networkidle2' })
await new Promise((r) => setTimeout(r, 2500))
await d.screenshot({ path: '/tmp/shots/e-desk.png' })
await d.evaluate(() => { const c = [...document.querySelectorAll('.card')].find((e) => e.textContent.includes('سحاحة')); if (c) c.click() })
await new Promise((r) => setTimeout(r, 2000))
await d.screenshot({ path: '/tmp/shots/e-desk-sel.png' })
// phone equipment
const m = await mk(390, 844)
await m.goto(base + '/equipment', { waitUntil: 'networkidle2' })
await new Promise((r) => setTimeout(r, 2200))
await m.screenshot({ path: '/tmp/shots/e-phone.png' })
// phone 2D lab
const m2 = await mk(390, 844)
await m2.goto(base + '/lab2d', { waitUntil: 'networkidle2' })
await new Promise((r) => setTimeout(r, 1200))
await m2.evaluate(() => { const x = [...document.querySelectorAll('button')].find((e) => e.textContent.includes('كأس زجاجي')); if (x) x.click() })
await new Promise((r) => setTimeout(r, 400))
await m2.evaluate(() => { const x = [...document.querySelectorAll('button')].find((e) => e.textContent.includes('ضيف المادة')); if (x) x.click() })
await new Promise((r) => setTimeout(r, 900))
await m2.screenshot({ path: '/tmp/shots/lab2d-phone.png' })
// print preview of notebook
const pr = await mk(900, 1100)
await pr.goto(base + '/notebook', { waitUntil: 'networkidle2' })
await new Promise((r) => setTimeout(r, 1200))
await pr.emulateMediaType('print')
await new Promise((r) => setTimeout(r, 500))
await pr.screenshot({ path: '/tmp/shots/print.png', fullPage: true })
// lab bench with equipment
const l = await mk(1440, 900)
await l.goto(base + '/lab', { waitUntil: 'networkidle2' })
await new Promise((r) => setTimeout(r, 3000))
await l.evaluate(() => { const x = [...document.querySelectorAll('button')].find((e) => e.textContent.includes('ابدأ التجربة')); if (x) x.click() })
await new Promise((r) => setTimeout(r, 1800))
await l.evaluate(() => { window.__chemlab.input.teleport = [-2.6, 2.6, 0] })
await new Promise((r) => setTimeout(r, 1800))
await l.screenshot({ path: '/tmp/shots/lab-equip.png' })
await l.evaluate(() => { window.__chemlab.input.teleport = [-2.4, 1.9, 0.2] })
await new Promise((r) => setTimeout(r, 1600))
await l.screenshot({ path: '/tmp/shots/lab-equip2.png' })
console.log('errors', JSON.stringify(errs))
await b.close(); server.close()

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
const p = await b.newPage()
await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 1 })
await p.goto('http://localhost:8099/chemlab-3d/#/lab', { waitUntil: 'networkidle2' })
await new Promise((r) => setTimeout(r, 3500))
await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find((e) => e.textContent.includes('ابدأ التجربة')); if (x) x.click() })
await new Promise((r) => setTimeout(r, 3000))
const info = await p.evaluate(() => {
  const gl = window.__chemlabGL
  return gl ? { calls: gl.info.render.calls, tris: gl.info.render.triangles, geoms: gl.info.memory.geometries, tex: gl.info.memory.textures } : 'no gl'
})
console.log('INFO', JSON.stringify(info))
await b.close(); server.close()

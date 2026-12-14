import { useMemo, useState } from 'react'
import { ELEMENTS, ELEMENT_CATEGORIES, CATEGORY_AR } from '../data/elements.js'
import AtomModel from '../three/AtomModel.jsx'

export function shellsOf(el) {
  const map = {}
  el.configFull.split(' ').forEach((part) => {
    const m = part.match(/^(\d)[spdf](\d+)$/)
    if (!m) return
    const n = Number(m[1])
    map[n] = (map[n] || 0) + Number(m[2])
  })
  return Object.keys(map)
    .sort((a, b) => a - b)
    .map((k) => map[k])
}

export default function PeriodicTable() {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('all')
  const [selected, setSelected] = useState(ELEMENTS.find((e) => e.symbol === 'Na'))

  const matches = useMemo(() => {
    const term = q.trim().toLowerCase()
    return ELEMENTS.filter(
      (e) =>
        (cat === 'all' || e.category === cat) &&
        (term === '' || e.ar.includes(q) || e.en.toLowerCase().includes(term) || e.symbol.toLowerCase() === term)
    )
  }, [q, cat])

  const cells = useMemo(() => {
    const out = []
    ELEMENTS.forEach((e) => {
      if (e.fBlock === 'lanthanide') out.push({ e, row: 9, col: 3 + (e.fIndex || 0) })
      else if (e.fBlock === 'actinide') out.push({ e, row: 10, col: 3 + (e.fIndex || 0) })
      else out.push({ e, row: e.period, col: e.group })
    })
    return out
  }, [])

  return (
    <>
      <h1>الجدول الدوري التفاعلي</h1>
      <p className="muted">
        118 عنصر بأسمائهم العربية والإنجليزية، الكتلة الذرية، التوزيع الإلكتروني، والمجموعة والدورة. اضغط أي عنصر تشوف تفاصيله
        وموديل مبسط لذرته. التوزيع الإلكتروني محسوب بترتيب أوفباو مع استثناءات العناصر المشهورة.
      </p>
      <div className="filters">
        <button className={cat === 'all' ? 'active' : ''} onClick={() => setCat('all')}>الكل</button>
        {ELEMENT_CATEGORIES.map((c) => (
          <button key={c.id} className={cat === c.id ? 'active' : ''} onClick={() => setCat(c.id)}>{c.ar}</button>
        ))}
      </div>
      <input
        type="search"
        placeholder="ابحث بالاسم العربي أو الإنجليزي أو الرمز…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        style={{ marginBottom: '0.8rem' }}
      />
      <div className="scroll-x">
        <div className="ptable">
          {cells.map(({ e, row, col }) => (
            <button
              key={e.z}
              className={`pcell cat-${e.category} ${selected && selected.z === e.z ? 'selected' : ''}`}
              style={{ gridColumn: col, gridRow: row, opacity: matches.some((m) => m.z === e.z) ? 1 : 0.22 }}
              onClick={() => setSelected(e)}
              title={e.ar + ' — ' + e.en}
            >
              <b>{e.symbol}</b>
              <span>{e.z}</span>
            </button>
          ))}
        </div>
      </div>
      {selected && (
        <div className="grid grid-2" style={{ marginTop: '1rem' }}>
          <div className="card">
            <div className="row between">
              <h2 style={{ margin: 0 }}>{selected.ar} <small className="muted">{selected.en}</small></h2>
              <span className="pill" style={{ direction: 'ltr', fontSize: '1rem' }}>{selected.symbol}</span>
            </div>
            <table className="table" style={{ marginTop: '0.6rem' }}>
              <tbody>
                <tr><th>العدد الذري</th><td>{selected.z}</td></tr>
                <tr><th>الكتلة الذرية</th><td>{selected.mass} u</td></tr>
                <tr><th>المجموعة</th><td>{selected.group}</td></tr>
                <tr><th>الدورة</th><td>{selected.period}</td></tr>
                <tr><th>التصنيف</th><td>{CATEGORY_AR[selected.category]}</td></tr>
                <tr><th>التوزيع الإلكتروني</th><td style={{ direction: 'ltr', textAlign: 'left' }}>{selected.config}</td></tr>
                <tr><th>عدد المستويات</th><td>{shellsOf(selected).length}</td></tr>
              </tbody>
            </table>
          </div>
          <div className="card">
            <h3>موديل الذرة (مبسّط)</h3>
            <div style={{ height: 240 }}>
              <AtomModel shells={shellsOf(selected)} />
            </div>
            <small className="muted">الموديل ده تعليمي مبسط (نواة + مستويات إلكترونية)، مش توزيع كمّي حقيقي.</small>
          </div>
        </div>
      )}
    </>
  )
}

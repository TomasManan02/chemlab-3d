import { useMemo, useState } from 'react'
import { EQUIPMENT, EQUIPMENT_CATEGORIES } from '../data/equipment.js'

export default function Equipment() {
  const [cat, setCat] = useState('all')
  const [q, setQ] = useState('')

  const list = useMemo(
    () =>
      EQUIPMENT.filter(
        (e) =>
          (cat === 'all' || e.cat === cat) &&
          (q.trim() === '' || e.ar.includes(q) || e.en.toLowerCase().includes(q.toLowerCase()))
      ),
    [cat, q]
  )

  return (
    <>
      <h1>مكتبة الأدوات المعملية</h1>
      <p className="muted">
        {EQUIPMENT.length} أداة مقسّمة على ٦ مجموعات. الأدوات اللي عليها علامة 🧪 موجودة فعلًا في المعمل 3D وممكن تستخدمها.
      </p>
      <div className="filters">
        <button className={cat === 'all' ? 'active' : ''} onClick={() => setCat('all')}>الكل</button>
        {EQUIPMENT_CATEGORIES.map((c) => (
          <button key={c.id} className={cat === c.id ? 'active' : ''} onClick={() => setCat(c.id)}>{c.ar}</button>
        ))}
      </div>
      <input
        type="search"
        placeholder="دوّر على أداة…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        style={{ marginBottom: '1rem' }}
      />
      <div className="grid grid-2">
        {list.map((e) => (
          <div className="card" key={e.id}>
            <div className="row between">
              <h3 style={{ margin: 0 }}>{e.ar}</h3>
              <small className="muted">{e.en}</small>
            </div>
            <p className="muted" style={{ fontSize: '0.88rem', margin: '0.4rem 0' }}>{e.desc}</p>
            <div style={{ fontSize: '0.86rem' }}>
              <div><strong>الوظيفة:</strong> <span className="muted">{e.use}</span></div>
              <div style={{ color: 'var(--amber)', marginTop: '0.25rem' }}><strong>سلامة:</strong> {e.safety}</div>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

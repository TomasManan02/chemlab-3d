import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CHEMICALS, CHEMICAL_CATEGORIES } from '../data/chemicals.js'

export default function Chemicals() {
  const [cat, setCat] = useState('all')
  const [q, setQ] = useState('')

  const list = useMemo(
    () =>
      CHEMICALS.filter(
        (c) =>
          (cat === 'all' || c.category === cat) &&
          (q.trim() === '' || c.ar.includes(q) || c.en.toLowerCase().includes(q.toLowerCase()) || c.formula.includes(q))
      ),
    [cat, q]
  )

  return (
    <>
      <h1>خزانة المواد الكيميائية</h1>
      <p className="muted">
        {CHEMICALS.length} مادة موجودة في المعمل. كل زجاجة في الخزانة على يمين المعمل ليها بطاقة زي اللي هنا: الصيغة، الحالة،
        الكثافة التقريبية للـ pH، وتعليمات التخزين والسلامة.
      </p>
      <div className="filters">
        <button className={cat === 'all' ? 'active' : ''} onClick={() => setCat('all')}>الكل</button>
        {CHEMICAL_CATEGORIES.map((c) => (
          <button key={c.id} className={cat === c.id ? 'active' : ''} onClick={() => setCat(c.id)}>{c.ar}</button>
        ))}
      </div>
      <input
        type="search"
        placeholder="دوّر بالعربي أو الإنجليزي أو الصيغة…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        style={{ marginBottom: '1rem' }}
      />
      <div className="grid grid-2">
        {list.map((c) => (
          <div className="card" key={c.id}>
            <div className="row between">
              <h3 style={{ margin: 0 }}>
                <span style={{ display: 'inline-block', width: 12, height: 12, borderRadius: 3, background: c.color, marginInlineEnd: 8 }} />
                {c.ar}
              </h3>
              <span className="pill" style={{ direction: 'ltr' }}>{c.formula}</span>
            </div>
            <small className="muted">{c.en}</small>
            <div className="row" style={{ margin: '0.5rem 0' }}>
              <span className="pill">{c.state === 'solid' ? 'صلب' : 'سائل'}</span>
              {c.ph != null && <span className="pill">pH ≈ {c.ph}</span>}
              <span className="pill">الجرعة: {c.dose} {c.state === 'solid' ? 'جم' : 'مل'}</span>
            </div>
            <p className="muted" style={{ fontSize: '0.87rem', marginBottom: '0.35rem' }}>{c.properties}</p>
            <div style={{ fontSize: '0.85rem', color: 'var(--amber)' }}><strong>سلامة:</strong> {c.safety}</div>
            <div style={{ fontSize: '0.85rem', marginTop: '0.2rem' }}><strong>التخزين:</strong> <span className="muted">{c.storage}</span></div>
          </div>
        ))}
      </div>
      <div className="card" style={{ marginTop: '1rem' }}>
        <strong>عايز تجرب بنفسك؟</strong>
        <p className="muted" style={{ fontSize: '0.88rem', margin: '0.3rem 0 0.6rem' }}>
          ادخل المعمل، خُد كأس من رف الأدوات، وروح للخزانة على يمينك واضغط E عند الزجاجة عشان تضيف منها.
        </p>
        <Link className="btn btn-primary" to="/lab">ادخل المعمل</Link>
      </div>
    </>
  )
}

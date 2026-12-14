import { useMemo, useState } from 'react'
import { EQUIPMENT, EQUIPMENT_CATEGORIES } from '../data/equipment.js'

// Simple 2D pictogram per category, drawn in SVG so the library stays a flat
// interface with no 3D preview.
function EquipIcon({ cat }) {
  const stroke = '#7dd3fc'
  return (
    <svg viewBox="0 0 120 90" className="equip-icon" role="img" aria-label="رسم توضيحي للأداة">
      {cat === 'glassware' && (
        <g fill="none" stroke={stroke} strokeWidth="3">
          <path d="M38 18 L38 62 Q38 72 48 72 L72 72 Q82 72 82 62 L82 18" />
          <path d="M44 46 Q60 40 76 46 L76 62 Q76 66 72 66 L48 66 Q44 66 44 62 Z" fill="rgba(125,211,252,0.25)" stroke="none" />
        </g>
      )}
      {cat === 'measuring' && (
        <g fill="none" stroke={stroke} strokeWidth="3">
          <rect x="40" y="22" width="40" height="50" rx="4" />
          <path d="M48 34 h16 M48 44 h12 M48 54 h16" />
        </g>
      )}
      {cat === 'heating' && (
        <g fill="none" stroke={stroke} strokeWidth="3">
          <path d="M44 62 h32 M52 62 L56 40 h8 L68 62" />
          <path d="M60 34 q6 -8 0 -16 q-6 -8 0 -14" stroke="#f59e0b" />
        </g>
      )}
      {cat === 'separation' && (
        <g fill="none" stroke={stroke} strokeWidth="3">
          <path d="M40 20 h40 L64 50 v22 h-8 V50 Z" />
          <path d="M52 56 h16" />
        </g>
      )}
      {cat === 'transfer' && (
        <g fill="none" stroke={stroke} strokeWidth="3">
          <path d="M40 30 h26 l14 12 v10" />
          <path d="M50 24 h18 v10" />
          <circle cx="80" cy="60" r="5" />
        </g>
      )}
      {cat === 'safety' && (
        <g fill="none" stroke={stroke} strokeWidth="3">
          <circle cx="60" cy="45" r="24" />
          <path d="M44 45 q16 -14 32 0 q-16 14 -32 0" />
        </g>
      )}
    </svg>
  )
}

export default function Equipment({ embedded = false }) {
  const [cat, setCat] = useState('all')
  const [q, setQ] = useState('')
  const [selected, setSelected] = useState('burette')

  const list = useMemo(
    () =>
      EQUIPMENT.filter(
        (e) =>
          (cat === 'all' || e.cat === cat) &&
          (q.trim() === '' || e.ar.includes(q) || e.en.toLowerCase().includes(q.toLowerCase()))
      ),
    [cat, q]
  )

  const sel = EQUIPMENT.find((x) => x.id === selected)

  return (
    <>
      {!embedded && (
        <>
          <h1>مكتبة الأدوات المعملية</h1>
          <p className="muted">
            {EQUIPMENT.length} أداة في ٦ مجموعات: الاسم بالعربي والإنجليزي، الوصف، الوظيفة، وملاحظات السلامة.
          </p>
        </>
      )}

      <div className="filters">
        <button className={cat === 'all' ? 'active' : ''} onClick={() => setCat('all')}>الكل</button>
        {EQUIPMENT_CATEGORIES.map((c) => (
          <button key={c.id} className={cat === c.id ? 'active' : ''} onClick={() => setCat(c.id)}>{c.ar}</button>
        ))}
      </div>
      <input type="search" placeholder="دوّر على أداة" value={q} onChange={(e) => setQ(e.target.value)} style={{ marginBottom: '1rem' }} />

      <div className="grid grid-2" style={{ alignItems: 'start', marginBottom: '1rem' }}>
        <div className="card">
          <div className="row between">
            <h3 style={{ margin: 0 }}>{sel ? sel.ar : 'اختار أداة'}</h3>
            <span className="pill" style={{ direction: 'ltr' }}>{sel ? sel.en : ''}</span>
          </div>
          <EquipIcon cat={sel?.cat} />
          <p className="muted" style={{ fontSize: '0.9rem', marginBottom: '0.4rem' }}>{sel ? sel.desc : ''}</p>
          <div style={{ fontSize: '0.88rem' }}>
            <div><strong>الوظيفة:</strong> <span className="muted">{sel ? sel.use : ''}</span></div>
            <div style={{ color: 'var(--amber)', marginTop: '0.3rem' }}><strong>سلامة:</strong> {sel ? sel.safety : ''}</div>
          </div>
        </div>
        <div className="card">
          <h3>إزاي تستخدمها في التطبيق</h3>
          <ul className="list muted" style={{ fontSize: '0.88rem' }}>
            <li>في صفحة المعمل تختار إناء (كأس، دورق، أنبوبة) وتشتغل عليه بأزرار: إضافة، تسخين، قياس، ترشيح.</li>
            <li>في التجارب الإرشادية الخطوات بتتعلّم لوحدها لما تعمل الحركة المطلوبة.</li>
            <li>في محاكي التفاعلات بتختار المادتين والكمية والتركيز وتشوف النتيجة والمعادلة.</li>
          </ul>
        </div>
      </div>

      <div className="grid grid-3">
        {list.map((e) => (
          <button key={e.id} className={`card selectable ${selected === e.id ? 'selected' : ''}`} onClick={() => setSelected(e.id)}>
            <div className="row between">
              <strong>{e.ar}</strong>
              <small className="muted" style={{ direction: 'ltr' }}>{e.en}</small>
            </div>
            <div className="muted" style={{ fontSize: '0.83rem', marginTop: '0.25rem' }}>{e.use}</div>
          </button>
        ))}
      </div>
    </>
  )
}

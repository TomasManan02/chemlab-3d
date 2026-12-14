import { useMemo, useState } from 'react'
import { ELEMENTS, ELEMENT_CATEGORIES, CATEGORY_AR } from '../data/elements.js'
import BohrAtom from '../components/BohrAtom.jsx'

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


const GASES = ['H', 'He', 'N', 'O', 'F', 'Ne', 'Cl', 'Ar', 'Kr', 'Xe', 'Rn', 'Og']
const LIQUIDS = ['Hg', 'Br']

const CATEGORY_PROPERTY = {
  alkali: 'فلز لين لامع، نشط جدًا، بيتفاعل مع الماء وينتج هيدروجين وقاعدة، وبيتأكسد بسرعة في الهواء.',
  alkaline: 'فلز لامع نشط، أقل نشاطًا من الفلزات القلوية، وبيعطي ألوان مميزة في اختبار اللهب.',
  transition: 'فلز لامع صلب، موصل جيد للحرارة والكهرباء، وبيعمل مركبات ملوّنة وأعداد تأكسد متعددة.',
  post: 'فلز أو شبه فلز أقل نشاطًا، بيستخدم في السبائك والصناعة.',
  metalloid: 'خصائصه بين الفلز واللافلز، وبيستخدم أشباه موصلات في الإلكترونيات.',
  nonmetal: 'لافلز، ضعيف التوصيل، بيكوّن روابط تساهمية، وكثير منه غازات أو مواد صلبة هشة.',
  halogen: 'لافلز نشط جدًا، بيكوّن أملاح مع الفلزات، ونشاطه بيقل لأسفل المجموعة.',
  noble: 'غاز نبيل: مستوياته ممتلئة فمابيتفاعلش بسهولة، وبيستخدم في الإضاءة واللحام.',
  lanthanide: 'فلز أرضي نادر، بيستخدم في المغناطيسات القوية والليزر وشاشات العرض.',
  actinide: 'فلز مشع، ومعظمه صناعي، وبيستخدم في الطاقة النووية والأبحاث.',
  unknown: 'عنصر صناعي فائق الثقل، خصائصه مش مؤكدة عمليًا.',
}

export function stateOf(symbol) {
  if (GASES.includes(symbol)) return 'غاز'
  if (LIQUIDS.includes(symbol)) return 'سائل'
  return 'صلب'
}

export function valenceOf(el) {
  const shells = shellsOf(el)
  return shells[shells.length - 1] || 0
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
      <div className="scroll-x ptable-wrap" dir="ltr">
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
                <tr><th>إلكترونات المستوى الأخير</th><td>{valenceOf(selected)}</td></tr>
                <tr><th>الحالة الفيزيائية (٢٥°س)</th><td>{stateOf(selected.symbol)}</td></tr>
                <tr><th>التوزيع الكامل</th><td style={{ direction: 'ltr', textAlign: 'left', fontSize: '0.78rem' }}>{selected.configFull}</td></tr>
              </tbody>
            </table>
          </div>
          <div className="card">
            <h3>موديل الذرة (مبسّط)</h3>
            <BohrAtom shells={shellsOf(selected)} symbol={selected.symbol} size={240} />
            <small className="muted">الموديل ده تعليمي مبسط (نواة + مستويات إلكترونية)، مش توزيع كمّي حقيقي.</small>
            <h3 style={{ marginTop: '0.8rem' }}>خصائص العنصر</h3>
            <p className="muted" style={{ fontSize: '0.9rem', marginBottom: 0 }}>{CATEGORY_PROPERTY[selected.category]}</p>
          </div>
        </div>
      )}
    </>
  )
}

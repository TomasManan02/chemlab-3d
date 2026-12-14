import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useProgress } from '../state/ProgressProvider.jsx'
import { EXPERIMENTS } from '../data/experiments.js'

const FIELDS = [
  ['objective', 'الهدف'],
  ['equipment', 'الأدوات المستخدمة'],
  ['chemicals', 'المواد الكيميائية'],
  ['procedure', 'الخطوات'],
  ['observations', 'الملاحظات'],
  ['measurements', 'القياسات'],
  ['result', 'النتيجة / المعادلة'],
  ['conclusion', 'الاستنتاج العلمي'],
]

const EMPTY = { title: '', objective: '', equipment: '', chemicals: '', procedure: '', observations: '', measurements: '', result: '', conclusion: '' }

export default function Notebook() {
  const p = useProgress()
  const reports = p.state.notebook
  const [openId, setOpenId] = useState(null)
  const [printId, setPrintId] = useState(null)
  const [draft, setDraft] = useState(EMPTY)

  const startNew = () => {
    setOpenId('new')
    setDraft({ ...EMPTY, title: EXPERIMENTS[0].title, objective: EXPERIMENTS[0].objective })
  }
  const edit = (r) => { setOpenId(r.id); setDraft({ ...r }) }
  const save = () => {
    if (openId === 'new') p.addReport(draft)
    else p.updateReport(openId, draft)
    setOpenId(null)
  }
  const printReport = (id) => {
    setPrintId(id)
    setTimeout(() => {
      const done = () => {
        setPrintId(null)
        window.removeEventListener('afterprint', done)
      }
      window.addEventListener('afterprint', done)
      window.print()
      setTimeout(done, 60000)
    }, 150)
  }

  return (
    <>
      <div className="row between no-print">
        <div>
          <h1>دفتر التجارب</h1>
          <p className="muted" style={{ marginBottom: 0 }}>
            التقارير بتتحفظ في المتصفح. زرار الطباعة بيفتح نافذة الطباعة، ومنها اختار حفظ كـ PDF.
          </p>
        </div>
        <button className="btn btn-primary" onClick={startNew}>+ تقرير جديد</button>
      </div>

      {openId && (
        <div className="card no-print" style={{ marginTop: '1rem' }}>
          <h3>{openId === 'new' ? 'تقرير جديد' : 'تعديل تقرير'}</h3>
          <label>اسم التجربة</label>
          <input type="text" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
          <div className="grid grid-2" style={{ marginTop: '0.6rem' }}>
            {FIELDS.map(([key, label]) => (
              <div key={key}>
                <label>{label}</label>
                <textarea value={draft[key] || ''} onChange={(e) => setDraft({ ...draft, [key]: e.target.value })} />
              </div>
            ))}
          </div>
          <div className="row" style={{ marginTop: '0.6rem' }}>
            <button className="btn btn-primary" onClick={save}>حفظ</button>
            <button className="btn btn-ghost" onClick={() => setOpenId(null)}>إلغاء</button>
          </div>
        </div>
      )}

      <div className="stack" style={{ marginTop: '1rem' }}>
        {reports.length === 0 && (
          <div className="card no-print">
            <p className="muted" style={{ marginBottom: '0.6rem' }}>الدفتر فاضي. أضف تقرير، أو احفظ تقرير من صفحة أي تجربة.</p>
            <Link className="btn btn-sm" to="/experiments">افتح مكتبة التجارب</Link>
          </div>
        )}
        {reports.map((r) => (
          <div className={'card report' + (printId === r.id ? ' printing' : '')} key={r.id}>
            <div className="row between">
              <h3 style={{ margin: 0 }}>{r.title}</h3>
              <small className="muted">{new Date(r.date).toLocaleString('ar-EG')}</small>
            </div>
            <div className="row no-print" style={{ marginTop: '0.4rem' }}>
              <button className="btn btn-sm" onClick={() => edit(r)}>تعديل</button>
              <button className="btn btn-sm" onClick={() => printReport(r.id)}>طباعة / PDF</button>
              <button className="btn btn-sm btn-danger" onClick={() => p.deleteReport(r.id)}>حذف</button>
            </div>
            <div className="grid grid-2" style={{ marginTop: '0.6rem' }}>
              {FIELDS.filter(([k]) => r[k]).map(([k, label]) => (
                <div key={k} style={{ fontSize: '0.88rem' }}>
                  <strong>{label}:</strong>{' '}
                  <span className="muted" style={{ whiteSpace: 'pre-wrap' }}>{r[k]}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

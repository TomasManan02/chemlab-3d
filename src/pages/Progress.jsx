import { Link } from 'react-router-dom'
import { useProgress, STAGES } from '../state/ProgressProvider.jsx'
import { EXPERIMENTS } from '../data/experiments.js'

export default function Progress() {
  const p = useProgress()
  const { completed, quiz, profile } = p.state
  const done = Object.keys(completed).length
  const percent = Math.round((done / EXPERIMENTS.length) * 100)
  const stageAr = STAGES.find((s) => s.id === profile.stage)?.ar || ''

  return (
    <>
      <div className="row between">
        <div>
          <h1>تقدمي وتقييمي</h1>
          <p className="muted" style={{ marginBottom: 0 }}>{profile.name} — {stageAr}</p>
        </div>
        <div className="row">
          <button className="btn" onClick={() => window.print()}>🖨️ شهادة / PDF</button>
          <Link className="btn btn-primary" to="/lab">كمّل في المعمل</Link>
        </div>
      </div>

      <div className="card" style={{ marginTop: '1rem' }}>
        <div className="row between">
          <strong>نسبة الإنجاز</strong>
          <strong>{percent}%</strong>
        </div>
        <div className="progress-bar" style={{ marginTop: '0.4rem' }}><div style={{ width: percent + '%' }} /></div>
        <div className="row" style={{ marginTop: '0.7rem' }}>
          {p.allBadges.map((b) => (
            <span key={b.id} className="badge" style={{ opacity: p.badges.some((x) => x.id === b.id) ? 1 : 0.3 }}>
              {b.icon} {b.ar}
            </span>
          ))}
        </div>
      </div>

      {done === EXPERIMENTS.length && (
        <div className="card" style={{ marginTop: '1rem', borderColor: 'var(--cyan)' }}>
          <h3>شهادة إتمام 🏆</h3>
          <p style={{ marginBottom: 0 }}>
            نشهد بأن {profile.name} أكمل {done} تجربة في معمل ChemLab 3D الافتراضي ({stageAr}).
          </p>
        </div>
      )}

      <div className="section-head"><h2>تفاصيل كل تجربة</h2></div>
      <div className="card scroll-x">
        <table className="table">
          <thead>
            <tr><th>التجربة</th><th>المستوى</th><th>الحالة</th><th>نتيجة الاختبار</th></tr>
          </thead>
          <tbody>
            {EXPERIMENTS.map((e) => {
              const q = quiz[e.id]
              return (
                <tr key={e.id}>
                  <td><Link to={'/experiments/' + e.id}>{e.title}</Link></td>
                  <td>{e.difficulty}</td>
                  <td>{completed[e.id] ? <span className="pill pill-green">مكتملة</span> : <span className="pill">لسه</span>}</td>
                  <td>{q ? q.score + ' / ' + q.total : '—'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </>
  )
}

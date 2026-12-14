import { Link } from 'react-router-dom'
import { useProgress, STAGES } from '../state/ProgressProvider.jsx'
import { EXPERIMENTS } from '../data/experiments.js'

export default function Dashboard() {
  const p = useProgress()
  const { profile, completed, quiz, notebook, activity } = p.state
  const done = Object.keys(completed).length
  const percent = Math.round((done / EXPERIMENTS.length) * 100)
  const stageAr = STAGES.find((s) => s.id === profile.stage)?.ar || '—'

  return (
    <>
      <div className="row between" style={{ marginBottom: '1rem' }}>
        <div>
          <h1>أهلًا {profile.name} 👋</h1>
          <p className="muted" style={{ marginBottom: 0 }}>ده ملخص تقدمك في معمل ChemLab 3D.</p>
        </div>
        <Link className="btn btn-primary" to="/lab">ادخل المعمل 3D</Link>
      </div>

      <div className="grid grid-4" style={{ marginBottom: '1rem' }}>
        <div className="card">
          <small className="muted">التجارب المكتملة</small>
          <h2 style={{ margin: '0.2rem 0' }}>{done} / {EXPERIMENTS.length}</h2>
          <div className="progress-bar"><div style={{ width: `${percent}%` }} /></div>
        </div>
        <div className="card">
          <small className="muted">اختبارات محلولة</small>
          <h2 style={{ margin: '0.2rem 0' }}>{Object.keys(quiz).length}</h2>
          <small className="muted">كل تجربة ليها اختبار قصير</small>
        </div>
        <div className="card">
          <small className="muted">تقارير في الدفتر</small>
          <h2 style={{ margin: '0.2rem 0' }}>{notebook.length}</h2>
          <Link to="/notebook" className="muted" style={{ fontSize: '0.85rem' }}>افتح الدفتر ←</Link>
        </div>
        <div className="card">
          <small className="muted">المرحلة الدراسية</small>
          <select value={profile.stage} onChange={(e) => p.setProfile({ stage: e.target.value })} style={{ marginTop: '0.4rem' }}>
            {STAGES.map((s) => <option key={s.id} value={s.id}>{s.ar}</option>)}
          </select>
          <small className="muted">الحالي: {stageAr}</small>
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <h3>ملفي</h3>
          <label>الاسم</label>
          <input type="text" value={profile.name} onChange={(e) => p.setProfile({ name: e.target.value })} />
          <div style={{ marginTop: '0.6rem' }} className="row">
            <span className="pill">{stageAr}</span>
            <span className="pill pill-green">{p.badges.length} شارة</span>
          </div>
        </div>
        <div className="card">
          <h3>الشارات</h3>
          <div className="row">
            {p.allBadges.map((b) => (
              <span key={b.id} className="badge" style={{ opacity: p.badges.some((x) => x.id === b.id) ? 1 : 0.35 }} title={`${b.need} تجارب`}>
                {b.icon} {b.ar}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="section-head"><h2>التجارب المتاحة</h2><Link className="muted" to="/experiments">كل التجارب ←</Link></div>
      <div className="grid grid-3">
        {EXPERIMENTS.slice(0, 6).map((e) => (
          <Link key={e.id} to={`/experiments/${e.id}`} className="card" style={{ color: 'inherit' }}>
            <div className="row between">
              <span className="pill">{e.difficulty}</span>
              {completed[e.id] && <span className="pill pill-green">مكتملة</span>}
            </div>
            <h3 style={{ marginTop: '0.4rem', fontSize: '1rem' }}>{e.title}</h3>
            <small className="muted">{e.grade}</small>
          </Link>
        ))}
      </div>

      <div className="section-head"><h2>آخر النشاطات</h2></div>
      <div className="card">
        {activity.length === 0 ? (
          <p className="muted" style={{ marginBottom: 0 }}>لسه مفيش نشاط. ابدأ أول تجربة من المعمل.</p>
        ) : (
          <ul className="list" style={{ fontSize: '0.9rem' }}>
            {activity.slice(0, 8).map((a, i) => (
              <li key={i}>{a.text} <small className="muted">— {new Date(a.at).toLocaleDateString('ar-EG')}</small></li>
            ))}
          </ul>
        )}
      </div>
    </>
  )
}

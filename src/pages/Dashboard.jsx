import { Link } from 'react-router-dom'
import { useProgress, STAGES } from '../state/ProgressProvider.jsx'
import { EXPERIMENTS } from '../data/experiments.js'

const TILES = [
  { to: '/lab', icon: '🧪', title: 'المعمل الافتراضي', text: 'إناء ومواد وأزرار: أضف، سخّن، قيس، رشّح.' },
  { to: '/periodic-table', icon: '⚛️', title: 'الجدول الدوري', text: '١١٨ عنصر بتفاصيل وموديل ذرة.' },
  { to: '/experiments', icon: '📋', title: 'التجارب', text: '١٦ تجربة بخطوات ومحاكاة واختبار.' },
  { to: '/library', icon: '📚', title: 'مكتبة الكيمياء', text: 'أدوات، مواد، صيغ، تعريفات، قوانين.' },
  { to: '/reactions', icon: '⚖️', title: 'محاكي التفاعلات', text: 'مادتين + كمية + تركيز = نتيجة ومعادلة.' },
  { to: '/molecules', icon: '🧬', title: 'بنية الجزيئات', text: 'نماذج قابلة للتدوير والتكبير.' },
  { to: '/safety', icon: '🦺', title: 'مركز السلامة', text: 'معدات، رموز خطر، سيناريوهات.' },
  { to: '/progress', icon: '🏅', title: 'تقدمي', text: 'درجات، شارات، واختبار سريع.' },
]

export default function Dashboard() {
  const p = useProgress()
  const { profile, completed, quiz, notebook, activity } = p.state
  const done = Object.keys(completed).length
  const percent = Math.round((done / EXPERIMENTS.length) * 100)
  const stageAr = STAGES.find((s) => s.id === profile.stage)?.ar || '—'

  return (
    <>
      <div className="row between wrap" style={{ marginBottom: '1rem' }}>
        <div>
          <h1>أهلًا {profile.name} 👋</h1>
          <p className="muted" style={{ marginBottom: 0 }}>لوحة الطالب: كل أدوات الكيمياء في مكان واحد.</p>
        </div>
        <Link className="btn btn-primary" to="/lab">افتح المعمل</Link>
      </div>

      <div className="grid grid-4" style={{ marginBottom: '1rem' }}>
        <div className="card">
          <small className="muted">التجارب المكتملة</small>
          <h2 style={{ margin: '0.2rem 0' }} className="num">{done} / {EXPERIMENTS.length}</h2>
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

      <div className="grid grid-4" style={{ marginBottom: '1rem' }}>
        {TILES.map((t) => (
          <Link key={t.to} to={t.to} className="card tile">
            <div style={{ fontSize: '1.5rem' }}>{t.icon}</div>
            <strong style={{ display: 'block', marginTop: '0.3rem' }}>{t.title}</strong>
            <span className="muted" style={{ fontSize: '0.84rem' }}>{t.text}</span>
          </Link>
        ))}
      </div>

      <div className="grid grid-2">
        <div className="card">
          <h3>ملفي</h3>
          <label>الاسم</label>
          <input type="text" value={profile.name} onChange={(e) => p.setProfile({ name: e.target.value })} />
          <label style={{ marginTop: '0.6rem' }}>المرحلة</label>
          <select value={profile.stage} onChange={(e) => p.setProfile({ stage: e.target.value })}>
            {STAGES.map((s) => <option key={s.id} value={s.id}>{s.ar}</option>)}
          </select>
        </div>
        <div className="card">
          <h3>آخر النشاطات</h3>
          {activity.length === 0 && <p className="muted" style={{ fontSize: '0.9rem' }}>لسه مفيش نشاط. ابدأ بتجربة أو اختبار.</p>}
          <ul className="list muted" style={{ fontSize: '0.86rem' }}>
            {activity.slice(0, 8).map((a, i) => <li key={i}>{a.text}</li>)}
          </ul>
        </div>
      </div>
    </>
  )
}

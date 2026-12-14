import { useProgress } from '../state/ProgressProvider.jsx'
import { EXPERIMENTS } from '../data/experiments.js'
import Assessment from '../components/Assessment.jsx'
import { Link } from 'react-router-dom'

export default function Progress() {
  const p = useProgress()
  const done = Object.keys(p.state.completed).length
  const percent = Math.round((done / EXPERIMENTS.length) * 100)
  const quizCount = Object.keys(p.state.quiz).length
  const avg = quizCount
    ? Math.round(
        Object.values(p.state.quiz).reduce((a, q) => a + (q.total ? (q.score / q.total) * 100 : 0), 0) / quizCount
      )
    : 0

  return (
    <>
      <h1>تقدمي والتقييم</h1>
      <p className="muted">متابعة التجارب المكتملة، نتائج الاختبارات، الشارات، واختبار سريع بأسئلة صح/خطأ وشامل.</p>

      <div className="grid grid-4" style={{ marginBottom: '1rem' }}>
        <div className="card">
          <small className="muted">تجارب مكتملة</small>
          <h2 style={{ margin: '0.2rem 0' }} className="num">{done} / {EXPERIMENTS.length}</h2>
          <div className="progress-bar"><div style={{ width: `${percent}%` }} /></div>
        </div>
        <div className="card">
          <small className="muted">اختبارات تجارب</small>
          <h2 style={{ margin: '0.2rem 0' }}>{quizCount}</h2>
        </div>
        <div className="card">
          <small className="muted">متوسط الدرجات</small>
          <h2 style={{ margin: '0.2rem 0' }}>{avg}%</h2>
        </div>
        <div className="card">
          <small className="muted">الشارات</small>
          <h2 style={{ margin: '0.2rem 0' }} className="num">{p.badges.length} / {p.allBadges.length}</h2>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '1rem' }}>
        <h3>الشارات</h3>
        <div className="row wrap">
          {p.allBadges.map((b) => {
            const earned = p.badges.some((x) => x.id === b.id)
            return (
              <span key={b.id} className={`badge ${earned ? 'earned' : ''}`} title={`${b.need} تجارب`}>
                <span>{b.icon}</span> {b.ar}
              </span>
            )
          })}
        </div>
      </div>

      <div className="card" style={{ marginBottom: '1rem' }}>
        <div className="row between">
          <h3 style={{ margin: 0 }}>التجارب</h3>
          <Link className="btn btn-sm" to="/experiments">كل التجارب</Link>
        </div>
        <div className="stack" style={{ marginTop: '0.6rem' }}>
          {EXPERIMENTS.map((e) => {
            const c = p.state.completed[e.id]
            const q = p.state.quiz[e.id]
            return (
              <div key={e.id} className="row between progress-row">
                <Link to={`/experiments/${e.id}`} style={{ color: 'inherit' }}>{e.title}</Link>
                <span className="row" style={{ gap: '0.4rem' }}>
                  {q && <span className="pill num">{q.score}/{q.total}</span>}
                  <span className={`pill ${c ? 'pill-green' : ''}`}>{c ? 'خلصتها' : 'لسه'}</span>
                </span>
              </div>
            )
          })}
        </div>
      </div>

      <div className="card">
        <h3>اختبار سريع</h3>
        <Assessment onScore={(score, total, mode) => p.log(`اختبار ${mode === 'tf' ? 'صح/خطأ' : 'شامل'}: ${score}/${total}`)} />
      </div>
    </>
  )
}

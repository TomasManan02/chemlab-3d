import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { EXPERIMENTS } from '../data/experiments.js'
import { useProgress } from '../state/ProgressProvider.jsx'

export default function Experiments() {
  const [stage, setStage] = useState('all')
  const [difficulty, setDifficulty] = useState('all')
  const [q, setQ] = useState('')
  const p = useProgress()

  const list = useMemo(
    () =>
      EXPERIMENTS.filter(
        (e) =>
          (stage === 'all' || e.stage === stage) &&
          (difficulty === 'all' || e.difficulty === difficulty) &&
          (q.trim() === '' || e.title.includes(q) || e.en.toLowerCase().includes(q.toLowerCase()))
      ),
    [stage, difficulty, q]
  )

  return (
    <>
      <h1>مكتبة التجارب</h1>
      <p className="muted">
        كل تجربة بتتنفذ بإيدك جوه المعمل 3D: بتفتحها، تمشي للطاولة، وتعمل الخطوات بنفسك. الخطوات بتتعلّم عليها لما تتنفذ فعلًا.
      </p>
      <div className="filters">
        <button className={stage === 'all' ? 'active' : ''} onClick={() => setStage('all')}>كل المراحل</button>
        <button className={stage === 'prep' ? 'active' : ''} onClick={() => setStage('prep')}>إعدادي</button>
        <button className={stage === 'sec' ? 'active' : ''} onClick={() => setStage('sec')}>ثانوي</button>
        <button className={difficulty === 'all' ? 'active' : ''} onClick={() => setDifficulty('all')}>كل المستويات</button>
        <button className={difficulty === 'مبتدئ' ? 'active' : ''} onClick={() => setDifficulty('مبتدئ')}>مبتدئ</button>
        <button className={difficulty === 'متوسط' ? 'active' : ''} onClick={() => setDifficulty('متوسط')}>متوسط</button>
        <button className={difficulty === 'متقدم' ? 'active' : ''} onClick={() => setDifficulty('متقدم')}>متقدم</button>
      </div>
      <input
        type="search"
        placeholder="دوّر على تجربة بالعربي أو بالإنجليزي…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        style={{ marginBottom: '1rem' }}
      />

      <div className="grid grid-3">
        {list.map((e) => (
          <Link key={e.id} to={`/experiments/${e.id}`} className="card" style={{ color: 'inherit' }}>
            <div className="row between">
              <span className="pill">{e.topic}</span>
              <span className={`pill ${e.ready === false ? 'pill-amber' : 'pill-green'}`}>
                {e.ready === false ? 'قيد الإنشاء' : e.difficulty}
              </span>
            </div>
            <h3 style={{ marginTop: '0.5rem', fontSize: '1.05rem' }}>{e.title}</h3>
            <small className="muted" style={{ display: 'block', marginBottom: '0.4rem' }}>{e.en}</small>
            <p className="muted" style={{ fontSize: '0.85rem', marginBottom: 0 }}>{e.objective}</p>
            <div className="row" style={{ marginTop: '0.6rem' }}>
              <small className="muted">{e.grade}</small>
              {p.state.completed[e.id] && <span className="pill pill-green">خلصتها</span>}
            </div>
          </Link>
        ))}
      </div>
      {list.length === 0 && <p className="muted">مفيش تجربة بالفلتر ده.</p>}
    </>
  )
}

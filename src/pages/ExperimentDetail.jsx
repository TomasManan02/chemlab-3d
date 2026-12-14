import { Link, useNavigate, useParams } from 'react-router-dom'
import { EXPERIMENTS } from '../data/experiments.js'
import { useProgress } from '../state/ProgressProvider.jsx'
import Quiz from '../components/Quiz.jsx'
import Bench2D from '../components/Bench2D.jsx'

export default function ExperimentDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const progress = useProgress()
  const exp = EXPERIMENTS.find((e) => e.id === id)

  if (!exp) {
    return (
      <div className="card">
        <h2>التجربة مش موجودة</h2>
        <Link className="btn" to="/experiments">رجوع لمكتبة التجارب</Link>
      </div>
    )
  }

  const ready = true
  const done = progress.state.completed[exp.id]
  const quizResult = progress.state.quiz[exp.id]

  const startInLab = () => navigate('/lab')

  const saveReport = () => {
    progress.addReport({
      title: exp.title,
      objective: exp.objective,
      equipment: exp.equipment.join('، '),
      chemicals: exp.chemicals.join('، '),
      procedure: exp.steps.map((s, i) => `${i + 1}. ${s.text}`).join('\n'),
      observations: exp.observations.join('\n'),
      measurements: '',
      result: exp.equation,
      conclusion: exp.explanation,
    })
    navigate('/notebook')
  }

  return (
    <>
      <Link to="/experiments" className="muted">← كل التجارب</Link>
      <div className="row between" style={{ marginTop: '0.5rem' }}>
        <div>
          <h1 style={{ marginBottom: '0.2rem' }}>{exp.title}</h1>
          <small className="muted">{exp.en}</small>
        </div>
        <div className="row">
          <span className="pill">{exp.grade}</span>
          <span className="pill">{exp.topic}</span>
          <span className={`pill ${ready ? 'pill-green' : 'pill-amber'}`}>{ready ? exp.difficulty : 'قيد الإنشاء'}</span>
          {done && <span className="pill pill-green">خلصتها</span>}
        </div>
      </div>

      <div className="grid grid-2" style={{ marginTop: '1rem' }}>
        <div className="card">
          <h3>الهدف العلمي</h3>
          <p style={{ marginBottom: '0.6rem' }}>{exp.objective}</p>
          <h3>الشرح النظري</h3>
          <p className="muted" style={{ marginBottom: 0 }}>{exp.theory}</p>
        </div>
        <div className="card">
          <h3>الأدوات المطلوبة</h3>
          <ul className="list muted" style={{ fontSize: '0.9rem' }}>
            {exp.equipment.map((x) => <li key={x}>{x}</li>)}
          </ul>
          <h3 style={{ marginTop: '0.6rem' }}>المواد الكيميائية</h3>
          <ul className="list muted" style={{ fontSize: '0.9rem' }}>
            {exp.chemicals.map((x) => <li key={x}>{x}</li>)}
          </ul>
          <h3 style={{ marginTop: '0.6rem' }}>احتياطات السلامة</h3>
          <ul className="list" style={{ fontSize: '0.9rem', color: 'var(--amber)' }}>
            {exp.safety.map((x) => <li key={x}>{x}</li>)}
          </ul>
        </div>
      </div>

      <div className="card" style={{ marginTop: '1rem' }}>
        <div className="row between wrap">
          <h3 style={{ margin: 0 }}>المحاكاة التفاعلية</h3>
          <span className="pill">نفّذ الخطوات بنفسك واتعلّم عليها</span>
        </div>
        <div style={{ marginTop: '0.8rem' }}>
          <Bench2D steps={exp.steps} />
        </div>
        <div className="eq" style={{ marginTop: '0.7rem' }}>{exp.equation}</div>
      </div>

      <div className="card" style={{ marginTop: '1rem' }}>
        <h3>خطوات التنفيذ بالتفصيل</h3>
        <ol className="list" style={{ marginTop: '0.4rem' }}>
          {exp.steps.map((s, i) => <li key={i}>{s.text}</li>)}
        </ol>
      </div>

      <div className="grid grid-2" style={{ marginTop: '1rem' }}>
        <div className="card">
          <h3>الملاحظات المتوقعة</h3>
          <ul className="list muted" style={{ fontSize: '0.9rem' }}>
            {exp.observations.map((o, i) => <li key={i}>{o}</li>)}
          </ul>
        </div>
        <div className="card">
          <h3>التفسير العلمي</h3>
          <p className="muted" style={{ marginBottom: 0 }}>{exp.explanation}</p>
        </div>
      </div>

      <div className="card" style={{ marginTop: '1rem' }}>
        <div className="row between">
          <h3 style={{ margin: 0 }}>اختبار بعد التجربة</h3>
          {quizResult && <span className="pill pill-green">آخر نتيجة: <span className="num">{quizResult.score}/{quizResult.total}</span></span>}
        </div>
        <div style={{ marginTop: '0.6rem' }}>
          <Quiz
            questions={exp.quiz}
            onFinish={(score, total) => {
              progress.saveQuiz(exp.id, score, total)
              if (score === total) progress.completeExperiment(exp.id, score)
            }}
          />
        </div>
        <div className="row" style={{ marginTop: '0.8rem' }}>
          <button className="btn" onClick={saveReport}>احفظ تقرير في الدفتر</button>
          <Link className="btn btn-ghost" to="/lab">افتح المعمل الحر</Link>
        </div>
      </div>
    </>
  )
}

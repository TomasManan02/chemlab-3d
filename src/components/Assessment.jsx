import { useMemo, useState } from 'react'
import { TRUE_FALSE } from '../data/assessment.js'
import { EXPERIMENTS } from '../data/experiments.js'

function buildMixed() {
  const mcq = EXPERIMENTS.slice(0, 8).map((e) => ({
    q: e.quiz[0].q,
    options: e.quiz[0].options,
    answer: e.quiz[0].answer,
    why: e.objective,
  }))
  const tf = TRUE_FALSE.slice(0, 6).map((t) => ({
    q: t.q,
    options: ['صح', 'خطأ'],
    answer: t.a ? 0 : 1,
    why: t.why,
  }))
  return [...mcq, ...tf]
}

export default function Assessment({ onScore }) {
  const [mode, setMode] = useState('tf')
  const [answers, setAnswers] = useState({})
  const questions = useMemo(() => (mode === 'tf' ? TRUE_FALSE.map((t) => ({ q: t.q, options: ['صح', 'خطأ'], answer: t.a ? 0 : 1, why: t.why })) : buildMixed()), [mode])

  const answered = Object.keys(answers).length
  const score = questions.reduce((acc, q, i) => acc + (answers[i] === q.answer ? 1 : 0), 0)

  const choose = (i, oi) => {
    if (answers[i] != null) return
    const next = { ...answers, [i]: oi }
    setAnswers(next)
    if (Object.keys(next).length === questions.length) {
      const finalScore = questions.reduce((acc, q, k) => acc + (next[k] === q.answer ? 1 : 0), 0)
      if (onScore) onScore(finalScore, questions.length, mode)
    }
  }

  const restart = () => { setAnswers({}); setMode(mode) }

  return (
    <div>
      <div className="row between wrap">
        <div className="row wrap">
          <button className={`btn btn-sm ${mode === 'tf' ? 'btn-primary' : ''}`} onClick={() => { setMode('tf'); setAnswers({}) }}>صح / خطأ</button>
          <button className={`btn btn-sm ${mode === 'mixed' ? 'btn-primary' : ''}`} onClick={() => { setMode('mixed'); setAnswers({}) }}>اختبار شامل</button>
        </div>
        <span className="pill">النتيجة: <span className="num">{score} / {questions.length}</span></span>
      </div>

      <div className="progress-bar" style={{ margin: '0.6rem 0' }}>
        <div style={{ width: `${(answered / questions.length) * 100}%` }} />
      </div>

      <div className="stack">
        {questions.map((q, i) => (
          <div className="card quiz-q" key={i} style={{ padding: '0.8rem' }}>
            <strong style={{ fontSize: '0.92rem' }}>{i + 1}. {q.q}</strong>
            <div className="row wrap" style={{ marginTop: '0.5rem' }}>
              {q.options.map((opt, oi) => {
                let cls = 'quiz-opt'
                if (answers[i] != null) {
                  if (oi === q.answer) cls += ' correct'
                  else if (answers[i] === oi) cls += ' wrong'
                }
                return (
                  <button key={oi} className={cls} disabled={answers[i] != null} onClick={() => choose(i, oi)}>{opt}</button>
                )
              })}
            </div>
            {answers[i] != null && (
              <div className={`feedback ${answers[i] === q.answer ? 'good' : 'bad'}`}>
                {answers[i] === q.answer ? 'إجابة صح.' : 'إجابة غلط.'} {q.why}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="row" style={{ marginTop: '0.8rem' }}>
        <button className="btn" onClick={restart}>ابدأ من جديد</button>
      </div>
    </div>
  )
}

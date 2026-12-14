import { useState } from 'react'

export default function Quiz({ questions, onFinish }) {
  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const score = questions.reduce((a, q, i) => a + (answers[i] === q.answer ? 1 : 0), 0)

  return (
    <div>
      {questions.map((q, i) => (
        <div className="quiz-q" key={i}>
          <strong style={{ fontSize: '0.92rem' }}>{i + 1}. {q.q}</strong>
          <div style={{ marginTop: '0.5rem' }}>
            {q.options.map((opt, oi) => {
              let cls = 'quiz-opt'
              if (submitted) {
                if (oi === q.answer) cls += ' correct'
                else if (answers[i] === oi) cls += ' wrong'
              }
              return (
                <button
                  key={oi}
                  className={cls}
                  disabled={submitted}
                  onClick={() => setAnswers((a) => ({ ...a, [i]: oi }))}
                >
                  {opt}
                </button>
              )
            })}
          </div>
        </div>
      ))}
      {!submitted ? (
        <button
          className="btn btn-primary"
          disabled={Object.keys(answers).length < questions.length}
          onClick={() => {
            setSubmitted(true)
            if (onFinish) onFinish(score, questions.length)
          }}
        >
          صحّح الإجابات
        </button>
      ) : (
        <div className="card" style={{ marginTop: '0.6rem' }}>
          <strong>نتيجتك: <span className="num">{score} / {questions.length}</span></strong>
          <p className="muted" style={{ marginBottom: 0, fontSize: '0.88rem' }}>
            {score === questions.length ? 'ممتاز! فاهم التجربة كويس.' : 'راجع الشرح فوق وجرب تاني.'}
          </p>
        </div>
      )}
    </div>
  )
}

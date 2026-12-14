import { useState } from 'react'
import Quiz from '../components/Quiz.jsx'

const HAZARDS = [
  { icon: '☠️', ar: 'سام', text: 'مادة سامة لو اتشربت أو اتنفست.' },
  { icon: '🔥', ar: 'قابل للاشتعال', text: 'بيشتعل مع شرارة أو حرارة.' },
  { icon: '🧪', ar: 'أكال', text: 'بيحرق الجلد أو المعدن (أحماض وقواعد قوية).' },
  { icon: '💥', ar: 'مؤكسد', text: 'بيزود الاشتعال أو بيفجّر مع مواد تانية.' },
  { icon: '💨', ar: 'غاز مضغوط', text: 'أسطوانة تحت ضغط: ممكن تطلع بسرعة.' },
  { icon: '🌡️', ar: 'مهيّج', text: 'بيهيّج الجلد أو العين أو الجهاز التنفسي.' },
  { icon: '🌍', ar: 'خطر بيئي', text: 'سام للكائنات المائية.' },
]

const RULES = [
  'نظارة واقية وجوانتي وبالطو قبل أي تجربة.',
  'ممنوع الأكل أو الشرب أو لمس الوش داخل المعمل.',
  'اقرأ بطاقة المادة قبل ما تستخدمها.',
  'التفاعلات اللي بتنتج غازات خطرة تتم داخل دولاب الغازات فقط.',
  'لا تخلط مواد عشوائيًا عشان تشوف إيه هيحصل.',
  'اسأل المدرس لو مش متأكد، والملاحظة الغريبة تُبلَّغ فورًا.',
  'نظّف مكانك وتخلص من الفضلات في الحاوية المخصصة.',
]

const SCENARIOS = [
  {
    q: 'دخل حمض في عينك بالغلط. أول حاجة تعملها إيه؟',
    options: ['أروح لغسالة العين وأغسل ١٥ دقيقة وأطلب مساعدة', 'أفرك عيني بإيدي', 'أستنى لحد ما الدنيا تظبط'],
    answer: 0,
    why: 'الغسل الفوري بماء جاري ١٥ دقيقة هو الإسعاف الأولي الصحيح، وبعدها إبلاغ المدرس.',
  },
  {
    q: 'انسكب محلول على الطاولة. تعمل إيه؟',
    options: ['أنبه المدرس وأستخدم مواد التنظيف المخصصة وقفازات', 'أمسحه بإيدي وبس', 'أسيب المكان لحد آخر اليوم'],
    answer: 0,
    why: 'الانسكاب بيتعامل معاه بمناديل ماصة أو مواد تنظيف مخصصة وبقفازات.',
  },
  {
    q: 'عايز تعمل تفاعل بينتج غاز. تعمل إيه؟',
    options: ['أشغّل دولاب الغازات وأعمل التجربة جواه', 'أعملها على الطاولة عادي', 'أعملها في البيت'],
    answer: 0,
    why: 'الغازات والأبخرة الضارة تتحصر جوه دولاب الغازات بشفط شغال.',
  },
]

export default function Safety() {
  const [answers, setAnswers] = useState({})
  const [shown, setShown] = useState(false)

  return (
    <>
      <h1>مركز السلامة</h1>
      <p className="muted">السلامة جزء من التجربة مش حاجة منفصلة. راجع القواعد دي قبل أي تجربة في المعمل.</p>

      <div className="section-head"><h2>رموز الخطر</h2></div>
      <div className="grid grid-3">
        {HAZARDS.map((h) => (
          <div className="card" key={h.ar}>
            <div style={{ fontSize: '1.6rem' }}>{h.icon}</div>
            <h3 style={{ marginBottom: '0.2rem' }}>{h.ar}</h3>
            <p className="muted" style={{ fontSize: '0.88rem', marginBottom: 0 }}>{h.text}</p>
          </div>
        ))}
      </div>

      <div className="section-head"><h2>قواعد المعمل</h2></div>
      <div className="card">
        <ol className="list" style={{ fontSize: '0.92rem' }}>
          {RULES.map((r) => <li key={r}>{r}</li>)}
        </ol>
      </div>

      <div className="section-head"><h2>سيناريوهات طوارئ</h2></div>
      <div className="stack">
        {SCENARIOS.map((s, i) => {
          const chosen = answers[i]
          return (
            <div className="card" key={i}>
              <strong>{i + 1}. {s.q}</strong>
              <div style={{ marginTop: '0.5rem' }}>
                {s.options.map((o, oi) => {
                  let cls = 'quiz-opt'
                  if (shown) {
                    if (oi === s.answer) cls += ' correct'
                    else if (chosen === oi) cls += ' wrong'
                  }
                  return (
                    <button key={oi} className={cls} disabled={shown} onClick={() => setAnswers({ ...answers, [i]: oi })}>{o}</button>
                  )
                })}
              </div>
              {shown && <small style={{ color: 'var(--green)' }}>السبب: {s.why}</small>}
            </div>
          )
        })}
      </div>
      <div className="row" style={{ marginTop: '0.8rem' }}>
        <button className="btn btn-primary" disabled={Object.keys(answers).length < SCENARIOS.length} onClick={() => setShown(true)}>صحّح</button>
        <button className="btn btn-ghost" onClick={() => { setAnswers({}); setShown(false) }}>إعادة</button>
      </div>

      <div className="section-head"><h2>اختبار سلامة سريع</h2></div>
      <div className="card">
        <Quiz
          questions={[
            { q: 'التفاعل اللي بينتج هيدروجين يتم فين؟', options: ['دولاب الغازات', 'أي طاولة', 'الحوض'], answer: 0 },
            { q: 'قبل ما تستخدم مادة لازم تعرف إيه؟', options: ['بطاقة السلامة والتخزين', 'سعرها', 'لون الزجاجة بس'], answer: 0 },
            { q: 'الفضلات الكيميائية تترمى فين؟', options: ['حاوية النفايات الكيميائية المخصصة', 'الحوض', 'سلة المهملات العادية'], answer: 0 },
          ]}
        />
      </div>
    </>
  )
}

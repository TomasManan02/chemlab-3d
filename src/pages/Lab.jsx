import { Link } from 'react-router-dom'
import Bench2D from '../components/Bench2D.jsx'
import { useLab } from '../state/LabProvider.jsx'
import { CONTAINER_TYPES, describeContainer } from '../simulation/engine.js'

export default function Lab() {
  const { lab, ...actions } = useLab()

  return (
    <>
      <div className="row between wrap">
        <div>
          <h1>المعمل الافتراضي</h1>
          <p className="muted" style={{ marginBottom: 0 }}>
            بنش تجريبي تفاعلي: اختار إناء، ضيف مادة بالكمية اللي تحبها، سخّن، قيس، رشّح، وشوف النتيجة على الإناء وفي سجل التفاعلات.
          </p>
        </div>
        <div className="row wrap">
          <Link className="btn btn-ghost btn-sm" to="/experiments">التجارب الإرشادية</Link>
          <Link className="btn btn-ghost btn-sm" to="/reactions">محاكي التفاعلات</Link>
          <button className="btn btn-sm" onClick={() => actions.resetLab()}>إعادة ضبط</button>
        </div>
      </div>

      <div className="grid grid-2" style={{ marginTop: '1rem', alignItems: 'start' }}>
        <div className="card">
          <Bench2D />
        </div>
        <div className="stack">
          <div className="card">
            <h3>على الطاولة</h3>
            {lab.containers.length === 0 && <p className="muted" style={{ fontSize: '0.9rem' }}>مفيش حاجة على الطاولة. حط إناء من إيدك عشان تقدر تسكب منه أو فيه.</p>}
            {lab.containers.map((c) => (
              <div key={c.id} className="card" style={{ padding: '0.6rem', marginBottom: '0.5rem' }}>
                <strong>{CONTAINER_TYPES[c.kind].ar}</strong>
                <div className="muted" style={{ fontSize: '0.85rem' }}>{describeContainer(c)}</div>
                <div className="row" style={{ marginTop: '0.35rem' }}>
                  <button className="btn btn-sm" onClick={() => actions.pickUp(c.id)} disabled={!!lab.held}>خُد</button>
                  <button className="btn btn-sm" onClick={() => actions.pourInto(c.id)} disabled={!lab.held}>اسكب فيه</button>
                </div>
              </div>
            ))}
          </div>
          <div className="card">
            <h3>إزاي المحاكاة بتشتغل</h3>
            <ul className="list muted" style={{ fontSize: '0.88rem' }}>
              <li>كل تفاعل جاي من قاعدة علمية متحققة ومعادلة موزونة — مفيش نتائج مخترعة.</li>
              <li>لو الخليط ملوش قاعدة، المحاكاة بتقولك كده صريح بدل ما تطلّع نتيجة وهمية.</li>
              <li>التفاعلات اللي بتنتج غازات خطرة بتحتاج دولاب الغازات شغال.</li>
              <li>الكميات ودرجات الحرارة تعليمية ومبسطة، مش قياسات معملية دقيقة.</li>
            </ul>
          </div>
        </div>
      </div>
    </>
  )
}

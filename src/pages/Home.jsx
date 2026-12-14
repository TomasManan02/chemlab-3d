import { Link } from 'react-router-dom'
import PreviewCanvas from '../three/PreviewCanvas.jsx'
import { EXPERIMENTS } from '../data/experiments.js'
import { EQUIPMENT } from '../data/equipment.js'

const FEATURES = [
  { icon: '🚶', title: 'مشي بمنظور الشخص الأول', text: 'تدخل المعمل بنفسك: تمشي بـ WASD، تبص بالماوس، وتضغط E عشان تتفاعل مع أي حاجة قدامك.' },
  { icon: '🧫', title: 'أدوات حقيقية بتستخدمها', text: 'كاسات ودوارق وأنابيب اختبار تمسكها بإيدك، تسكب فيها، تحطها على الطاولة، وتسخّنها على الموقد.' },
  { icon: '⚗️', title: 'محرك تفاعلات بقواعد', text: 'كل تفاعل مبني على قاعدة علمية متحققة ومعادلة موزونة. أي خليط غير مدعوم بيتقالك عليه بصراحة.' },
  { icon: '🌬️', title: 'سلامة مش نظرية', text: 'دولاب الغازات لازم يبقى شغال للتفاعلات اللي بتنتج غازات خطرة، ومحطة غسل العين وطفاية الحريق في مكانهم.' },
  { icon: '📏', title: 'قياسات حقيقية', text: 'تقيس pH بجهاز القياس، والكتلة بالميزان، والحجم من الإناء، ودرجة الحرارة بعد التسخين.' },
  { icon: '💾', title: 'دفتر تجارب', text: 'كل تجربة تعملها تقدر تحفظها في دفتر: الهدف، الملاحظات، القياسات، والنتيجة، مع اختبار قصير.' },
]

export default function Home() {
  return (
    <>
      <section className="hero">
        <PreviewCanvas />
        <div className="hero-overlay">
          <span className="pill" style={{ marginBottom: '0.8rem', alignSelf: 'flex-start' }}>
            معمل كيمياء افتراضي 3D — بالعربي
          </span>
          <h1>ادخل معمل كيمياء حقيقي، بإيدك وأنت واقف جواه</h1>
          <p className="lead">
            ChemLab 3D معمل كيميائي افتراضي بمنظور الشخص الأول: تمشي بين طاولات المعمل، تمسك الكأس، تسكب المحلول، تسخّن، تقيس،
            وتشوف التفاعل بيحصل قدامك. مبني لطلاب الإعدادي والثانوي في مصر، بالعربي بالكامل.
          </p>
          <div className="hero-actions">
            <Link className="btn btn-primary" to="/lab">ادخل المعمل</Link>
            <Link className="btn" to="/experiments">استكشف التجارب</Link>
          </div>
          <div className="row" style={{ marginTop: '1.1rem', gap: '1.4rem' }}>
            <span className="muted"><strong style={{ color: 'var(--cyan)' }}>{EXPERIMENTS.length}</strong> تجربة إرشادية</span>
            <span className="muted"><strong style={{ color: 'var(--cyan)' }}>{EQUIPMENT.length}</strong> أداة معملية</span>
            <span className="muted"><strong style={{ color: 'var(--cyan)' }}>118</strong> عنصر في الجدول الدوري</span>
          </div>
        </div>
      </section>

      <div className="section-head">
        <h2>إيه اللي بيميزه؟</h2>
        <Link to="/dashboard" className="muted">لوحة الطالب ←</Link>
      </div>
      <div className="grid grid-3">
        {FEATURES.map((f) => (
          <div className="card" key={f.title}>
            <div className="feature-icon">{f.icon}</div>
            <h3>{f.title}</h3>
            <p className="muted" style={{ fontSize: '0.9rem', marginBottom: 0 }}>{f.text}</p>
          </div>
        ))}
      </div>

      <div className="section-head">
        <h2>تجارب جاهزة تمشي فيها خطوة خطوة</h2>
        <Link to="/experiments" className="muted">كل التجارب ←</Link>
      </div>
      <div className="grid grid-3">
        {EXPERIMENTS.slice(0, 6).map((e) => (
          <Link className="card" key={e.id} to={`/experiments/${e.id}`} style={{ color: 'inherit' }}>
            <span className="pill">{e.topic}</span>
            <h3 style={{ marginTop: '0.5rem' }}>{e.title}</h3>
            <p className="muted" style={{ fontSize: '0.85rem', marginBottom: 0 }}>{e.objective}</p>
          </Link>
        ))}
      </div>

      <div className="section-head">
        <h2>فايدة تعليمية حقيقية</h2>
      </div>
      <div className="grid grid-2">
        <div className="card">
          <h3>بتتعلم إزاي؟</h3>
          <ul className="list muted" style={{ fontSize: '0.92rem' }}>
            <li>بتعمل الخطوة بنفسك في المعمل، والخطوة بتتعلّم عليها لما تتنفذ فعلًا.</li>
            <li>كل تفاعل بيطلع بمعادلته الموزونة وملاحظاته وتفسيره العلمي.</li>
            <li>الأسئلة بعد التجربة بتثبت الفهم، مش مجرد حفظ.</li>
            <li>أي خليط مالهوش قاعدة متحققة، المحاكاة بتقولك إنها مش عارفة بدل ما تخترع نتيجة.</li>
          </ul>
        </div>
        <div className="card">
          <h3>حدود المحاكاة (بصراحة)</h3>
          <ul className="list muted" style={{ fontSize: '0.92rem' }}>
            <li>المحرك بيفترض كميات متكافئة لما التفاعل يحصل، فمش بيحسب الزيادة والنقصان بدقة.</li>
            <li>الألوان والأشكال تقريب بصري تعليمي، مش قياس طيفي حقيقي.</li>
            <li>المحاكاة مش بديل عن التدريب في معمل حقيقي بإشراف مدرس.</li>
          </ul>
        </div>
      </div>
    </>
  )
}

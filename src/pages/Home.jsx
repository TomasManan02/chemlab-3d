import { Link } from 'react-router-dom'
import { EXPERIMENTS } from '../data/experiments.js'
import { EQUIPMENT } from '../data/equipment.js'
import { RULES } from '../simulation/reactions.js'
import { MOLECULES } from '../data/molecules.js'

const FEATURES = [
  { icon: '🧪', title: 'معمل تفاعلي على الشاشة', text: 'تختار إناء، تضيف مادة بالكمية اللي تحبها، تسخّن وتقيس وترشّح، وتشوف اللون والفقاعات والراسب على رسم الإناء.' },
  { icon: '⚖️', title: 'تفاعلات بقواعد متحققة', text: 'كل نتيجة جاية من قاعدة علمية بمعادلة موزونة. أي خليط غير مدعوم بيتقالك عليه بصراحة بدل نتيجة مخترعة.' },
  { icon: '📊', title: 'محاكي بأرقامك', text: 'تحدد الكمية والتركيز وتشوف تغيّر الحرارة وpH والغاز والراسب، مع تفسير علمي لكل خطوة.' },
  { icon: '🧬', title: 'بنية الجزيئات', text: 'نماذج قابلة للتدوير والتكبير للماء وثاني أكسيد الكربون والأمونيا والميثان وغيرها، بزوايا الروابط الحقيقية.' },
  { icon: '📋', title: '١٦ تجربة بخطوات', text: 'هدف، مواد، شرح، سلامة، خطوات بتتعلّم لوحدها لما تنفذها، ملاحظات، معادلة، واختبار قصير.' },
  { icon: '🏅', title: 'تقييم وشارات', text: 'اختبارات صح/خطأ وشاملة بتصحيح فوري، درجات، شارات، وتقدم بيتحفظ على جهازك.' },
]

function BenchArt() {
  return (
    <svg viewBox="0 0 420 300" className="hero-art" role="img" aria-label="رسم توضيحي لمعمل كيمياء ثنائي الأبعاد">
      <defs>
        <linearGradient id="heroLiq" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.8" />
        </linearGradient>
      </defs>
      <rect x="20" y="235" width="380" height="12" rx="6" fill="#1e3a5f" />
      <path d="M70 95 L70 215 Q70 228 84 228 L156 228 Q170 228 170 215 L170 95" fill="rgba(223,243,255,0.08)" stroke="#7dd3fc" strokeWidth="3" />
      <path d="M74 160 L74 214 Q74 224 84 224 L156 224 Q166 224 166 214 L166 160 Z" fill="url(#heroLiq)" />
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={92 + i * 20} cy={196 - (i % 2) * 12} r={4 + (i % 3)} fill="#e0f2fe" opacity="0.8" className="bub" style={{ animationDelay: `${i * 0.4}s` }} />
      ))}
      <path d="M250 60 L250 92 L214 200 Q210 216 226 216 L316 216 Q332 216 328 200 L292 92 L292 60 Z" fill="rgba(223,243,255,0.08)" stroke="#7dd3fc" strokeWidth="3" />
      <path d="M226 168 Q270 158 314 168 L326 204 Q328 212 316 212 L226 212 Q214 212 216 204 Z" fill="#f472b6" opacity="0.45" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={330 + i * 20} y={130 + i * 10} width="12" height="90" rx="6" fill="rgba(223,243,255,0.08)" stroke="#7dd3fc" strokeWidth="2" />
          <rect x={331 + i * 20} y={180 + i * 10} width="10" height="38" rx="5" fill={['#facc15', '#38bdf8', '#a3e635'][i]} opacity="0.75" />
        </g>
      ))}
      <text x="210" y="272" textAnchor="middle" fontSize="13" fill="#94a3b8">لون، غاز، راسب، حرارة — كلها من قواعد متحققة</text>
    </svg>
  )
}

export default function Home() {
  return (
    <>
      <section className="hero hero-2d">
        <div className="hero-grid">
          <div>
            <span className="pill" style={{ marginBottom: '0.8rem' }}>معمل كيمياء افتراضي تفاعلي — بالعربي</span>
            <h1>معمل كيمياء كامل على الشاشة، بخطوات بتفهمها</h1>
            <p className="lead">
              ChemLab تطبيق تعليمي تفاعلي لطلاب الإعدادي والثانوي في مصر: تختار المواد والكميات، تشوف التفاعل بيحصل على رسم
              المعمل، وتقرأ المعادلة الموزونة والتفسير العلمي. خفيف وسريع على أي جهاز.
            </p>
            <div className="hero-actions">
              <Link className="btn btn-primary" to="/lab">افتح المعمل</Link>
              <Link className="btn" to="/experiments">ابدأ بتجربة</Link>
              <Link className="btn btn-ghost" to="/reactions">محاكي التفاعلات</Link>
            </div>
            <div className="row wrap" style={{ marginTop: '1.1rem', gap: '1.2rem' }}>
              <span className="muted"><strong style={{ color: 'var(--cyan)' }}>{EXPERIMENTS.length}</strong> تجربة إرشادية</span>
              <span className="muted"><strong style={{ color: 'var(--cyan)' }}>{RULES.length}</strong> قاعدة تفاعل متحققة</span>
              <span className="muted"><strong style={{ color: 'var(--cyan)' }}>{EQUIPMENT.length}</strong> أداة معملية</span>
              <span className="muted"><strong style={{ color: 'var(--cyan)' }}>118</strong> عنصر</span>
              <span className="muted"><strong style={{ color: 'var(--cyan)' }}>{MOLECULES.length}</strong> جزيء</span>
            </div>
          </div>
          <div className="hero-art-wrap"><BenchArt /></div>
        </div>
      </section>

      <section style={{ marginTop: '1.6rem' }}>
        <div className="grid grid-3">
          {FEATURES.map((f) => (
            <div className="card" key={f.title}>
              <div style={{ fontSize: '1.6rem' }}>{f.icon}</div>
              <h3 style={{ margin: '0.4rem 0 0.3rem' }}>{f.title}</h3>
              <p className="muted" style={{ fontSize: '0.9rem', marginBottom: 0 }}>{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="card" style={{ marginTop: '1.4rem' }}>
        <div className="row between wrap">
          <div>
            <h2 style={{ marginBottom: '0.3rem' }}>ابدأ من هنا</h2>
            <p className="muted" style={{ marginBottom: 0 }}>أربع خطوات: جرّب في المعمل، نفّذ تجربة، راجع الجدول الدوري، واختبر نفسك.</p>
          </div>
          <div className="row wrap">
            <Link className="btn btn-primary btn-sm" to="/lab">المعمل</Link>
            <Link className="btn btn-sm" to="/periodic-table">الجدول الدوري</Link>
            <Link className="btn btn-sm" to="/library">المكتبة</Link>
            <Link className="btn btn-sm" to="/progress">اختبر نفسك</Link>
          </div>
        </div>
      </section>
    </>
  )
}

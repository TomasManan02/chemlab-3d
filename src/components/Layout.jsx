import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'

const LINKS = [
  { to: '/', label: 'الرئيسية', end: true },
  { to: '/lab', label: 'المعمل 3D' },
  { to: '/experiments', label: 'التجارب' },
  { to: '/periodic-table', label: 'الجدول الدوري' },
  { to: '/molecules', label: 'بناء الجزيئات' },
  { to: '/equipment', label: 'الأدوات' },
  { to: '/chemicals', label: 'المواد' },
  { to: '/safety', label: 'السلامة' },
  { to: '/notebook', label: 'دفتر التجارب' },
  { to: '/assistant', label: 'المساعد' },
  { to: '/dashboard', label: 'لوحة الطالب' },
  { to: '/progress', label: 'تقدمي' },
  { to: '/teacher', label: 'المدرس' },
]

export default function Layout() {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="site-header">
        <div className="container header-inner">
          <NavLink to="/" className="brand" onClick={() => setOpen(false)}>
            <span className="brand-mark">⚗</span>
            <span>
              ChemLab 3D
              <small>المعمل الكيميائي الافتراضي</small>
            </span>
          </NavLink>
          <button className="nav-toggle" onClick={() => setOpen((v) => !v)} aria-label="القائمة">
            ☰
          </button>
          <nav className={`nav ${open ? 'open' : ''}`}>
            {LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} onClick={() => setOpen(false)}>
                {l.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="page" style={{ flex: 1 }}>
        <div className="container">
          <Outlet />
        </div>
      </main>
      <footer className="footer">
        <div className="container">
          <strong>ChemLab 3D</strong> — معمل كيمياء افتراضي ثلاثي الأبعاد لطلاب الإعدادي والثانوي في مصر.
          <div style={{ marginTop: '0.4rem' }}>
            المحاكاة تعليمية: بتحسب التفاعلات من قواعد علمية متحققة، لكنها مش بديل عن التدريب في معمل حقيقي. النتائج الكمية مبسطة.
          </div>
        </div>
      </footer>
    </div>
  )
}

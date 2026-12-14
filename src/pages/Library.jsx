import { useState } from 'react'
import Equipment from './Equipment.jsx'
import Chemicals from './Chemicals.jsx'
import { FORMULAS, DEFINITIONS, LAWS } from '../data/library.js'

const TABS = [
  { id: 'equipment', ar: 'الأدوات' },
  { id: 'chemicals', ar: 'المواد' },
  { id: 'formulas', ar: 'الصيغ' },
  { id: 'definitions', ar: 'التعريفات' },
  { id: 'laws', ar: 'القوانين' },
]

export default function Library() {
  const [tab, setTab] = useState('equipment')

  return (
    <>
      <h1>مكتبة الكيمياء</h1>
      <p className="muted">
        مرجع سريع للأدوات والمواد والصيغ والتعريفات والقوانين اللي بتقابلك في المنهج وفي التجارب.
      </p>

      <div className="filters">
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? 'active' : ''} onClick={() => setTab(t.id)}>{t.ar}</button>
        ))}
      </div>

      {tab === 'equipment' && <Equipment embedded />}
      {tab === 'chemicals' && <Chemicals embedded />}

      {tab === 'formulas' && (
        <div className="grid grid-2">
          {FORMULAS.map((f) => (
            <div className="card" key={f.f}>
              <div className="row between">
                <strong>{f.ar}</strong>
                <small className="muted" style={{ direction: 'ltr' }}>{f.en}</small>
              </div>
              <div className="eq" style={{ marginTop: '0.5rem' }}>{f.f}</div>
              <p className="muted" style={{ fontSize: '0.86rem', margin: '0.4rem 0 0' }}>{f.note}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'definitions' && (
        <div className="grid grid-2">
          {DEFINITIONS.map((d) => (
            <div className="card" key={d.ar}>
              <div className="row between">
                <strong>{d.ar}</strong>
                <small className="muted" style={{ direction: 'ltr' }}>{d.en}</small>
              </div>
              <p className="muted" style={{ fontSize: '0.88rem', margin: '0.35rem 0 0' }}>{d.d}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'laws' && (
        <div className="grid grid-2">
          {LAWS.map((l) => (
            <div className="card" key={l.ar}>
              <div className="row between">
                <strong>{l.ar}</strong>
                <small className="muted" style={{ direction: 'ltr' }}>{l.en}</small>
              </div>
              <p style={{ fontSize: '0.9rem', margin: '0.4rem 0 0.25rem' }}>{l.d}</p>
              <p className="muted" style={{ fontSize: '0.85rem', margin: 0 }}>{l.why}</p>
            </div>
          ))}
        </div>
      )}
    </>
  )
}

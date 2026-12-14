import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLab } from '../state/LabProvider.jsx'
import { CHEMICALS, CHEMICAL_CATEGORIES } from '../data/chemicals.js'
import { CONTAINER_TYPES, describeContainer, indicatorName } from '../simulation/engine.js'

export default function Lab2D() {
  const { lab, ...actions } = useLab()
  const [chemId, setChemId] = useState(CHEMICALS[0].id)

  return (
    <>
      <div className="row between">
        <div>
          <h1>المعمل البسيط (2D)</h1>
          <p className="muted" style={{ marginBottom: 0 }}>
            نفس محرك التفاعلات ونفس التجارب، بأزرار بدل المشي في المعمل.
          </p>
        </div>
        <Link className="btn" to="/lab">افتح المعمل 3D</Link>
      </div>

      <div className="grid grid-2" style={{ marginTop: '1rem', alignItems: 'start' }}>
        <div className="card">
          <h3>الإناء اللي في إيدك</h3>
          {lab.held ? (
            <>
              <p style={{ marginBottom: '0.3rem' }}>{CONTAINER_TYPES[lab.held.kind].ar} — {describeContainer(lab.held)}</p>
              <small className="muted">
                الحجم {Math.round(lab.held.volume)} مل / {CONTAINER_TYPES[lab.held.kind].capacity} مل • الحرارة {lab.held.temp}°س • pH {lab.held.ph}
              </small>
              {lab.held.species.indicator && (
                <div className="muted" style={{ fontSize: '0.85rem' }}>لون الكاشف: {indicatorName(lab.held.ph)}</div>
              )}
              <div className="row" style={{ marginTop: '0.6rem' }}>
                <button className="btn btn-sm" onClick={() => actions.heatHeld()}>سخّن</button>
                <button className="btn btn-sm" onClick={() => actions.coolHeld()}>برّد</button>
                <button className="btn btn-sm" onClick={() => actions.measureHeld('ph')}>قيس pH</button>
                <button className="btn btn-sm" onClick={() => actions.measureHeld('mass')}>قيس الكتلة</button>
                <button className="btn btn-sm" onClick={() => actions.filterHeld()}>رشّح</button>
                <button className="btn btn-sm" onClick={() => actions.rinseHeld()}>اغسل وافرغ</button>
                <button className="btn btn-sm" onClick={() => actions.placeHeld()}>حط على الطاولة</button>
              </div>
            </>
          ) : (
            <>
              <p className="muted" style={{ fontSize: '0.9rem' }}>إيدك فاضية. اختار إناء:</p>
              <div className="row">
                {Object.keys(CONTAINER_TYPES).map((k) => (
                  <button key={k} className="btn btn-sm" onClick={() => actions.takeGlassware(k)}>
                    خُد {CONTAINER_TYPES[k].ar}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="card">
          <h3>المواد الكيميائية</h3>
          <select value={chemId} onChange={(e) => setChemId(e.target.value)}>
            {CHEMICAL_CATEGORIES.map((cat) => (
              <optgroup key={cat.id} label={cat.ar}>
                {CHEMICALS.filter((c) => c.category === cat.id).map((c) => (
                  <option key={c.id} value={c.id}>{c.ar}</option>
                ))}
              </optgroup>
            ))}
          </select>
          <button className="btn btn-primary btn-block" style={{ marginTop: '0.5rem' }} onClick={() => actions.addChemical(chemId)} disabled={!lab.held}>
            ضيف المادة للإناء
          </button>
          <div className="divider" />
          <div className="row">
            <button className="btn btn-sm" onClick={() => actions.toggleHood()}>
              {lab.hoodOn ? 'اقفل دولاب الغازات' : 'شغّل دولاب الغازات'}
            </button>
            <button className="btn btn-sm" onClick={() => actions.toggleElectrolysis()}>
              {lab.electrolysis.on ? 'اقفل التحليل الكهربائي' : 'شغّل التحليل الكهربائي'}
            </button>
            <button className="btn btn-sm btn-ghost" onClick={() => actions.resetLab()}>إعادة ضبط</button>
          </div>
          {lab.electrolysis.on && <small className="muted">H2: {lab.electrolysis.h2} مل • O2: {lab.electrolysis.o2} مل</small>}
        </div>
      </div>

      <div className="grid grid-2" style={{ marginTop: '1rem', alignItems: 'start' }}>
        <div className="card">
          <h3>على الطاولة</h3>
          {lab.containers.length === 0 && <p className="muted" style={{ fontSize: '0.9rem' }}>مفيش حاجة على الطاولة.</p>}
          <div className="stack">
            {lab.containers.map((c) => (
              <div key={c.id} className="card" style={{ padding: '0.6rem' }}>
                <strong>{CONTAINER_TYPES[c.kind].ar}</strong>
                <div className="muted" style={{ fontSize: '0.85rem' }}>{describeContainer(c)}</div>
                <div className="row" style={{ marginTop: '0.4rem' }}>
                  <button className="btn btn-sm" onClick={() => actions.pickUp(c.id)} disabled={!!lab.held}>خُد</button>
                  <button className="btn btn-sm" onClick={() => actions.pourInto(c.id)} disabled={!lab.held}>اسكب فيه</button>
                </div>
              </div>
            ))}
          </div>
          {lab.readings.length > 0 && (
            <>
              <div className="divider" />
              <strong style={{ fontSize: '0.9rem' }}>آخر القراءات</strong>
              <ul className="list" style={{ fontSize: '0.85rem' }}>
                {lab.readings.slice(0, 4).map((r, i) => <li key={i}>{r.text}</li>)}
              </ul>
            </>
          )}
        </div>
        <div className="card">
          <h3>سجل التفاعلات</h3>
          {lab.events.length === 0 && <p className="muted" style={{ fontSize: '0.9rem' }}>لسه مفيش حدث.</p>}
          {lab.events.map((ev) => (
            <div key={ev.id} className="toast" style={{ marginBottom: '0.5rem' }}>
              <strong>{ev.title}</strong>
              {ev.message && <div style={{ fontSize: '0.85rem' }}>{ev.message}</div>}
              {ev.equation && <div className="eq" style={{ marginTop: '0.3rem', fontSize: '0.8rem' }}>{ev.equation}</div>}
              {ev.observations && (
                <ul className="list" style={{ fontSize: '0.8rem', marginTop: '0.3rem' }}>
                  {ev.observations.map((o, i) => <li key={i}>{o}</li>)}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

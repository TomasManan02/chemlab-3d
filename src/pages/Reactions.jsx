import { useMemo, useState } from 'react'
import { Vessel } from '../components/Bench2D.jsx'
import { CHEMICALS, CHEMICAL_CATEGORIES, CHEMICALS_BY_ID } from '../data/chemicals.js'
import { newContainer, attemptAdd } from '../simulation/engine.js'

const CONCS = [
  { v: 0.1, ar: '٠٫١ مولر' },
  { v: 0.5, ar: '٠٫٥ مولر' },
  { v: 1, ar: '١ مولر' },
]

function theoreticalPh(chem, conc) {
  if (!chem) return null
  if (chem.id === 'hcl') return Math.round(-Math.log10(conc) * 100) / 100
  if (chem.id === 'naoh') return Math.round((14 + Math.log10(conc)) * 100) / 100
  return chem.ph
}

export default function Reactions() {
  const [a, setA] = useState('hcl')
  const [b, setB] = useState('nahco3')
  const [amtA, setAmtA] = useState(25)
  const [amtB, setAmtB] = useState(25)
  const [concA, setConcA] = useState(0.1)
  const [concB, setConcB] = useState(0.1)
  const [hood, setHood] = useState(false)
  const [result, setResult] = useState(null)

  const chemA = CHEMICALS_BY_ID[a]
  const chemB = CHEMICALS_BY_ID[b]

  const mix = () => {
    const start = newContainer('beaker')
    const first = attemptAdd(start, a, { amount: amtA, hoodOn: hood })
    if (!first.ok) {
      setResult({ ok: false, message: first.message })
      return
    }
    const second = attemptAdd(first.container, b, { amount: amtB, hoodOn: hood })
    if (!second.ok) {
      setResult({ ok: false, message: second.message, container: first.container, rule: null })
      return
    }
    setResult({
      ok: true,
      container: second.container,
      event: second.event,
      first: first.event,
      blocked: !!second.blocked,
      message: second.message,
    })
  }

  const reset = () => setResult(null)

  const eq = result?.event?.equation
  const obs = result?.event?.observations || []

  const phLine = useMemo(() => {
    if (!result?.ok) return null
    return `pH بعد الخلط: ${result.container.ph}`
  }, [result])

  return (
    <>
      <div className="row between wrap">
        <div>
          <h1>محاكي التفاعلات</h1>
          <p className="muted" style={{ marginBottom: 0 }}>
            اختار مادتين، حدد الكمية والتركيز، وامزجهم بأزرار. النتيجة جاية من قواعد تفاعلات متحققة بمعادلات موزونة — مفيش نتيجة عشوائية.
          </p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={reset}>مسح النتيجة</button>
      </div>

      <div className="grid grid-2" style={{ marginTop: '1rem', alignItems: 'start' }}>
        <div className="card">
          <h3>المادة الأولى</h3>
          <select value={a} onChange={(e) => setA(e.target.value)}>
            {CHEMICAL_CATEGORIES.map((cat) => (
              <optgroup key={cat.id} label={cat.ar}>
                {CHEMICALS.filter((c) => c.category === cat.id).map((c) => (
                  <option key={c.id} value={c.id}>{c.ar}</option>
                ))}
              </optgroup>
            ))}
          </select>
          <div className="field-row">
            <label>الكمية: {amtA} {chemA?.state === 'solid' ? 'جم' : 'مل'}</label>
            <input type="range" min="5" max="75" step="5" value={amtA} onChange={(e) => setAmtA(Number(e.target.value))} />
          </div>
          <div className="field-row">
            <label>التركيز</label>
            <select value={concA} onChange={(e) => setConcA(Number(e.target.value))}>
              {CONCS.map((c) => <option key={c.v} value={c.v}>{c.ar}</option>)}
            </select>
          </div>
          <small className="muted">
            {chemA?.formula} · pH نظري عند التركيز المختار: {theoreticalPh(chemA, concA)}
          </small>

          <h3 style={{ marginTop: '0.9rem' }}>المادة الثانية</h3>
          <select value={b} onChange={(e) => setB(e.target.value)}>
            {CHEMICAL_CATEGORIES.map((cat) => (
              <optgroup key={cat.id} label={cat.ar}>
                {CHEMICALS.filter((c) => c.category === cat.id).map((c) => (
                  <option key={c.id} value={c.id}>{c.ar}</option>
                ))}
              </optgroup>
            ))}
          </select>
          <div className="field-row">
            <label>الكمية: {amtB} {chemB?.state === 'solid' ? 'جم' : 'مل'}</label>
            <input type="range" min="5" max="75" step="5" value={amtB} onChange={(e) => setAmtB(Number(e.target.value))} />
          </div>
          <div className="field-row">
            <label>التركيز</label>
            <select value={concB} onChange={(e) => setConcB(Number(e.target.value))}>
              {CONCS.map((c) => <option key={c.v} value={c.v}>{c.ar}</option>)}
            </select>
          </div>
          <small className="muted">
            {chemB?.formula} · pH نظري عند التركيز المختار: {theoreticalPh(chemB, concB)}
          </small>

          <div className="row wrap" style={{ marginTop: '0.8rem' }}>
            <button className={`btn btn-sm ${hood ? 'btn-primary' : ''}`} onClick={() => setHood((v) => !v)}>
              🌬️ دولاب الغازات: {hood ? 'شغال' : 'مقفول'}
            </button>
            <button className="btn btn-primary" onClick={mix}>امزج المادتين</button>
          </div>
        </div>

        <div className="card">
          <h3>النتيجة</h3>
          {!result && <p className="muted" style={{ fontSize: '0.9rem' }}>اضغط «امزج المادتين» وشوف الإنشاء والتفاعل.</p>}
          {result && !result.ok && (
            <div className="event warn">
              <strong>مش هيحصل خلط</strong>
              <div className="muted" style={{ fontSize: '0.86rem' }}>{result.message}</div>
            </div>
          )}
          {result?.ok && (
            <>
              <Vessel container={result.container} />
              <div className="row wrap" style={{ marginTop: '0.3rem' }}>
                <span className="pill">الحجم {Math.round(result.container.volume)} مل</span>
                <span className="pill">الحرارة {Math.round(result.container.temp)}°س</span>
                <span className="pill">{phLine}</span>
                {result.container.gas && <span className="pill pill-amber">غاز: {result.container.gas}</span>}
                {result.container.precipitate && <span className="pill pill-amber">راسب: {result.container.precipitate.ar}</span>}
              </div>
              {eq ? (
                <div className="eq" style={{ marginTop: '0.6rem' }}>{eq}</div>
              ) : (
                <p className="muted" style={{ fontSize: '0.88rem', marginTop: '0.6rem' }}>
                  مفيش قاعدة تفاعل متحققة بين المادتين دول، فالمحاكاة مش هتخترع نتيجة. جرّب تركيبة تانية أو راجع جدول التجارب.
                </p>
              )}
              {result.event?.title && <h4 style={{ marginTop: '0.6rem' }}>{result.event.title}</h4>}
              {obs.length > 0 && (
                <ul className="list muted" style={{ fontSize: '0.86rem' }}>
                  {obs.map((o, i) => <li key={i}>{o}</li>)}
                </ul>
              )}
              {result.event?.explanation && <p style={{ fontSize: '0.88rem' }}>{result.event.explanation}</p>}
              {result.event?.safety && <p style={{ fontSize: '0.86rem', color: 'var(--amber)' }}>سلامة: {result.event.safety}</p>}
              {result.event?.hazard && <p style={{ fontSize: '0.86rem', color: 'var(--amber)' }}>خطر: {result.event.hazard}</p>}
            </>
          )}
        </div>
      </div>
    </>
  )
}

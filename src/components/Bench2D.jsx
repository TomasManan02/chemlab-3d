import { useEffect, useState } from 'react'
import { useLab } from '../state/LabProvider.jsx'
import { CHEMICALS, CHEMICAL_CATEGORIES } from '../data/chemicals.js'
import { CONTAINER_TYPES, describeContainer, indicatorName } from '../simulation/engine.js'

const VESSEL = {
  beaker: { w: 120, h: 120, top: 26 },
  flask: { w: 110, h: 120, top: 40 },
  tube: { w: 44, h: 120, top: 60 },
}

export function Vessel({ container }) {
  const kind = container?.kind || 'beaker'
  const v = VESSEL[kind] || VESSEL.beaker
  const cap = CONTAINER_TYPES[kind].capacity
  const frac = container ? Math.min(1, container.volume / cap) : 0
  const innerH = v.h - 18
  const liquidH = Math.round(innerH * frac)
  const baseY = v.h - 8
  const x = 200 - v.w / 2
  const color = container?.color || '#d5ecff'
  const gas = container?.gas
  const hot = (container?.temp || 25) >= 70

  const glass =
    kind === 'flask'
      ? `M${x},${v.h - 8} L${x + v.w / 2 - 10},${v.h - 78} L${x + v.w / 2 - 10},8 L${x + v.w / 2 + 10},8 L${x + v.w / 2 + 10},${v.h - 78} L${x + v.w},${v.h - 8} Z`
      : kind === 'tube'
        ? `M${x},8 L${x + v.w},8 L${x + v.w},${v.h - 18} Q${x + v.w},${v.h - 8} ${x + v.w / 2},${v.h - 8} Q${x},${v.h - 8} ${x},${v.h - 18} Z`
        : `M${x},8 L${x},${v.h - 14} Q${x},${v.h - 8} ${x + 6},${v.h - 8} L${x + v.w - 6},${v.h - 8} Q${x + v.w},${v.h - 8} ${x + v.w},${v.h - 14} L${x + v.w},8`

  return (
    <svg viewBox="0 0 400 240" className="bench-svg" role="img" aria-label="رسم إناء المعمل">
      <defs>
        <linearGradient id="liq" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.95" />
          <stop offset="100%" stopColor={color} stopOpacity="0.75" />
        </linearGradient>
        <clipPath id="vclip">
          <path d={glass} />
        </clipPath>
      </defs>

      {hot && (
        <g className="steam">
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              d={`M${170 + i * 30},${18} q6,-10 0,-20 q-6,-10 0,-20`}
              fill="none"
              stroke="#cfe3f5"
              strokeWidth="2"
              opacity="0.5"
              style={{ animationDelay: `${i * 0.4}s` }}
            />
          ))}
        </g>
      )}

      {liquidH > 0 && (
        <g clipPath="url(#vclip)">
          <rect x={x} y={baseY - liquidH} width={v.w} height={liquidH} fill="url(#liq)" />
          {gas && (
            <g className="bubbles">
              {[0, 1, 2, 3, 4].map((i) => (
                <circle key={i} cx={x + 18 + i * (v.w / 6)} cy={baseY - 6} r={3 + (i % 3)} fill="#ffffff" opacity="0.75" style={{ animationDelay: `${i * 0.35}s` }} />
              ))}
            </g>
          )}
          {container?.precipitate && (
            <ellipse cx={200} cy={baseY - 4} rx={v.w / 2 - 10} ry={9} fill={container.precipitate.color || '#e5e7eb'} opacity="0.95" />
          )}
        </g>
      )}

      <path d={glass} fill="rgba(223,243,255,0.10)" stroke="#9fd6ef" strokeWidth="2.5" strokeLinejoin="round" />

      {kind === 'beaker' && (
        <g stroke="#9fd6ef" strokeWidth="1.5" opacity="0.7">
          {[0.25, 0.5, 0.75].map((f) => (
            <line key={f} x1={x + v.w - 18} y1={baseY - innerH * f} x2={x + v.w - 4} y2={baseY - innerH * f} />
          ))}
        </g>
      )}

      <text x={200} y={v.h + 16} textAnchor="middle" className="bench-cap">
        {container ? CONTAINER_TYPES[kind].ar : 'اختار إناء من تحت'}
      </text>
    </svg>
  )
}

export default function Bench2D({ steps = null, compact = false }) {
  const { lab, ...actions } = useLab()
  const [chemId, setChemId] = useState('water')
  const [amount, setAmount] = useState(25)

  const chem = CHEMICALS.find((c) => c.id === chemId)
  const unit = chem?.state === 'solid' ? 'جم' : 'مل'
  const last = lab.events[0]

  // Steps latch: once a step is satisfied it stays ticked, because a later step
  // often consumes the thing the earlier step needed (sand filtered out, acid
  // used up, container rinsed).
  const [stepState, setStepState] = useState(() => (steps ? steps.map(() => false) : []))

  useEffect(() => {
    setStepState(steps ? steps.map(() => false) : [])
  }, [steps])

  useEffect(() => {
    if (!steps) return
    setStepState((prev) => {
      let changed = false
      const next = steps.map((s, i) => {
        if (prev[i]) return true
        let ok = false
        try {
          ok = !!s.check(lab)
        } catch (e) {
          ok = false
        }
        if (ok) changed = true
        return ok
      })
      return changed ? next : prev
    })
  }, [lab, steps])

  return (
    <div className="bench">
      <div className="bench-stage">
        <Vessel container={lab.held} />
        <div className="bench-readouts">
          {lab.held ? (
            <>
              <span className="pill">{describeContainer(lab.held)}</span>
              <span className="pill">الحرارة {Math.round(lab.held.temp)}°س</span>
              <span className="pill">pH {lab.held.ph}</span>
              {lab.held.species.indicator && <span className="pill pill-amber">لون الكاشف: {indicatorName(lab.held.ph)}</span>}
            </>
          ) : (
            <span className="pill">إيدك فاضية — اختار إناء</span>
          )}
          {lab.electrolysis.on && (
            <span className="pill pill-green">⚡ H₂ {lab.electrolysis.h2} مل · O₂ {lab.electrolysis.o2} مل</span>
          )}
        </div>
      </div>

      <div className="bench-controls">
        {!lab.held ? (
          <div>
            <label>اختار إناء</label>
            <div className="row wrap">
              {Object.keys(CONTAINER_TYPES).map((k) => (
                <button key={k} className="btn btn-sm" onClick={() => actions.takeGlassware(k)}>
                  {CONTAINER_TYPES[k].ar} ({CONTAINER_TYPES[k].capacity} مل)
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            <div className="field">
              <label>المادة الكيميائية</label>
              <select value={chemId} onChange={(e) => setChemId(e.target.value)}>
                {CHEMICAL_CATEGORIES.map((cat) => (
                  <optgroup key={cat.id} label={cat.ar}>
                    {CHEMICALS.filter((c) => c.category === cat.id).map((c) => (
                      <option key={c.id} value={c.id}>{c.ar}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <div className="field-row">
                <label>الكمية: {amount} {unit}</label>
                <input type="range" min="5" max="75" step="5" value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
              </div>
              <button className="btn btn-primary btn-block" onClick={() => actions.addChemical(chemId, { amount })}>
                أضف {chem?.ar} للإناء
              </button>
            </div>

            <div className="row wrap" style={{ marginTop: '0.5rem' }}>
              <button className="btn btn-sm" onClick={() => actions.heatHeld()}>🔥 سخّن</button>
              <button className="btn btn-sm" onClick={() => actions.coolHeld()}>❄️ برّد</button>
              <button className="btn btn-sm" onClick={() => actions.measureHeld('ph')}>📏 قيس pH</button>
              <button className="btn btn-sm" onClick={() => actions.measureHeld('mass')}>⚖️ قيس الكتلة</button>
              <button className="btn btn-sm" onClick={() => actions.filterHeld()}>🧻 رشّح</button>
              <button className="btn btn-sm" onClick={() => actions.placeHeld()}>🧫 حط على الطاولة</button>
              <button className="btn btn-sm btn-ghost" onClick={() => actions.rinseHeld()}>🚿 اغسل وافرغ</button>
            </div>

            <div className="row wrap" style={{ marginTop: '0.4rem' }}>
              <button className={`btn btn-sm ${lab.hoodOn ? 'btn-primary' : ''}`} onClick={() => actions.toggleHood()}>
                🌬️ دولاب الغازات: {lab.hoodOn ? 'شغال' : 'مقفول'}
              </button>
              <button className={`btn btn-sm ${lab.electrolysis.on ? 'btn-primary' : ''}`} onClick={() => actions.toggleElectrolysis()}>
                ⚡ التحليل الكهربائي: {lab.electrolysis.on ? 'شغال' : 'مقفول'}
              </button>
              {lab.electrolysis.on && <button className="btn btn-sm btn-ghost" onClick={() => actions.resetElectrolysis()}>تصفير الأنابيب</button>}
            </div>
          </>
        )}
      </div>

      {steps && (
        <div className="bench-steps">
          <div className="row between">
            <strong style={{ fontSize: '0.9rem' }}>خطوات التجربة</strong>
            <small className="muted">خلصت <bdi>{stepState.filter(Boolean).length}</bdi> من <bdi>{steps.length}</bdi></small>
          </div>
          <ol className="list steps">
            {steps.map((s, i) => (
              <li key={i} className={stepState[i] ? 'done' : ''}>
                <span className="tick">{stepState[i] ? '✓' : i + 1}</span>
                {s.text}
              </li>
            ))}
          </ol>
        </div>
      )}

      {!compact && (
        <div className="bench-log">
          <strong style={{ fontSize: '0.9rem' }}>آخر الأحداث</strong>
          {lab.events.length === 0 && <p className="muted" style={{ fontSize: '0.85rem', margin: '0.4rem 0 0' }}>لسه مفيش حدث. ضيف مادة وشوف اللي يحصل.</p>}
          {lab.events.slice(0, 4).map((ev) => (
            <div key={ev.id} className={`event ${ev.status || ''}`}>
              <strong>{ev.title}</strong>
              {ev.message && <div className="muted" style={{ fontSize: '0.84rem' }}>{ev.message}</div>}
              {ev.equation && <div className="eq" style={{ marginTop: '0.25rem' }}>{ev.equation}</div>}
              {ev.observations && (
                <ul className="list" style={{ fontSize: '0.82rem', marginTop: '0.25rem' }}>
                  {ev.observations.map((o, i) => <li key={i}>{o}</li>)}
                </ul>
              )}
              {ev.explanation && <p className="muted" style={{ fontSize: '0.82rem', margin: '0.25rem 0 0' }}>{ev.explanation}</p>}
            </div>
          ))}
          {lab.readings.length > 0 && (
            <div className="row wrap" style={{ marginTop: '0.5rem' }}>
              {lab.readings.slice(0, 4).map((r, i) => <span key={i} className="pill pill-green">{r.text}</span>)}
            </div>
          )}
        </div>
      )}
      {last && compact && last.equation && <div className="eq" style={{ marginTop: '0.5rem' }}>{last.equation}</div>}
    </div>
  )
}

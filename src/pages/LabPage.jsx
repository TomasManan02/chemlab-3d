import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import LabCanvas from '../three/LabCanvas.jsx'
import { useLab } from '../state/LabProvider.jsx'
import { useProgress } from '../state/ProgressProvider.jsx'
import { EXPERIMENTS } from '../data/experiments.js'
import { CHEMICALS_BY_ID } from '../data/chemicals.js'
import { EQUIPMENT } from '../data/equipment.js'
import { CONTAINER_TYPES, describeContainer, indicatorName } from '../simulation/engine.js'

function Joystick({ input }) {
  const ref = useRef(null)
  const [knob, setKnob] = useState({ x: 0, y: 0 })
  const active = useRef(null)

  const update = (e) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    let dx = e.clientX - cx
    let dy = e.clientY - cy
    const max = rect.width / 2
    const len = Math.hypot(dx, dy)
    if (len > max) {
      dx = (dx / len) * max
      dy = (dy / len) * max
    }
    setKnob({ x: dx, y: dy })
    input.move.x = dx / max
    input.move.y = -dy / max
  }

  return (
    <div
      className="joystick"
      ref={ref}
      onPointerDown={(e) => {
        active.current = e.pointerId
        e.currentTarget.setPointerCapture(e.pointerId)
        update(e)
      }}
      onPointerMove={(e) => {
        if (active.current === e.pointerId) update(e)
      }}
      onPointerUp={() => {
        active.current = null
        setKnob({ x: 0, y: 0 })
        input.move.x = 0
        input.move.y = 0
      }}
      onPointerCancel={() => {
        active.current = null
        setKnob({ x: 0, y: 0 })
        input.move.x = 0
        input.move.y = 0
      }}
    >
      <div className="joystick-knob" style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }} />
    </div>
  )
}

export default function LabPage() {
  const { lab, ...actions } = useLab()
  const progress = useProgress()
  const navigate = useNavigate()
  const input = useMemo(() => ({ keys: {}, move: { x: 0, y: 0 }, look: { x: 0, y: 0 } }), [])
  const noWebGL = useMemo(() => {
    try {
      const c = document.createElement('canvas')
      return !(c.getContext('webgl2') || c.getContext('webgl') || c.getContext('experimental-webgl'))
    } catch (e) {
      return true
    }
  }, [])
  const [focus, setFocus] = useState(null)
  const [paused, setPaused] = useState(false)
  const [intro, setIntro] = useState(true)
  const [infoCard, setInfoCard] = useState(null)
  const [isTouch, setIsTouch] = useState(false)

  useEffect(() => {
    setIsTouch(window.matchMedia('(pointer: coarse)').matches)
  }, [])

  const onLockChange = useCallback((isLocked) => {
    if (!isLocked) setPaused(true)
    else setPaused(false)
  }, [])

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.__chemlab = { lab, actions, setFocus, setIntro, setPaused, input }
    }
  }, [lab, actions])

  const interact = useCallback(() => {
    if (!focus) return
    if (focus.kind === 'bottle') actions.addChemical(focus.payload)
    else if (focus.kind === 'take') actions.takeGlassware(focus.payload)
    else if (focus.kind === 'slot') {
      if (focus.containerId) {
        if (lab.held) actions.pourInto(focus.containerId)
        else actions.pickUp(focus.containerId)
      } else if (lab.held) {
        actions.placeHeld()
      }
    } else if (focus.kind === 'burner') actions.heatHeld()
    else if (focus.kind === 'ph') actions.measureHeld('ph')
    else if (focus.kind === 'balance') actions.measureHeld('mass')
    else if (focus.kind === 'sink') actions.rinseHeld()
    else if (focus.kind === 'filter') actions.filterHeld()
    else if (focus.kind === 'electrolysis') actions.toggleElectrolysis()
    else if (focus.kind === 'hotplate') actions.heatHeld()
    else if (focus.kind === 'equipment' || focus.kind === 'ppe') setInfoCard(focus.label)
    else if (focus.kind === 'hood') actions.toggleHood()
    else if (focus.kind === 'info') setInfoCard(focus.label)
  }, [focus, lab.held, actions])

  useEffect(() => {
    const onKey = (e) => {
      if (e.code === 'KeyE') interact()
      else if (e.code === 'KeyQ') actions.placeHeld()
      else if (e.code === 'KeyF') actions.heatHeld()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [interact, actions])

  const prompt = useMemo(() => {
    if (!focus) return null
    if (focus.kind === 'bottle') {
      const chem = CHEMICALS_BY_ID[focus.payload]
      return lab.held ? `ضيف ${chem.ar} للإناء اللي في إيدك` : `بطاقة ${chem.ar} (امسك إناء الأول عشان تضيف منه)`
    }
    if (focus.kind === 'take') return lab.held ? 'إيدك مشغولة — حط اللي في إيدك الأول' : `خُد ${focus.label}`
    if (focus.kind === 'slot') {
      if (focus.containerId) return lab.held ? 'اسكب اللي في إيدك في الإناء اللي على الطاولة' : 'خُد الإناء اللي على الطاولة'
      return lab.held ? 'حُط الإناء على الطاولة' : 'مكان فاضي على الطاولة'
    }
    if (focus.kind === 'burner') return lab.held ? 'سخّن الإناء اللي في إيدك' : 'الموقد شغال — امسك إناء عشان تسخنه'
    if (focus.kind === 'ph') return lab.held ? 'اقيس pH المحلول' : 'جهاز pH — امسك إناء فيه محلول'
    if (focus.kind === 'balance') return lab.held ? 'اقيس كتلة المحتوى' : 'الميزان — امسك إناء فيه مواد'
    if (focus.kind === 'sink') return lab.held ? 'اغسل الإناء وافرغه' : 'حوض الغسيل'
    if (focus.kind === 'filter') return lab.held ? 'رشّح اللي في إيدك على القمع' : 'قمع الترشيح — امسك إناء فيه صلب غير ذائب'
    if (focus.kind === 'electrolysis') return lab.electrolysis.on ? 'اقفل التيار' : 'شغّل التيار (تحليل الماء)'
    if (focus.kind === 'hotplate') return lab.held ? 'سخّن الإناء على السطح الكهربي' : 'سطح تسخين — امسك إناء'
    if (focus.kind === 'equipment' || focus.kind === 'ppe') return 'اعرف وظيفة ' + focus.label + ' وقواعد استخدامه'
    if (focus.kind === 'hood') return lab.hoodOn ? 'اقفل شفط الغازات' : 'شغّل شفط الغازات'
    if (focus.kind === 'info') return `اعرف أكتر: ${focus.label}`
    return null
  }, [focus, lab.held, lab.hoodOn, lab.electrolysis.on])

  const mission = useMemo(() => EXPERIMENTS.find((e) => e.id === lab.mission) || null, [lab.mission])
  const [missionDone, setMissionDone] = useState({ key: null, done: [] })

  useEffect(() => {
    if (!mission) return
    const satisfied = mission.steps.map((s) => {
      try {
        return !!s.check(lab)
      } catch (e) {
        return false
      }
    })
    setMissionDone((prev) => {
      if (prev.key !== mission.id) return { key: mission.id, done: satisfied }
      const done = prev.done.map((d, i) => d || satisfied[i])
      if (done.every((d, i) => d === prev.done[i])) return prev
      return { key: mission.id, done }
    })
  }, [mission, lab])

  const missionState = useMemo(() => {
    if (!mission) return null
    const done = missionDone.key === mission.id ? missionDone.done : mission.steps.map(() => false)
    return { done, current: done.indexOf(false), allDone: done.every(Boolean) }
  }, [mission, missionDone])

  return (
    <div className="lab-root">
      {noWebGL && (
        <div className="lab-nogl card">
          <strong>العرض ثلاثي الأبعاد مش شغال على الجهاز ده.</strong>
          <p style={{ margin: '0.3rem 0 0.5rem', fontSize: '0.85rem' }}>
            تقدر تعمل نفس التجارب بالمعمل البسيط (2D) بنفس محرك التفاعلات.
          </p>
          <Link className="btn btn-sm btn-primary" to="/lab2d">افتح المعمل البسيط</Link>
        </div>
      )}
      <LabCanvas lab={lab} input={input} onFocus={setFocus} onLockChange={onLockChange} paused={paused || intro} />
      <div className="lab-hud">
        <div className="lab-top">
          <Link className="lab-chip" to="/dashboard">← خروج</Link>
          <span className="lab-chip hide-mobile">🧪 المعمل الحر</span>
          <span className="lab-chip">{lab.hoodOn ? '🌬️ دولاب الغازات شغال' : '🚫 دولاب الغازات مقفول'}</span>
          <span className="lab-chip hide-mobile">
            {lab.electrolysis.on ? '⚡ H2 ' + lab.electrolysis.h2 + ' مل / O2 ' + lab.electrolysis.o2 + ' مل' : '⚡ التحليل الكهربائي مقفول'}
          </span>
          {lab.held ? (
            <span className="lab-chip">✋ {CONTAINER_TYPES[lab.held.kind].ar} — {describeContainer(lab.held)}</span>
          ) : (
            <span className="lab-chip">✋ إيدك فاضية</span>
          )}
          <span className="lab-chip" style={{ marginInlineStart: 'auto' }}>
            <button className="btn btn-sm btn-ghost" onClick={() => setPaused(true)}>☰ القائمة</button>
          </span>
        </div>

        {!isTouch && !paused && !intro && <div className="crosshair" />}

        {mission && missionState && !paused && (
          <div className="lab-steps card" style={{ padding: '0.6rem 0.7rem' }}>
            <div className="row between">
              <strong style={{ fontSize: '0.85rem' }}>🧭 {mission.title}</strong>
              <button className="btn btn-sm btn-ghost" onClick={() => actions.setMission(null)}>إلغاء</button>
            </div>
            <ol className="list" style={{ fontSize: '0.8rem', marginTop: '0.4rem' }}>
              {mission.steps.map((s, i) => (
                <li
                  key={i}
                  style={{
                    color: missionState.done[i]
                      ? 'var(--green)'
                      : missionState.current === i
                      ? 'var(--cyan)'
                      : 'var(--muted)',
                  }}
                >
                  {missionState.done[i] ? '✓ ' : missionState.current === i ? '▶ ' : '• '}
                  {s.text}
                </li>
              ))}
            </ol>
            {missionState.allDone && (
              <button className="btn btn-sm btn-primary btn-block" onClick={() => navigate(`/experiments/${mission.id}`)}>
                خلصت الخطوات — روح للاختبار والتقرير
              </button>
            )}
          </div>
        )}

        {prompt && !paused && (
          <div className="lab-prompt"><kbd>E</kbd> {prompt}</div>
        )}

        {isTouch && !paused && !intro && (
          <>
            <Joystick input={input} />
            <button className="touch-btn" onPointerDown={(e) => { e.preventDefault(); interact() }}>تفاعل</button>
            <div className="look-hint">اسحب بإيدك في الشاشة عشان تبص حواليك</div>
          </>
        )}

        {!paused && (
          <div className="lab-panel">
            <div className="row between" style={{ marginBottom: '0.4rem' }}>
              <strong style={{ fontSize: '0.9rem' }}>🧫 اللي في إيدك</strong>
              {lab.held && (
                <button className="btn btn-sm btn-ghost" onClick={() => actions.placeHeld()}>حط على الطاولة (Q)</button>
              )}
            </div>
            {lab.held ? (
              <>
                <div className="muted" style={{ fontSize: '0.82rem' }}>
                  {CONTAINER_TYPES[lab.held.kind].ar} — {describeContainer(lab.held)}
                </div>
                <div className="muted" style={{ fontSize: '0.78rem' }}>
                  الحجم: {Math.round(lab.held.volume)} مل / {CONTAINER_TYPES[lab.held.kind].capacity} مل • الحرارة: {lab.held.temp}°س • pH: {lab.held.ph}
                </div>
                {lab.held.species.indicator && (
                  <div className="muted" style={{ fontSize: '0.78rem' }}>لون الكاشف: {indicatorName(lab.held.ph)}</div>
                )}
                <div className="row" style={{ marginTop: '0.5rem' }}>
                  <button className="btn btn-sm" onClick={() => actions.heatHeld()}>🔥 سخّن</button>
                  <button className="btn btn-sm" onClick={() => actions.coolHeld()}>❄️ برّد</button>
                  <button className="btn btn-sm" onClick={() => actions.measureHeld('ph')}>🧪 pH</button>
                  <button className="btn btn-sm" onClick={() => actions.measureHeld('mass')}>⚖️ كتلة</button>
                  <button className="btn btn-sm" onClick={() => actions.filterHeld()}>🧻 رشّح</button>
                  <button className="btn btn-sm btn-danger" onClick={() => actions.rinseHeld()}>🚿 افرغ</button>
                </div>
              </>
            ) : (
              <p className="muted" style={{ fontSize: '0.82rem', margin: 0 }}>
                امسك كأس من رف الأدوات على الطاولة، وبعدين قرّب من زجاجة كيماويات واضغط E.
              </p>
            )}
            {lab.readings.length > 0 && (
              <>
                <div className="divider" />
                <strong style={{ fontSize: '0.85rem' }}>📏 آخر القراءات</strong>
                <ul className="list" style={{ fontSize: '0.8rem', marginTop: '0.3rem' }}>
                  {lab.readings.slice(0, 3).map((r, i) => <li key={i}>{r.text}</li>)}
                </ul>
              </>
            )}
          </div>
        )}

        {!paused && (
          <div className="lab-log">
            {lab.events.map((ev) => (
              <div
                key={ev.id}
                className={`toast ${ev.status === 'good' ? 'good' : ev.status === 'bad' ? 'bad' : ev.status === 'warn' ? 'warn' : ''}`}
              >
                <strong>{ev.title}</strong>
                {ev.message && <div style={{ marginTop: '0.2rem' }}>{ev.message}</div>}
                {ev.equation && <div className="eq" style={{ marginTop: '0.35rem', fontSize: '0.8rem' }}>{ev.equation}</div>}
                {ev.observations && (
                  <ul className="list" style={{ marginTop: '0.3rem', fontSize: '0.78rem' }}>
                    {ev.observations.slice(0, 3).map((o, i) => <li key={i}>{o}</li>)}
                  </ul>
                )}
                {ev.messages && (
                  <ul className="list" style={{ marginTop: '0.3rem', fontSize: '0.78rem' }}>
                    {ev.messages.map((m, i) => <li key={i}>{m}</li>)}
                  </ul>
                )}
                {ev.hazard && <div style={{ color: 'var(--red)', fontSize: '0.78rem', marginTop: '0.3rem' }}>⚠️ {ev.hazard}</div>}
              </div>
            ))}
          </div>
        )}
      </div>

      {intro && (
        <div className="lab-menu">
          <div className="card lab-menu-card">
            <h2>ادخل المعمل 🧪</h2>
            <p className="muted" style={{ fontSize: '0.9rem' }}>
              انت واقف جوه المعمل بنفسك. امشي بـ W A S D، بص حواليك بالماوس، واضغط <strong>E</strong> عشان تتفاعل مع أي حاجة قريبة منك.
            </p>
            <ul className="list" style={{ fontSize: '0.85rem' }}>
              <li><strong>W A S D</strong> أو أسهم الكيبورد: المشي</li>
              <li><strong>الماوس</strong>: النظر (بعد ما تدوس على الشاشة)</li>
              <li><strong>E</strong>: تفاعل — خُد إناء، ضيف مادة، اسكب، سخّن، اقيس</li>
              <li><strong>Q</strong>: حط الإناء اللي في إيدك على الطاولة</li>
              <li><strong>ESC</strong>: توقف وتفتح القائمة</li>
              {isTouch && <li>على الموبايل: عصاية التحكم تحت على اليمين، وزرار «تفاعل» تحت على الشمال، واسحب بإيدك في الشاشة عشان تبص</li>}
            </ul>
            <button
              className="btn btn-primary btn-block"
              onClick={() => {
                setIntro(false)
                setPaused(false)
              }}
            >
              ابدأ التجربة
            </button>
            <div className="row" style={{ marginTop: '0.6rem' }}>
              <Link className="btn btn-ghost btn-sm" to="/experiments">التجارب الإرشادية</Link>
              <Link className="btn btn-ghost btn-sm" to="/chemicals">خزانة المواد</Link>
              <Link className="btn btn-ghost btn-sm" to="/lab2d">الوضع البسيط (2D)</Link>
            </div>
          </div>
        </div>
      )}

      {paused && !intro && (
        <div className="lab-menu">
          <div className="card lab-menu-card">
            <h2>المعمل متوقف مؤقتًا</h2>
            <p className="muted" style={{ fontSize: '0.9rem' }}>دوس استكمال عشان ترجع للمعمل. الماوس هيتقفل تاني لما تدوس على الشاشة.</p>
            <div className="row">
              <button className="btn btn-primary" onClick={() => setPaused(false)}>استكمال</button>
              <button className="btn" onClick={() => { actions.resetLab(); setPaused(false) }}>إعادة ضبط المعمل</button>
              <Link className="btn btn-ghost" to="/experiments">التجارب</Link>
              <Link className="btn btn-ghost" to="/lab2d">الوضع البسيط (2D)</Link>
              <Link className="btn btn-ghost" to="/dashboard">الخروج</Link>
            </div>
          </div>
        </div>
      )}

      {infoCard && (
        <div className="lab-menu" onClick={() => setInfoCard(null)}>
          <div className="card lab-menu-card" onClick={(e) => e.stopPropagation()}>
            {(() => {
              const eq = EQUIPMENT.find((x) => x.ar === infoCard)
              if (eq) {
                return (
                  <>
                    <h3>{eq.ar} <small className="muted">{eq.en}</small></h3>
                    <p className="muted" style={{ fontSize: '0.9rem' }}>{eq.desc}</p>
                    <div style={{ fontSize: '0.9rem' }}>
                      <div><strong>الوظيفة:</strong> <span className="muted">{eq.use}</span></div>
                      <div style={{ color: 'var(--amber)', marginTop: '0.3rem' }}><strong>سلامة:</strong> {eq.safety}</div>
                    </div>
                  </>
                )
              }
              return (
                <>
                  <h3>{infoCard}</h3>
                  <p className="muted" style={{ fontSize: '0.88rem' }}>
                    {infoCard.includes('غسالة العين')
                      ? 'غسالة العين تُستخدم لو دخلت مادة كيميائية في عينك: افتح العين واغسلها ١٥ دقيقة متواصلة.'
                      : infoCard.includes('طفاية')
                      ? 'طفاية CO2 مناسبة لحرائق المواد الكيميائية والكهرباء. اسحب الخابور، وجّه للقاعدة، واضغط.'
                      : 'قواعد المعمل: نظارة وجوانتي دائمًا، ممنوع الأكل والشرب، التفاعلات الغازية داخل دولاب الغازات، ونظّف مكانك بعد التجربة.'}
                  </p>
                </>
              )
            })()}
            <button className="btn btn-sm" onClick={() => setInfoCard(null)}>تمام</button>
          </div>
        </div>
      )}
    </div>
  )
}

import { useEffect, useMemo, useRef, useState } from 'react'
import { ELEMENT_STYLE, MOLECULES } from '../data/molecules.js'

const SIZE = 420

function rotate([x, y, z], yaw, pitch) {
  const cy = Math.cos(yaw)
  const sy = Math.sin(yaw)
  const x1 = x * cy - z * sy
  const z1 = x * sy + z * cy
  const cp = Math.cos(pitch)
  const sp = Math.sin(pitch)
  const y1 = y * cp - z1 * sp
  const z2 = y * sp + z1 * cp
  return [x1, y1, z2]
}

export default function Molecules() {
  const [id, setId] = useState('h2o')
  const [yaw, setYaw] = useState(0.5)
  const [pitch, setPitch] = useState(-0.2)
  const [zoom, setZoom] = useState(1)
  const [spin, setSpin] = useState(true)
  const drag = useRef(null)
  const mol = MOLECULES.find((m) => m.id === id)

  useEffect(() => {
    if (!spin) return
    let raf = 0
    let last = performance.now()
    const tick = (t) => {
      const dt = (t - last) / 1000
      last = t
      setYaw((y) => y + dt * 0.5)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [spin])

  const onPointerDown = (e) => {
    setSpin(false)
    drag.current = { x: e.clientX, y: e.clientY, yaw, pitch }
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }
  const onPointerMove = (e) => {
    if (!drag.current) return
    const dx = e.clientX - drag.current.x
    const dy = e.clientY - drag.current.y
    setYaw(drag.current.yaw + dx * 0.01)
    setPitch(Math.max(-1.3, Math.min(1.3, drag.current.pitch + dy * 0.01)))
  }
  const onPointerUp = () => { drag.current = null }

  const onWheel = (e) => {
    e.preventDefault()
    setZoom((z) => Math.max(0.55, Math.min(2.4, z - e.deltaY * 0.0012)))
  }

  const scale = useMemo(() => {
    const maxR = Math.max(...mol.atoms.map((a) => Math.hypot(a.p[0], a.p[1], a.p[2]) + ELEMENT_STYLE[a.el].r))
    return ((SIZE / 2 - 40) / (maxR || 1)) * zoom
  }, [mol, zoom])

  const projected = mol.atoms.map((a) => {
    const [x, y, z] = rotate(a.p, yaw, pitch)
    return { ...a, sx: SIZE / 2 + x * scale, sy: SIZE / 2 - y * scale, z }
  })

  const bonds = mol.bonds.map(([i, j, order]) => {
    const A = projected[i]
    const B = projected[j]
    const dx = B.sx - A.sx
    const dy = B.sy - A.sy
    const len = Math.hypot(dx, dy) || 1
    const nx = -dy / len
    const ny = dx / len
    const off = 4
    const lines = []
    if (order === 1) lines.push([A.sx, A.sy, B.sx, B.sy])
    if (order === 2) {
      lines.push([A.sx + nx * off, A.sy + ny * off, B.sx + nx * off, B.sy + ny * off])
      lines.push([A.sx - nx * off, A.sy - ny * off, B.sx - nx * off, B.sy - ny * off])
    }
    if (order === 3) {
      lines.push([A.sx, A.sy, B.sx, B.sy])
      lines.push([A.sx + nx * off * 1.4, A.sy + ny * off * 1.4, B.sx + nx * off * 1.4, B.sy + ny * off * 1.4])
      lines.push([A.sx - nx * off * 1.4, A.sy - ny * off * 1.4, B.sx - nx * off * 1.4, B.sy - ny * off * 1.4])
    }
    return { i, j, lines, z: (A.z + B.z) / 2 }
  })

  const draw = [
    ...bonds.map((b) => ({ type: 'bond', z: b.z, b })),
    ...projected.map((a) => ({ type: 'atom', z: a.z, a })),
  ].sort((p, q) => p.z - q.z)

  return (
    <>
      <h1>بنية الجزيئات</h1>
      <p className="muted">
        اسحب بالماوس أو بإصبعك لتدوير الجزيء، وقرّب بالعجلة أو بإصبعين للتكبير. الأبعاد والزوايا مبنية على القيم العلمية المعروفة.
      </p>

      <div className="grid grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <div className="row wrap" style={{ marginBottom: '0.6rem' }}>
            {MOLECULES.map((m) => (
              <button key={m.id} className={`btn btn-sm ${m.id === id ? 'btn-primary' : ''}`} onClick={() => setId(m.id)}>
                {m.formula}
              </button>
            ))}
          </div>
          <svg
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            className="molecule-svg"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerLeave={onPointerUp}
            onWheel={onWheel}
            role="img"
            aria-label={`نموذج جزيء ${mol.ar}`}
          >
            <defs>
              {Object.entries(ELEMENT_STYLE).map(([el, st]) => (
                <radialGradient key={el} id={`g-${el}`} cx="35%" cy="30%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
                  <stop offset="45%" stopColor={st.color} />
                  <stop offset="100%" stopColor={st.color} />
                </radialGradient>
              ))}
            </defs>
            {draw.map((item, idx) =>
              item.type === 'bond' ? (
                <g key={`b${idx}`}>
                  {item.b.lines.map((l, k) => (
                    <line key={k} x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} stroke="#94a3b8" strokeWidth="7" strokeLinecap="round" opacity="0.9" />
                  ))}
                </g>
              ) : (
                <g key={`a${idx}`}>
                  <circle cx={item.a.sx} cy={item.a.sy} r={ELEMENT_STYLE[item.a.el].r * scale * 0.85} fill={`url(#g-${item.a.el})`} stroke="#0b1b2e" strokeWidth="1.5" />
                  <text x={item.a.sx} y={item.a.sy + 5} textAnchor="middle" fontSize={Math.max(11, ELEMENT_STYLE[item.a.el].r * scale * 0.8)} fill={item.a.el === 'H' ? '#0b1b2e' : '#f8fafc'} fontWeight="700">
                    {item.a.el}
                  </text>
                </g>
              )
            )}
          </svg>
          <div className="row wrap" style={{ marginTop: '0.4rem' }}>
            <button className={`btn btn-sm ${spin ? 'btn-primary' : ''}`} onClick={() => setSpin((v) => !v)}>
              {spin ? 'وقف الدوران' : 'دوّر تلقائي'}
            </button>
            <button className="btn btn-sm" onClick={() => { setYaw(0.5); setPitch(-0.2); setZoom(1) }}>إعادة الضبط</button>
            <span className="muted" style={{ fontSize: '0.82rem' }}>تكبير: {zoom.toFixed(2)}×</span>
          </div>
        </div>

        <div className="card">
          <div className="row between">
            <h3 style={{ margin: 0 }}>{mol.ar} <small className="muted">{mol.en}</small></h3>
            <span className="pill">{mol.formula}</span>
          </div>
          <div className="kv" style={{ marginTop: '0.6rem' }}>
            <div><span className="muted">الشكل</span><strong>{mol.shape}</strong></div>
            <div><span className="muted">زاوية الرابطة</span><strong>{mol.angle}</strong></div>
            <div><span className="muted">القطبية</span><strong>{mol.polarity}</strong></div>
            <div><span className="muted">عدد الذرات</span><strong>{mol.atoms.length}</strong></div>
          </div>
          <p style={{ marginTop: '0.7rem' }}>{mol.note}</p>
          <div className="row wrap" style={{ marginTop: '0.4rem' }}>
            {Object.entries(ELEMENT_STYLE).filter(([el]) => mol.atoms.some((a) => a.el === el)).map(([el, st]) => (
              <span key={el} className="pill" style={{ borderColor: st.color }}>
                <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 99, background: st.color, marginInlineEnd: 6 }} />
                {st.ar} ({el})
              </span>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

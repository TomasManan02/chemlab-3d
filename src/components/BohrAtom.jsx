// Simple Bohr-style atomic structure diagram: nucleus plus one ring per shell.
export default function BohrAtom({ shells = [], symbol = '', size = 240 }) {
  const c = size / 2
  const maxR = c - 14
  const rings = shells.map((count, i) => {
    const r = ((i + 1) / shells.length) * maxR
    const dots = []
    for (let k = 0; k < count; k += 1) {
      const ang = (k / count) * Math.PI * 2 - Math.PI / 2
      dots.push([c + r * Math.cos(ang), c + r * Math.sin(ang)])
    }
    return { r, dots }
  })

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="bohr-svg" role="img" aria-label="توزيع الإلكترونات في مستويات الطاقة">
      <circle cx={c} cy={c} r={16} fill="#f97316" opacity="0.9" />
      <circle cx={c} cy={c} r={16} fill="none" stroke="#fdba74" strokeWidth="2" />
      <text x={c} y={c + 5} textAnchor="middle" fontSize="13" fontWeight="700" fill="#0b1b2e">{symbol}</text>
      {rings.map((ring, i) => (
        <g key={i}>
          <circle cx={c} cy={c} r={ring.r} fill="none" stroke="#38bdf8" strokeWidth="1" opacity="0.45" />
          {ring.dots.map(([x, y], k) => (
            <circle key={k} cx={x} cy={y} r={2.6} fill="#7dd3fc" />
          ))}
          <text x={c + ring.r + 2} y={c - 3} fontSize="9" fill="#94a3b8">{ring.dots.length}</text>
        </g>
      ))}
    </svg>
  )
}

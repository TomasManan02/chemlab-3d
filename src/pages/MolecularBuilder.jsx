import { useMemo, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'

const ATOM_STYLE = {
  H: { color: '#e8f2fb', r: 0.22 },
  O: { color: '#f87171', r: 0.32 },
  C: { color: '#94a3b8', r: 0.34 },
  N: { color: '#60a5fa', r: 0.32 },
  Cl: { color: '#34d399', r: 0.36 },
  Na: { color: '#a78bfa', r: 0.38 },
}

const PRESETS = {
  'H2O': { atoms: [['O', [0, 0, 0]], ['H', [0.76, 0.59, 0]], ['H', [-0.76, 0.59, 0]]], bonds: [[0, 1], [0, 2]] },
  'CO2': { atoms: [['C', [0, 0, 0]], ['O', [1.16, 0, 0]], ['O', [-1.16, 0, 0]]], bonds: [[0, 1], [0, 2]] },
  'O2': { atoms: [['O', [-0.6, 0, 0]], ['O', [0.6, 0, 0]]], bonds: [[0, 1]] },
  'H2': { atoms: [['H', [-0.37, 0, 0]], ['H', [0.37, 0, 0]]], bonds: [[0, 1]] },
  'CH4': {
    atoms: [['C', [0, 0, 0]], ['H', [0.63, 0.63, 0.63]], ['H', [-0.63, -0.63, 0.63]], ['H', [-0.63, 0.63, -0.63]], ['H', [0.63, -0.63, -0.63]]],
    bonds: [[0, 1], [0, 2], [0, 3], [0, 4]],
  },
  'NH3': {
    atoms: [['N', [0, 0.2, 0]], ['H', [0.94, -0.3, 0]], ['H', [-0.47, -0.3, 0.81]], ['H', [-0.47, -0.3, -0.81]]],
    bonds: [[0, 1], [0, 2], [0, 3]],
  },
}

function Bond({ a, b }) {
  const { mid, quat, len } = useMemo(() => {
    const va = new THREE.Vector3(...a)
    const vb = new THREE.Vector3(...b)
    const dir = new THREE.Vector3().subVectors(vb, va)
    const length = dir.length()
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize())
    return { mid: va.clone().add(vb).multiplyScalar(0.5), quat: q, len: length }
  }, [a, b])
  return (
    <mesh position={mid} quaternion={quat}>
      <cylinderGeometry args={[0.05, 0.05, len, 12]} />
      <meshStandardMaterial color="#9fb3c8" metalness={0.3} roughness={0.5} />
    </mesh>
  )
}

function Molecule({ atoms, bonds, selected, onSelect }) {
  return (
    <group>
      {atoms.map((a) => {
        const st = ATOM_STYLE[a.el] || ATOM_STYLE.C
        return (
          <mesh key={a.id} position={a.pos} onClick={(e) => { e.stopPropagation(); onSelect(a.id) }}>
            <sphereGeometry args={[st.r, 24, 24]} />
            <meshStandardMaterial
              color={st.color}
              emissive={selected === a.id ? '#22d3ee' : '#000000'}
              emissiveIntensity={selected === a.id ? 0.8 : 0}
              roughness={0.35}
              metalness={0.1}
            />
          </mesh>
        )
      })}
      {bonds.map(([i, j], k) => (atoms[i] && atoms[j] ? <Bond key={k} a={atoms[i].pos} b={atoms[j].pos} /> : null))}
    </group>
  )
}

export default function MolecularBuilder() {
  const [atoms, setAtoms] = useState(() => PRESETS['H2O'].atoms.map(([el, pos], i) => ({ id: 'a' + i, el, pos })))
  const [bonds, setBonds] = useState(() => PRESETS['H2O'].bonds)
  const [selected, setSelected] = useState(null)
  const [pick, setPick] = useState('H')
  const [first, setFirst] = useState(null)

  const formula = useMemo(() => {
    const counts = {}
    atoms.forEach((a) => { counts[a.el] = (counts[a.el] || 0) + 1 })
    const order = ['C', 'H', 'N', 'O', 'Cl', 'Na']
    return Object.keys(counts)
      .sort((a, b) => order.indexOf(a) - order.indexOf(b))
      .map((el) => el + (counts[el] > 1 ? counts[el] : ''))
      .join('')
  }, [atoms])

  const addAtom = () => {
    const angle = atoms.length * 1.1
    const pos = [Math.cos(angle) * 1.7, Math.sin(angle) * 0.9 + 0.2, Math.sin(angle * 0.7) * 1.2]
    setAtoms((prev) => [...prev, { id: 'a' + Date.now(), el: pick, pos }])
  }

  const loadPreset = (name) => {
    const p = PRESETS[name]
    setAtoms(p.atoms.map(([el, pos], i) => ({ id: 'a' + i, el, pos })))
    setBonds(p.bonds)
    setSelected(null)
    setFirst(null)
  }

  const connect = () => {
    if (first == null || selected == null || first === selected) return
    const i = atoms.findIndex((a) => a.id === first)
    const j = atoms.findIndex((a) => a.id === selected)
    if (i < 0 || j < 0) return
    if (bonds.some(([a, b]) => (a === i && b === j) || (a === j && b === i))) return
    setBonds((prev) => [...prev, [i, j]])
    setFirst(null)
  }

  const removeSelected = () => {
    if (!selected) return
    const idx = atoms.findIndex((a) => a.id === selected)
    setAtoms((prev) => prev.filter((a) => a.id !== selected))
    setBonds((prev) =>
      prev.filter(([a, b]) => a !== idx && b !== idx).map(([a, b]) => [a > idx ? a - 1 : a, b > idx ? b - 1 : b])
    )
    setSelected(null)
    setFirst(null)
  }

  return (
    <>
      <h1>بناء الجزيئات 3D</h1>
      <p className="muted">
        اختار ذرة من الشريط، اضغط «أضف ذرة»، بعدين اضغط على ذرتين ووصلهم برابطة. الموديل تعليمي مبسط (روابط أحادية بس)، مش
        هندسة جزيئية كمّية.
      </p>
      <div className="grid grid-2">
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ height: 380, background: '#061020' }}>
            <Canvas dpr={[1, 1.5]} camera={{ position: [0, 1.2, 5], fov: 50 }} gl={{ antialias: true }}>
              <ambientLight intensity={1} />
              <directionalLight position={[3, 5, 4]} intensity={1.6} />
              <pointLight position={[-3, -2, 2]} intensity={12} color="#7fe4ff" />
              <Molecule atoms={atoms} bonds={bonds} selected={selected} onSelect={(id) => { if (first == null) setFirst(id); setSelected(id) }} />
            </Canvas>
          </div>
          <div className="row between" style={{ padding: '0.6rem 0.8rem' }}>
            <span className="pill" style={{ direction: 'ltr' }}>{formula || '—'}</span>
            <small className="muted">ذرّات: {atoms.length} • روابط: {bonds.length}</small>
          </div>
        </div>
        <div className="card">
          <h3>الذرّات</h3>
          <div className="row">
            {Object.keys(ATOM_STYLE).map((el) => (
              <button key={el} className={`btn btn-sm ${pick === el ? 'btn-primary' : ''}`} onClick={() => setPick(el)}>{el}</button>
            ))}
          </div>
          <div className="stack" style={{ marginTop: '0.7rem' }}>
            <button className="btn btn-sm" onClick={addAtom}>＋ أضف ذرة {pick}</button>
            <button className="btn btn-sm" disabled={first == null || selected == null || first === selected} onClick={connect}>
              🔗 اربط الذرتين المختارتين
            </button>
            <button className="btn btn-sm btn-danger" disabled={!selected} onClick={removeSelected}>🗑️ احذف المختارة</button>
            <button className="btn btn-sm btn-ghost" onClick={() => { setAtoms([]); setBonds([]); setSelected(null); setFirst(null) }}>إفراغ الكانفس</button>
          </div>
          <div className="divider" />
          <h3>جزيئات جاهزة</h3>
          <div className="row">
            {Object.keys(PRESETS).map((name) => (
              <button key={name} className="btn btn-sm" onClick={() => loadPreset(name)}>{name}</button>
            ))}
          </div>
          <small className="muted" style={{ display: 'block', marginTop: '0.6rem' }}>
            أول ذرة بتختارها بتتحفظ كطرف أول للرابطة، والتانية بتتوصل بيه.
          </small>
        </div>
      </div>
    </>
  )
}

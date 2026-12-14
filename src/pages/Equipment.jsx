import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { EQUIPMENT, EQUIPMENT_CATEGORIES } from '../data/equipment.js'
import { EQUIPMENT_MODELS } from '../three/equipment3d.jsx'

// Fits whatever model is selected into the preview frame and turns it slowly so
// the shape reads at a glance.
function FittedModel({ id }) {
  const Model = EQUIPMENT_MODELS[id]
  const ref = useRef(null)
  const { camera } = useThree()

  useEffect(() => {
    const g = ref.current
    if (!g) return
    g.position.set(0, 0, 0)
    g.scale.setScalar(1)
    g.rotation.set(0, 0, 0)
    g.updateMatrixWorld(true)
    const box = new THREE.Box3().setFromObject(g)
    const size = new THREE.Vector3()
    const center = new THREE.Vector3()
    box.getSize(size)
    box.getCenter(center)
    const maxDim = Math.max(size.x, size.y, size.z) || 1
    const s = 0.62 / maxDim
    g.scale.setScalar(s)
    g.position.set(-center.x * s, -center.y * s, -center.z * s)
    camera.position.set(0, 0.12, 1.05)
    camera.lookAt(0, 0, 0)
    camera.updateProjectionMatrix()
  }, [id, camera])

  useFrame((state, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.45
  })

  return (
    <group ref={ref}>
      <Model />
    </group>
  )
}

function EquipmentPreview({ id }) {
  if (!EQUIPMENT_MODELS[id]) {
    return (
      <div style={{ height: 220, display: 'grid', placeItems: 'center' }} className="muted">
        الأداة دي لسه من غير موديل 3D
      </div>
    )
  }
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0.12, 1.05], fov: 40 }} gl={{ antialias: true }}>
      <color attach="background" args={['#061020']} />
      <ambientLight intensity={1.4} />
      <directionalLight position={[2, 3, 2]} intensity={2.2} />
      <directionalLight position={[-2, 1, -1]} intensity={0.8} color="#8fd6ff" />
      <FittedModel id={id} />
    </Canvas>
  )
}

export default function Equipment() {
  const [cat, setCat] = useState('all')
  const [q, setQ] = useState('')
  const [selected, setSelected] = useState('burette')

  const list = useMemo(
    () =>
      EQUIPMENT.filter(
        (e) =>
          (cat === 'all' || e.cat === cat) &&
          (q.trim() === '' || e.ar.includes(q) || e.en.toLowerCase().includes(q.toLowerCase()))
      ),
    [cat, q]
  )

  const sel = EQUIPMENT.find((x) => x.id === selected)

  return (
    <>
      <h1>مكتبة الأدوات المعملية</h1>
      <p className="muted">
        {EQUIPMENT.length} أداة مقسّمة على 6 مجموعات. الأدوات اللي عليها موديل 3D موجودة كمان في المعمل نفسه على طاولة
        الأدوات ولوحة السلامة، وتقدر تقف عندها وتضغط E تقرا بطاقتها.
      </p>
      <div className="grid grid-2" style={{ marginBottom: '1rem', alignItems: 'start' }}>
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ height: 220, background: '#061020' }}>
            <EquipmentPreview id={selected} />
          </div>
          <div style={{ padding: '0.5rem 0.8rem' }} className="muted">
            موديل 3D للأداة المختارة
          </div>
        </div>
        <div className="card">
          <h3>{sel ? sel.ar : 'اختار أداة'}</h3>
          <p className="muted" style={{ fontSize: '0.9rem', marginBottom: '0.4rem' }}>{sel ? sel.desc : ''}</p>
          <div style={{ fontSize: '0.88rem' }}>
            <div><strong>الوظيفة:</strong> <span className="muted">{sel ? sel.use : ''}</span></div>
            <div style={{ color: 'var(--amber)', marginTop: '0.3rem' }}><strong>سلامة:</strong> {sel ? sel.safety : ''}</div>
          </div>
        </div>
      </div>
      <div className="filters">
        <button className={cat === 'all' ? 'active' : ''} onClick={() => setCat('all')}>الكل</button>
        {EQUIPMENT_CATEGORIES.map((c) => (
          <button key={c.id} className={cat === c.id ? 'active' : ''} onClick={() => setCat(c.id)}>{c.ar}</button>
        ))}
      </div>
      <input type="search" placeholder="دوّر على أداة" value={q} onChange={(e) => setQ(e.target.value)} style={{ marginBottom: '1rem' }} />
      <div className="grid grid-2">
        {list.map((e) => (
          <div
            className="card"
            key={e.id}
            onClick={() => setSelected(e.id)}
            style={{ cursor: 'pointer', borderColor: selected === e.id ? 'var(--cyan)' : undefined }}
          >
            <div className="row between">
              <h3 style={{ margin: 0 }}>{e.ar}</h3>
              <small className="muted">{e.en}</small>
            </div>
            <p className="muted" style={{ fontSize: '0.88rem', margin: '0.4rem 0' }}>{e.desc}</p>
            <div style={{ fontSize: '0.86rem' }}>
              <div><strong>الوظيفة:</strong> <span className="muted">{e.use}</span></div>
              <div style={{ color: 'var(--amber)', marginTop: '0.25rem' }}><strong>سلامة:</strong> {e.safety}</div>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

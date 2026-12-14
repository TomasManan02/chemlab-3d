import * as THREE from 'three'
import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { BOTTLES, BOTTLE_SHELVES, EQUIPMENT_STATIONS, ROOM, SLOTS, STATIONS } from './labLayout.js'
import { CHEMICALS_BY_ID } from '../data/chemicals.js'
import { CONTAINER_TYPES } from '../simulation/engine.js'
import Label3D from './Label3D.jsx'
import ContainerMesh from './ContainerMesh.jsx'
import RoomDetail from './RoomDetail.jsx'
import { FunnelStation, ElectrolysisRig } from './BenchTools.jsx'
import { EQUIPMENT_MODELS } from './equipment3d.jsx'

const HALF_W = ROOM.width / 2
const HALF_D = ROOM.depth / 2

let floorTex = null
function floorTexture() {
  if (floorTex) return floorTex
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#3a4a57'
  ctx.fillRect(0, 0, 256, 256)
  ctx.fillStyle = '#46565f'
  ctx.fillRect(5, 5, 246, 246)
  ctx.strokeStyle = '#2b3944'
  ctx.lineWidth = 7
  ctx.strokeRect(3, 3, 250, 250)
  floorTex = new THREE.CanvasTexture(c)
  floorTex.wrapS = THREE.RepeatWrapping
  floorTex.wrapT = THREE.RepeatWrapping
  floorTex.repeat.set(20, 16)
  floorTex.colorSpace = THREE.SRGBColorSpace
  return floorTex
}

function StaticGroup({ children }) {
  const ref = useRef()
  useEffect(() => {
    if (!ref.current) return
    ref.current.traverse((o) => {
      if (o.isSprite || o.isLight) return
      o.matrixAutoUpdate = false
      o.updateMatrix()
    })
  }, [])
  return <group ref={ref}>{children}</group>
}

function Lights() {
  return (
    <>
      <ambientLight intensity={1.5} />
      <hemisphereLight args={['#eaf6ff', '#2b3b4a', 1.4]} />
      <directionalLight position={[4, 7, 5]} intensity={2.2} color="#ffffff" />
      <pointLight position={[0.5, 2.9, 0.4]} intensity={95} distance={17} decay={2} color="#ffe9cc" />
                  <pointLight position={[5.9, 1.9, -4.2]} intensity={16} distance={8} decay={2} color="#8fe3ff" />
    </>
  )
}

function Room() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[ROOM.width, ROOM.depth]} />
        <meshLambertMaterial map={floorTexture()} color="#ffffff" />
      </mesh>
      <gridHelper args={[ROOM.width, 28, '#25455f', '#1b3247']} position={[0, 0.012, 0]} />
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, ROOM.height, 0]}>
        <planeGeometry args={[ROOM.width, ROOM.depth]} />
        <meshLambertMaterial color="#243342" />
      </mesh>
      {/* walls */}
      <mesh position={[0, ROOM.height / 2, -HALF_D]}>
        <boxGeometry args={[ROOM.width, ROOM.height, 0.2]} />
        <meshLambertMaterial color="#3c5266" />
      </mesh>
      <mesh position={[0, ROOM.height / 2, HALF_D]}>
        <boxGeometry args={[ROOM.width, ROOM.height, 0.2]} />
        <meshLambertMaterial color="#35485c" />
      </mesh>
      <mesh position={[-HALF_W, ROOM.height / 2, 0]}>
        <boxGeometry args={[0.2, ROOM.height, ROOM.depth]} />
        <meshLambertMaterial color="#3a4f63" />
      </mesh>
      <mesh position={[HALF_W, ROOM.height / 2, 0]}>
        <boxGeometry args={[0.2, ROOM.height, ROOM.depth]} />
        <meshLambertMaterial color="#3a4f63" />
      </mesh>
      {/* painted dado band */}
      <mesh position={[0, 0.62, -HALF_D + 0.11]}>
        <planeGeometry args={[ROOM.width, 1.2]} />
        <meshLambertMaterial color="#1f4a5c" />
      </mesh>
      <mesh position={[-HALF_W + 0.11, 0.62, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[ROOM.depth, 1.2]} />
        <meshLambertMaterial color="#1f4a5c" />
      </mesh>
      <mesh position={[HALF_W - 0.11, 0.62, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[ROOM.depth, 1.2]} />
        <meshLambertMaterial color="#1f4a5c" />
      </mesh>
      {/* skirting */}
      <mesh position={[0, 0.12, -HALF_D + 0.12]}>
        <boxGeometry args={[ROOM.width, 0.24, 0.06]} />
        <meshLambertMaterial color="#2b4b66" />
      </mesh>
      {/* ceiling light panels */}
      {[-3.2, 0, 3.2].map((x) =>
        [-2.0, 0.9, 3.0].map((z) => (
          <mesh key={x + ':' + z} position={[x, ROOM.height - 0.05, z]} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.7, 0.62]} />
            <meshLambertMaterial color="#eaf6ff" emissive="#d8f0ff" emissiveIntensity={1.2} />
          </mesh>
        ))
      )}
      {/* windows on the back wall */}
      {[-2.6, 2.6].map((x) => (
        <mesh key={x} position={[x, 2.35, -HALF_D + 0.11]}>
          <planeGeometry args={[2.2, 1.1]} />
          <meshLambertMaterial color="#8ec9ef" emissive="#6fb8e6" emissiveIntensity={0.9} />
        </mesh>
      ))}
      {/* periodic table poster on the right wall */}
      <mesh position={[HALF_W - 0.11, 2.0, -0.4]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[2.6, 1.5]} />
        <meshLambertMaterial color="#123049" emissive="#0d2437" emissiveIntensity={0.6} />
      </mesh>
      <Label3D text="الجدول الدوري" position={[HALF_W - 0.15, 1.15, -0.4]} scale={1.1} />
      {/* wall clock style info panel on the front wall */}
      <mesh position={[0, 1.9, HALF_D - 0.11]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[2.4, 1.2]} />
        <meshLambertMaterial color="#102a41" emissive="#0b2233" emissiveIntensity={0.7} />
      </mesh>
    </group>
  )
}

function Bench({ lab }) {
  const flame = !!(lab.held && lab.held.temp > 40)
  return (
    <group>
      {/* bench base + top */}
      <mesh position={[0, 0.44, -3.08]}>
        <boxGeometry args={[9.6, 0.88, 1.05]} />
        <meshLambertMaterial color="#3d5b73" />
      </mesh>
      <mesh position={[0, 0.9, -3.08]}>
        <boxGeometry args={[9.9, 0.06, 1.15]} />
        <meshLambertMaterial color="#f2f7fa" />
      </mesh>
      {/* drawer handles */}
      {[-3.6, -1.2, 1.2, 3.6].map((x) => (
        <mesh key={x} position={[x, 0.62, -2.54]}>
          <boxGeometry args={[0.5, 0.05, 0.04]} />
          <meshLambertMaterial color="#8fb4cc" />
        </mesh>
      ))}

      {/* glassware rack */}
      <mesh position={[3.6, 1.06, -3.5]}>
        <boxGeometry args={[1.6, 0.05, 0.22]} />
        <meshLambertMaterial color="#9db9cc" />
      </mesh>
      {['take-beaker', 'take-flask', 'take-tube'].map((id) => {
        const st = STATIONS.find((s) => s.id === id)
        return (
          <group key={id} position={[st.pos[0], 0.92, st.pos[2]]}>
            <ContainerMesh container={{ kind: st.payload, volume: 0, solids: {}, temp: 25, color: '#dbeefb' }} scale={2.2} showSteam={false} />
          </group>
        )
      })}

      {/* bunsen burner */}
      <group position={[2.3, 0.92, -3.05]}>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.09, 0.11, 0.04, 20]} />
          <meshLambertMaterial color="#3b4a57" />
        </mesh>
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.022, 0.03, 0.2, 16]} />
          <meshLambertMaterial color="#b9c6d0" />
        </mesh>
        {flame && (
          <>
            <mesh position={[0, 0.3, 0]}>
              <coneGeometry args={[0.05, 0.18, 14]} />
              <meshStandardMaterial color="#7fd6ff" emissive="#4fc3f7" emissiveIntensity={2.2} transparent opacity={0.85} />
            </mesh>
            <pointLight position={[0, 0.32, 0]} intensity={4} distance={1.6} color="#9fdcff" />
          </>
        )}
      </group>

      {/* pH meter */}
      <group position={[-2.7, 0.92, -3.05]}>
        <mesh position={[0, 0.1, 0]}>
          <boxGeometry args={[0.24, 0.2, 0.16]} />
          <meshLambertMaterial color="#22323f" />
        </mesh>
        <mesh position={[0, 0.14, 0.085]}>
          <planeGeometry args={[0.17, 0.1]} />
          <meshLambertMaterial color="#0b2233" emissive="#22d3ee" emissiveIntensity={0.9} />
        </mesh>
        <mesh position={[0, 0.22, -0.02]} rotation={[0, 0, 0.2]}>
          <cylinderGeometry args={[0.008, 0.008, 0.3, 10]} />
          <meshLambertMaterial color="#cfe3ef" />
        </mesh>
      </group>

      {/* digital balance */}
      <group position={[-3.7, 0.92, -3.05]}>
        <mesh position={[0, 0.06, 0]}>
          <boxGeometry args={[0.34, 0.12, 0.3]} />
          <meshLambertMaterial color="#233340" />
        </mesh>
        <mesh position={[0, 0.13, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.015, 24]} />
          <meshLambertMaterial color="#c8d8e2" />
        </mesh>
        <mesh position={[0, 0.08, 0.16]}>
          <planeGeometry args={[0.16, 0.05]} />
          <meshLambertMaterial color="#0b2233" emissive="#34d399" emissiveIntensity={0.8} />
        </mesh>
      </group>

      {/* bench labels */}
      {STATIONS.filter((s) => ['burner', 'ph-meter', 'balance'].includes(s.id)).map((s) => (
        <Label3D key={s.id} text={s.label} position={[s.pos[0], 1.42, s.pos[2]]} scale={0.85} />
      ))}
      <Label3D text="رف الأدوات الزجاجية" position={[3.6, 1.55, -3.5]} scale={0.9} />
    </group>
  )
}

function FumeHood({ on }) {
  return (
    <group>
      <mesh position={[5.95, 0.45, -4.45]}>
        <boxGeometry args={[1.9, 0.9, 1.9]} />
        <meshLambertMaterial color="#3d5b73" />
      </mesh>
      <mesh position={[5.95, 0.93, -4.45]}>
        <boxGeometry args={[1.9, 0.06, 1.9]} />
        <meshLambertMaterial color="#f2f7fa" />
      </mesh>
      <mesh position={[5.95, 1.95, -5.4]}>
        <boxGeometry args={[1.9, 2.0, 0.06]} />
        <meshLambertMaterial color="#22384c" />
      </mesh>
      {[5.0, 6.9].map((x) => (
        <mesh key={x} position={[x, 1.95, -4.45]}>
          <boxGeometry args={[0.06, 2.0, 1.9]} />
          <meshLambertMaterial color="#22384c" />
        </mesh>
      ))}
      <mesh position={[5.95, 2.95, -4.45]}>
        <boxGeometry args={[1.96, 0.08, 1.96]} />
        <meshLambertMaterial color="#2b4a63" />
      </mesh>
      <mesh position={[5.95, 2.0, -3.52]}>
        <planeGeometry args={[1.85, 1.4]} />
        <meshStandardMaterial color="#a9dcf2" transparent opacity={on ? 0.12 : 0.34} roughness={0.05} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[5.95, 1.0, -4.45]}>
        <boxGeometry args={[1.7, 0.04, 1.6]} />
        <meshLambertMaterial color="#cfdfe9" />
      </mesh>
      {on && <pointLight position={[5.95, 2.3, -4.4]} intensity={10} distance={4.5} color="#7fe4ff" />}
      <Label3D text={on ? "دولاب الغازات: شغال" : "دولاب الغازات: مقفول"} position={[5.95, 2.6, -3.4]} scale={1} />
    </group>
  )
}

function ChemicalCabinet() {
  return (
    <group>
      <mesh position={[6.95, 1.15, -0.8]}>
        <boxGeometry args={[0.06, 2.3, 4.9]} />
        <meshLambertMaterial color="#1e3448" />
      </mesh>
      <mesh position={[6.6, 2.28, -0.8]}>
        <boxGeometry args={[0.76, 0.06, 4.9]} />
        <meshLambertMaterial color="#2b4a63" />
      </mesh>
      {[-3.2, 1.6].map((z) => (
        <mesh key={z} position={[6.6, 1.15, z]}>
          <boxGeometry args={[0.76, 2.3, 0.06]} />
          <meshLambertMaterial color="#2b4a63" />
        </mesh>
      ))}
      {BOTTLE_SHELVES.map((shelf, i) => (
        <mesh key={i} position={[shelf.x, shelf.y - 0.09, -0.8]}>
          <boxGeometry args={[0.7, 0.04, 4.8]} />
          <meshLambertMaterial color="#33546e" />
        </mesh>
      ))}
      {BOTTLES.map((b) => {
        const chem = CHEMICALS_BY_ID[b.payload]
        return (
          <group key={b.id} position={[b.pos[0], b.pos[1], b.pos[2]]}>
            <mesh position={[0, 0.07, 0]}>
              <cylinderGeometry args={[0.05, 0.05, 0.14, 16]} />
              <meshStandardMaterial color={chem.color} transparent opacity={0.85} roughness={0.25} metalness={0.1} />
            </mesh>
            <mesh position={[0, 0.15, 0]}>
              <cylinderGeometry args={[0.022, 0.022, 0.03, 12]} />
              <meshLambertMaterial color="#5a7386" />
            </mesh>
            <Label3D text={chem.ar} position={[0, 0.27, 0]} scale={0.62} />
          </group>
        )
      })}
      <Label3D text="خزانة المواد الكيميائية" position={[6.3, 2.25, 0.05]} scale={1} />
    </group>
  )
}

function SinkAndSafety() {
  return (
    <group>
      {/* counter */}
      <mesh position={[-6.25, 0.44, -1.8]}>
        <boxGeometry args={[1.3, 0.88, 3.2]} />
        <meshLambertMaterial color="#3d5b73" />
      </mesh>
      <mesh position={[-6.25, 0.9, -1.8]}>
        <boxGeometry args={[1.4, 0.06, 3.3]} />
        <meshLambertMaterial color="#f2f7fa" />
      </mesh>
      {/* basin */}
      <mesh position={[-6.25, 0.88, -1.8]}>
        <boxGeometry args={[0.8, 0.12, 0.9]} />
        <meshLambertMaterial color="#8fa8b8" />
      </mesh>
      {/* faucet */}
      <mesh position={[-6.6, 1.15, -1.8]}>
        <cylinderGeometry args={[0.02, 0.02, 0.5, 12]} />
        <meshLambertMaterial color="#c3d4de" />
      </mesh>
      <mesh position={[-6.45, 1.38, -1.8]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, 0.32, 12]} />
        <meshLambertMaterial color="#c3d4de" />
      </mesh>
      {/* eyewash */}
      <group position={[-6.25, 0.95, 0.9]}>
        <mesh>
          <cylinderGeometry args={[0.12, 0.09, 0.1, 18]} />
          <meshLambertMaterial color="#4ea88a" />
        </mesh>
        <mesh position={[0, 0.14, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 0.18, 10]} />
          <meshLambertMaterial color="#b9d6cf" />
        </mesh>
      </group>
      <Label3D text="غسالة العين" position={[-6.0, 1.35, 0.9]} scale={0.8} />
      {/* emergency shower */}
      <group position={[-6.5, 1.1, 1.6]}>
        <mesh>
          <cylinderGeometry args={[0.03, 0.03, 2.1, 12]} />
          <meshLambertMaterial color="#5b7c93" />
        </mesh>
        <mesh position={[0.25, 1.0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.03, 0.03, 0.5, 12]} />
          <meshLambertMaterial color="#5b7c93" />
        </mesh>
        <mesh position={[0.5, 0.95, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.05, 18]} />
          <meshLambertMaterial color="#8fb4cc" />
        </mesh>
      </group>
      <Label3D text="دش الطوارئ" position={[-6.2, 2.3, 1.6]} scale={0.8} />
      {/* fire extinguisher */}
      <group position={[6.85, 1.1, 3.4]}>
        <mesh>
          <cylinderGeometry args={[0.09, 0.09, 0.45, 18]} />
          <meshLambertMaterial color="#c0392b" />
        </mesh>
        <mesh position={[0, 0.27, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.08, 12]} />
          <meshLambertMaterial color="#3b4a57" />
        </mesh>
      </group>
      {/* info screen */}
      <group position={[-6.85, 1.75, 3.2]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <planeGeometry args={[1.1, 0.66]} />
          <meshLambertMaterial color="#062033" emissive="#0e7490" emissiveIntensity={1.1} />
        </mesh>
      </group>
      <Label3D text="شاشة إرشادات المعمل" position={[-6.5, 2.25, 3.2]} scale={0.85} />
    </group>
  )
}

// Sprite label that hides once the player is close enough for the HUD prompt to
// carry the name, so bench labels never stack up in the middle of the screen.
function NearLabel({ text, position, scale = 0.6, hideWithin = 1.35 }) {
  const ref = useRef(null)
  const tmp = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ camera }) => {
    const g = ref.current
    if (!g) return
    const d = camera.position.distanceTo(g.getWorldPosition(tmp))
    g.visible = d > hideWithin
  })
  return (
    <group ref={ref} position={position}>
      <Label3D text={text} position={[0, 0, 0]} scale={scale} />
    </group>
  )
}

function EquipmentBench() {
  return (
    <group>
      {EQUIPMENT_STATIONS.map((st, i) => {
        const Model = EQUIPMENT_MODELS[st.payload]
        if (!Model) return null
        const isPpe = st.kind === 'ppe'
        return (
          <group key={st.id} position={[st.pos[0], st.pos[1], st.pos[2]]} rotation={isPpe ? [Math.PI / 2, 0, 0] : [0, 0.4, 0]}>
            <Model />
            {!isPpe && (
              <NearLabel text={st.label} position={[0, i % 2 === 0 ? 0.3 : 0.52, 0]} scale={0.42} />
            )}
          </group>
        )
      })}
      <NearLabel text="طاولة الأدوات والأجهزة" position={[-2.5, 1.85, 1.35]} scale={0.62} />
      <Label3D text="معدات السلامة الشخصية" position={[-2.55, 1.95, 5.3]} scale={0.8} />
    </group>
  )
}

function SlotContainers({ lab }) {
  return (
    <group>
      {SLOTS.map((slot) => {
        const c = lab.containers.find((x) => x.slot === slot.id)
        return (
          <group key={slot.id} position={[slot.pos[0], slot.pos[1], slot.pos[2]]}>
            {c ? (
              <>
                <ContainerMesh container={c} scale={2.2} />
                <Label3D
                  text={CONTAINER_TYPES[c.kind].ar}
                  position={[0, CONTAINER_TYPES[c.kind].height * 2.2 + 0.18, 0]}
                  scale={0.7}
                />
              </>
            ) : (
              <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.1, 0.13, 24]} />
                <meshStandardMaterial color="#6f9bb8" transparent opacity={0.5} side={THREE.DoubleSide} />
              </mesh>
            )}
          </group>
        )
      })}
    </group>
  )
}

function Props() {
  return (
    <group>
      {[-3.2, 0, 3.2].map((x) => (
        <group key={x} position={[x, 0, -1.9]}>
          <mesh position={[0, 0.55, 0]}>
            <cylinderGeometry args={[0.2, 0.2, 0.06, 20]} />
            <meshLambertMaterial color="#2f4a63" />
          </mesh>
          <mesh position={[0, 0.27, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.55, 12]} />
            <meshLambertMaterial color="#7d94a8" />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 1.2, -3.58]}>
        <boxGeometry args={[9.9, 0.55, 0.04]} />
        <meshLambertMaterial color="#3d5972" />
      </mesh>
      <mesh position={[-6.8, 1.9, -3.0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[2.4, 0.05, 0.32]} />
        <meshLambertMaterial color="#8fa8b8" />
      </mesh>
      {[-3.9, -3.3, -2.7, -2.1].map((z) => (
        <mesh key={z} position={[-6.8, 2.03, z]}>
          <cylinderGeometry args={[0.06, 0.06, 0.2, 16]} />
          <meshStandardMaterial color="#bfe4f7" transparent opacity={0.6} roughness={0.1} />
        </mesh>
      ))}
      <mesh position={[-6.88, 1.75, 2.0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[1.8, 1.0]} />
        <meshLambertMaterial color="#dfe9f0" />
      </mesh>
      <Label3D text="قواعد المعمل" position={[-6.55, 2.42, 2.0]} scale={0.8} />
      <mesh position={[-5.2, 0.25, 3.4]}>
        <cylinderGeometry args={[0.22, 0.2, 0.5, 18]} />
        <meshLambertMaterial color="#3f5a73" />
      </mesh>
      <Label3D text="سلة النفايات" position={[-5.2, 0.7, 3.4]} scale={0.7} />
    </group>
  )
}

export default function LabScene({ lab }) {
  return (
    <>
      <color attach="background" args={['#0b1a29']} />
      <fog attach="fog" args={['#0b1a29', 20, 42]} />
      <Lights />
      <StaticGroup>
      <Room />
      <Bench lab={lab} />
      <FumeHood on={lab.hoodOn} />
      <ChemicalCabinet />
      <SinkAndSafety />
      <Props />
      <RoomDetail />
      <group scale={1.25}><FunnelStation /></group>
      </StaticGroup>
      <group scale={1.35}><ElectrolysisRig state={lab.electrolysis} /></group>
      <EquipmentBench />
      <SlotContainers lab={lab} />
    </>
  )
}

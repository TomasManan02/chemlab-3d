import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import Label3D from './Label3D.jsx'

const metal = { color: '#a9bcc9', metalness: 0.85, roughness: 0.3 }
const glass = { color: '#dff3ff', transparent: true, opacity: 0.3, roughness: 0.06 }

export function FunnelStation() {
  return (
    <group position={[-4.4, 0.92, -3.05]}>
      <mesh position={[0, 0.01, 0]}>
        <boxGeometry args={[0.3, 0.02, 0.22]} />
        <meshStandardMaterial {...metal} />
      </mesh>
      <mesh position={[-0.12, 0.24, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 0.48, 10]} />
        <meshStandardMaterial {...metal} />
      </mesh>
      <mesh position={[0, 0.36, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.075, 0.008, 8, 24]} />
        <meshStandardMaterial {...metal} />
      </mesh>
      <mesh position={[0, 0.4, 0]}>
        <coneGeometry args={[0.075, 0.13, 20, 1, true]} />
        <meshPhysicalMaterial {...glass} side={2} />
      </mesh>
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.014, 0.014, 0.1, 12]} />
        <meshPhysicalMaterial {...glass} />
      </mesh>
      <mesh position={[0, 0.4, 0]}>
        <coneGeometry args={[0.062, 0.1, 18, 1, true]} />
        <meshStandardMaterial color="#f4f8fa" roughness={0.9} side={2} />
      </mesh>
      <group position={[0, 0.06, 0]}>
        <mesh position={[0, 0.05, 0]}>
          <coneGeometry args={[0.06, 0.1, 18]} />
          <meshPhysicalMaterial {...glass} />
        </mesh>
        <mesh position={[0, 0.13, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.08, 12]} />
          <meshPhysicalMaterial {...glass} />
        </mesh>
      </group>
      <Label3D text="قمع الترشيح" position={[0, 0.62, 0]} scale={0.75} />
    </group>
  )
}

export function ElectrolysisRig({ state }) {
  const bubbles = useRef()
  const on = !!(state && state.on)
  const h2 = state ? state.h2 : 0
  const o2 = state ? state.o2 : 0

  useFrame((s) => {
    if (!bubbles.current) return
    bubbles.current.visible = on
    bubbles.current.children.forEach((b, i) => {
      const t = (s.clock.elapsedTime * 0.7 + i * 0.22) % 1
      b.position.y = 0.06 + t * 0.16
      b.position.x = (i % 2 === 0 ? -1 : 1) * 0.07 + Math.sin(t * 6 + i) * 0.01
      b.scale.setScalar(0.6 + Math.sin(t * Math.PI))
    })
  })

  return (
    <group position={[4.55, 0.92, -3.05]}>
      <mesh position={[0, 0.09, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.18, 24, 1, true]} />
        <meshPhysicalMaterial {...glass} side={2} />
      </mesh>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.01, 24]} />
        <meshPhysicalMaterial {...glass} />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.11, 0.11, 0.15, 24]} />
        <meshStandardMaterial color="#9fd6ef" transparent opacity={0.55} roughness={0.2} />
      </mesh>
      {[-0.07, 0.07].map((x) => (
        <mesh key={x} position={[x, 0.2, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.24, 10]} />
          <meshStandardMaterial color="#3b4a57" metalness={0.5} roughness={0.5} />
        </mesh>
      ))}
      {[-0.07, 0.07].map((x, i) => {
        const fill = i === 0 ? Math.min(1, h2 / 40) : Math.min(1, o2 / 20)
        return (
          <group key={'t' + x} position={[x, 0.3, 0]}>
            <mesh>
              <cylinderGeometry args={[0.022, 0.022, 0.18, 14, 1, true]} />
              <meshPhysicalMaterial {...glass} side={2} />
            </mesh>
            <mesh position={[0, 0.09 - fill * 0.09, 0]}>
              <cylinderGeometry args={[0.019, 0.019, Math.max(0.002, fill * 0.17), 12]} />
              <meshStandardMaterial color="#ffffff" transparent opacity={0.75} />
            </mesh>
          </group>
        )
      })}
      <group ref={bubbles}>
        {Array.from({ length: 6 }).map((_, i) => (
          <mesh key={i} position={[0, 0.06, 0]}>
            <sphereGeometry args={[0.01, 8, 8]} />
            <meshStandardMaterial color="#ffffff" emissive="#bfefff" emissiveIntensity={0.4} />
          </mesh>
        ))}
      </group>
      <group position={[0.24, 0.06, 0]}>
        <mesh>
          <boxGeometry args={[0.16, 0.12, 0.12]} />
          <meshStandardMaterial color="#22323f" metalness={0.4} roughness={0.5} />
        </mesh>
        <mesh position={[-0.085, 0.02, 0]}>
          <sphereGeometry args={[0.014, 10, 10]} />
          <meshStandardMaterial color={on ? '#34d399' : '#64748b'} emissive={on ? '#34d399' : '#000000'} emissiveIntensity={on ? 1.4 : 0} />
        </mesh>
        <mesh position={[0, 0.02, 0.061]}>
          <planeGeometry args={[0.1, 0.05]} />
          <meshStandardMaterial color="#0b2233" emissive="#22d3ee" emissiveIntensity={0.6} />
        </mesh>
      </group>
      <mesh position={[0.12, 0.22, 0]} rotation={[0, 0, Math.PI / 2.6]}>
        <cylinderGeometry args={[0.004, 0.004, 0.22, 8]} />
        <meshStandardMaterial color="#c0392b" />
      </mesh>
      <mesh position={[-0.12, 0.22, 0]} rotation={[0, 0, -Math.PI / 2.6]}>
        <cylinderGeometry args={[0.004, 0.004, 0.22, 8]} />
        <meshStandardMaterial color="#2b6cb0" />
      </mesh>
      <Label3D text={on ? 'تحليل كهربائي: شغال' : 'جهاز التحليل الكهربائي'} position={[0, 0.66, 0]} scale={0.8} />
    </group>
  )
}

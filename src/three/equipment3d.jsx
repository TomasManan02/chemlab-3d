import * as THREE from 'three'

const STEEL = { color: '#b9c6d0', metalness: 0.85, roughness: 0.28 }
const GLASSM = { color: '#dff3ff', transparent: true, opacity: 0.32, roughness: 0.06, side: THREE.DoubleSide }

export function Burette() {
  return (
    <group>
      <mesh position={[-0.13, 0.02, 0]}>
        <boxGeometry args={[0.24, 0.02, 0.16]} />
        <meshStandardMaterial {...STEEL} />
      </mesh>
      <mesh position={[-0.13, 0.3, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 0.56, 10]} />
        <meshStandardMaterial {...STEEL} />
      </mesh>
      <mesh position={[-0.03, 0.42, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.006, 0.006, 0.2, 8]} />
        <meshStandardMaterial {...STEEL} />
      </mesh>
      <mesh position={[0.06, 0.3, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.5, 14, 1, true]} />
        <meshStandardMaterial {...GLASSM} />
      </mesh>
      <mesh position={[0.06, 0.14, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 0.1, 10]} />
        <meshStandardMaterial {...GLASSM} />
      </mesh>
      <mesh position={[0.06, 0.09, 0]}>
        <sphereGeometry args={[0.014, 10, 10]} />
        <meshStandardMaterial color="#e8f2fb" roughness={0.4} />
      </mesh>
      <mesh position={[0.06, 0.28, 0]}>
        <cylinderGeometry args={[0.009, 0.009, 0.4, 12]} />
        <meshStandardMaterial color="#9fd6ef" transparent opacity={0.6} />
      </mesh>
    </group>
  )
}

export function GraduatedCylinder() {
  return (
    <group>
      <mesh position={[0, 0.01, 0]}>
        <cylinderGeometry args={[0.055, 0.055, 0.02, 18]} />
        <meshStandardMaterial {...GLASSM} />
      </mesh>
      <mesh position={[0, 0.16, 0]}>
        <cylinderGeometry args={[0.032, 0.032, 0.28, 18, 1, true]} />
        <meshStandardMaterial {...GLASSM} />
      </mesh>
      <mesh position={[0, 0.09, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.12, 18]} />
        <meshStandardMaterial color="#cfe9ff" transparent opacity={0.7} />
      </mesh>
      {[0.1, 0.16, 0.22, 0.27].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <torusGeometry args={[0.033, 0.002, 6, 18]} />
          <meshStandardMaterial color="#8fb4cc" />
        </mesh>
      ))}
    </group>
  )
}

export function VolumetricFlask() {
  return (
    <group>
      <mesh position={[0, 0.07, 0]}>
        <sphereGeometry args={[0.07, 20, 16]} />
        <meshStandardMaterial {...GLASSM} />
      </mesh>
      <mesh position={[0, 0.19, 0]}>
        <cylinderGeometry args={[0.016, 0.02, 0.16, 14, 1, true]} />
        <meshStandardMaterial {...GLASSM} />
      </mesh>
      <mesh position={[0, 0.055, 0]}>
        <sphereGeometry args={[0.062, 18, 14]} />
        <meshStandardMaterial color="#cfe9ff" transparent opacity={0.55} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <torusGeometry args={[0.017, 0.002, 6, 16]} />
        <meshStandardMaterial color="#22d3ee" />
      </mesh>
    </group>
  )
}

export function SeparatingFunnel() {
  return (
    <group>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.02, 16]} />
        <meshStandardMaterial {...STEEL} />
      </mesh>
      <mesh position={[-0.09, 0.2, 0]}>
        <cylinderGeometry args={[0.007, 0.007, 0.4, 8]} />
        <meshStandardMaterial {...STEEL} />
      </mesh>
      <mesh position={[0, 0.24, 0]}>
        <sphereGeometry args={[0.075, 20, 16]} />
        <meshStandardMaterial {...GLASSM} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <sphereGeometry args={[0.07, 18, 14]} />
        <meshStandardMaterial color="#cfe9ff" transparent opacity={0.5} />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.01, 0.01, 0.12, 10]} />
        <meshStandardMaterial {...GLASSM} />
      </mesh>
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.014, 0.014, 0.02, 10]} />
        <meshStandardMaterial color="#e8f2fb" />
      </mesh>
    </group>
  )
}

export function HotPlate({ on }) {
  return (
    <group>
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[0.3, 0.1, 0.26]} />
        <meshStandardMaterial color="#22323f" metalness={0.35} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.11, 0]}>
        <cylinderGeometry args={[0.11, 0.11, 0.02, 24]} />
        <meshStandardMaterial color={on ? '#c0392b' : '#4a5b68'} emissive={on ? '#8c2d22' : '#000000'} emissiveIntensity={on ? 0.9 : 0} />
      </mesh>
      <mesh position={[0.09, 0.07, 0.14]}>
        <boxGeometry args={[0.05, 0.03, 0.02]} />
        <meshStandardMaterial color="#0b2233" emissive="#22d3ee" emissiveIntensity={0.6} />
      </mesh>
    </group>
  )
}

export function TripodGauze() {
  return (
    <group>
      {[0, 2.09, 4.19].map((a) => (
        <mesh key={a} position={[Math.cos(a) * 0.09, 0.11, Math.sin(a) * 0.09]} rotation={[Math.cos(a) * 0.2, 0, -Math.sin(a) * 0.2]}>
          <cylinderGeometry args={[0.005, 0.005, 0.22, 8]} />
          <meshStandardMaterial {...STEEL} />
        </mesh>
      ))}
      <mesh position={[0, 0.22, 0]}>
        <torusGeometry args={[0.09, 0.005, 8, 20]} />
        <meshStandardMaterial {...STEEL} />
      </mesh>
      <mesh position={[0, 0.225, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.006, 20]} />
        <meshStandardMaterial color="#8d9aa5" metalness={0.6} roughness={0.5} />
      </mesh>
    </group>
  )
}

export function Pipette() {
  return (
    <group>
      <mesh position={[0, 0.16, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 0.32, 12, 1, true]} />
        <meshStandardMaterial {...GLASSM} />
      </mesh>
      <mesh position={[0, 0.34, 0]}>
        <sphereGeometry args={[0.018, 12, 10]} />
        <meshStandardMaterial color="#c0392b" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.006, 0.006, 0.12, 10]} />
        <meshStandardMaterial color="#9fd6ef" transparent opacity={0.6} />
      </mesh>
    </group>
  )
}

export function Spatula() {
  return (
    <group>
      <mesh position={[0, 0.03, 0]} rotation={[0, 0, Math.PI / 2]}>
        <boxGeometry args={[0.24, 0.006, 0.02]} />
        <meshStandardMaterial {...STEEL} />
      </mesh>
      <mesh position={[0.13, 0.03, 0]} rotation={[0, 0, 0]}>
        <boxGeometry args={[0.06, 0.004, 0.03]} />
        <meshStandardMaterial {...STEEL} />
      </mesh>
    </group>
  )
}

export function Tongs() {
  return (
    <group>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, 0.03, s * 0.012]} rotation={[0, 0, s * 0.05]}>
          <boxGeometry args={[0.26, 0.006, 0.012]} />
          <meshStandardMaterial {...STEEL} />
        </mesh>
      ))}
      <mesh position={[-0.13, 0.03, 0]}>
        <torusGeometry args={[0.014, 0.005, 8, 14]} />
        <meshStandardMaterial {...STEEL} />
      </mesh>
    </group>
  )
}

export function WatchGlass() {
  return (
    <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <sphereGeometry args={[0.07, 20, 10, 0, Math.PI * 2, 0, Math.PI / 6]} />
      <meshStandardMaterial {...GLASSM} />
    </mesh>
  )
}

export function Goggles() {
  return (
    <group>
      <mesh position={[0, 0.02, 0]}>
        <boxGeometry args={[0.16, 0.05, 0.05]} />
        <meshStandardMaterial color="#0f2a3d" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.02, 0.027]}>
        <planeGeometry args={[0.14, 0.04]} />
        <meshStandardMaterial color="#9fd6ef" transparent opacity={0.55} />
      </mesh>
      <mesh position={[0, 0.02, 0]}>
        <torusGeometry args={[0.075, 0.008, 8, 20, Math.PI]} />
        <meshStandardMaterial color="#22323f" />
      </mesh>
    </group>
  )
}

export function Gloves() {
  return (
    <group>
      {[0, 0.05].map((x, i) => (
        <group key={x} position={[x, 0.02, i * 0.02]}>
          <mesh position={[0, 0.02, 0]}>
            <boxGeometry args={[0.05, 0.09, 0.02]} />
            <meshStandardMaterial color="#4fa3c7" roughness={0.8} />
          </mesh>
          {[-0.015, 0, 0.015].map((dx) => (
            <mesh key={dx} position={[dx, 0.08, 0]}>
              <cylinderGeometry args={[0.006, 0.006, 0.04, 8]} />
              <meshStandardMaterial color="#4fa3c7" roughness={0.8} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

export function LabCoat() {
  return (
    <group>
      <mesh position={[0, 0.16, 0]}>
        <boxGeometry args={[0.24, 0.34, 0.08]} />
        <meshStandardMaterial color="#f2f7fa" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[0.16, 0.1, 0.07]} />
        <meshStandardMaterial color="#e6eef4" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.18, 0.042]}>
        <boxGeometry args={[0.012, 0.3, 0.004]} />
        <meshStandardMaterial color="#c8d6e0" />
      </mesh>
    </group>
  )
}

export const EQUIPMENT_MODELS = {
  burette: Burette,
  'graduated-cylinder': GraduatedCylinder,
  'volumetric-flask': VolumetricFlask,
  'separating-funnel': SeparatingFunnel,
  'hot-plate': HotPlate,
  tripod: TripodGauze,
  'wire-gauze': TripodGauze,
  pipette: Pipette,
  dropper: Pipette,
  spatula: Spatula,
  tongs: Tongs,
  'watch-glass': WatchGlass,
  goggles: Goggles,
  gloves: Gloves,
  'lab-coat': LabCoat,
}

export default EQUIPMENT_MODELS

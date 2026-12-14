import * as THREE from 'three'
import Label3D from './Label3D.jsx'
import { ROOM } from './labLayout.js'

const HALF_W = ROOM.width / 2
const HALF_D = ROOM.depth / 2

// Extra furniture and wall dressing so the room reads as a real laboratory
// from the moment the student walks in.
export default function RoomDetail() {
  return (
    <group>
      {/* island bench in the middle-left of the room */}
      <group position={[-2.2, 0, 1.7]}>
        <mesh position={[0, 0.44, 0]}>
          <boxGeometry args={[3.2, 0.88, 1.0]} />
          <meshStandardMaterial color="#22405a" roughness={0.7} metalness={0.12} />
        </mesh>
        <mesh position={[0, 0.9, 0]}>
          <boxGeometry args={[3.3, 0.07, 1.1]} />
          <meshStandardMaterial color="#e2eef5" roughness={0.32} metalness={0.05} />
        </mesh>
        {[-1.0, 1.0].map((x) => (
          <mesh key={x} position={[x, 0.62, 0.52]}>
            <boxGeometry args={[0.42, 0.05, 0.04]} />
            <meshStandardMaterial color="#8fb4cc" metalness={0.7} roughness={0.3} />
          </mesh>
        ))}
        {/* rack of test tubes on the island */}
        <mesh position={[-1.1, 1.02, -0.2]}>
          <boxGeometry args={[0.7, 0.04, 0.16]} />
          <meshStandardMaterial color="#9db9cc" metalness={0.4} roughness={0.45} />
        </mesh>
        {[-1.35, -1.15, -0.95, -0.75].map((x) => (
          <mesh key={x} position={[x, 1.11, -0.2]}>
            <cylinderGeometry args={[0.028, 0.028, 0.16, 12]} />
            <meshPhysicalMaterial color="#dff3ff" transparent opacity={0.55} roughness={0.08} />
          </mesh>
        ))}
        {/* wash bottle + beaker set */}
        <mesh position={[0.9, 1.03, -0.15]}>
          <cylinderGeometry args={[0.06, 0.07, 0.2, 16]} />
          <meshPhysicalMaterial color="#cfe9ff" transparent opacity={0.5} roughness={0.1} />
        </mesh>
        <mesh position={[0.55, 0.99, 0.18]}>
          <cylinderGeometry args={[0.07, 0.06, 0.12, 18]} />
          <meshPhysicalMaterial color="#dff3ff" transparent opacity={0.45} roughness={0.1} />
        </mesh>
        <Label3D text="طاولة معمل وسط القاعة" position={[0, 1.32, 0]} scale={0.8} />
      </group>

      {/* wall cabinets with glass doors above the back bench */}
      {[-3.2, -1.0, 1.2, 3.4].map((x) => (
        <group key={x} position={[x, 2.35, -HALF_D + 0.22]}>
          <mesh>
            <boxGeometry args={[1.9, 1.0, 0.4]} />
            <meshStandardMaterial color="#264a66" roughness={0.65} metalness={0.15} />
          </mesh>
          <mesh position={[0, 0, 0.21]}>
            <planeGeometry args={[1.7, 0.85]} />
            <meshPhysicalMaterial color="#bfe4f7" transparent opacity={0.28} roughness={0.06} />
          </mesh>
          <mesh position={[0, 0, 0.16]}>
            <boxGeometry args={[1.6, 0.03, 0.02]} />
            <meshStandardMaterial color="#9fc0d6" metalness={0.6} roughness={0.35} />
          </mesh>
          {[-0.55, 0, 0.55].map((cx) => (
            <mesh key={cx} position={[cx, 0.18, 0.02]}>
              <cylinderGeometry args={[0.05, 0.05, 0.22, 14]} />
              <meshPhysicalMaterial color="#cfe9ff" transparent opacity={0.5} roughness={0.1} />
            </mesh>
          ))}
        </group>
      ))}

      {/* ceiling duct + extractors */}
      <mesh position={[0, ROOM.height - 0.35, -0.2]}>
        <boxGeometry args={[ROOM.width - 1.2, 0.3, 0.5]} />
        <meshStandardMaterial color="#33495c" roughness={0.6} metalness={0.4} />
      </mesh>
      {[-4.0, 4.0].map((x) => (
        <mesh key={x} position={[x, ROOM.height - 0.6, -0.2]}>
          <boxGeometry args={[0.9, 0.3, 0.9]} />
          <meshStandardMaterial color="#3c5568" roughness={0.55} metalness={0.35} />
        </mesh>
      ))}

      {/* door on the front wall with exit sign */}
      <group position={[-3.4, 0, HALF_D - 0.14]}>
        <mesh position={[0, 1.05, 0]}>
          <boxGeometry args={[1.3, 2.1, 0.08]} />
          <meshStandardMaterial color="#2f4a63" roughness={0.7} />
        </mesh>
        <mesh position={[0.45, 1.05, -0.06]}>
          <boxGeometry args={[0.06, 0.06, 0.1]} />
          <meshStandardMaterial color="#c9d7e2" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0, 2.35, -0.06]}>
          <planeGeometry args={[0.9, 0.3]} />
          <meshStandardMaterial color="#0f7a3f" emissive="#12a053" emissiveIntensity={0.9} />
        </mesh>
        <Label3D text="مخرج الطوارئ" position={[0, 2.75, -0.1]} scale={0.75} />
      </group>

      {/* first aid + fire blanket + safety signage on the front wall */}
      <group position={[3.6, 1.5, HALF_D - 0.14]}>
        <mesh>
          <boxGeometry args={[0.6, 0.6, 0.14]} />
          <meshStandardMaterial color="#e7eef4" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0, -0.08]}>
          <planeGeometry args={[0.16, 0.05]} />
          <meshStandardMaterial color="#c0392b" />
        </mesh>
        <mesh position={[0, 0, -0.08]}>
          <planeGeometry args={[0.05, 0.16]} />
          <meshStandardMaterial color="#c0392b" />
        </mesh>
        <Label3D text="صندوق إسعافات أولية" position={[0, 0.45, -0.12]} scale={0.7} />
      </group>
      <mesh position={[1.4, 1.6, HALF_D - 0.14]}>
        <boxGeometry args={[0.5, 0.7, 0.12]} />
        <meshStandardMaterial color="#b23b2f" roughness={0.7} />
      </mesh>
      <Label3D text="بطانية حريق" position={[1.4, 2.1, HALF_D - 0.2]} scale={0.7} />

      {/* wall clock on the back wall */}
      <group position={[5.4, 2.6, -HALF_D + 0.14]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh>
          <cylinderGeometry args={[0.22, 0.22, 0.05, 24]} />
          <meshStandardMaterial color="#e8f2fb" roughness={0.5} />
        </mesh>
      </group>

      {/* reagent trolley next to the chemical cabinet */}
      <group position={[5.5, 0, 2.6]}>
        <mesh position={[0, 0.45, 0]}>
          <boxGeometry args={[0.7, 0.06, 0.5]} />
          <meshStandardMaterial color="#9fb6c6" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.85, 0]}>
          <boxGeometry args={[0.7, 0.05, 0.5]} />
          <meshStandardMaterial color="#9fb6c6" metalness={0.6} roughness={0.35} />
        </mesh>
        {[[-0.3, -0.2], [0.3, -0.2], [-0.3, 0.2], [0.3, 0.2]].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.22, z]}>
            <cylinderGeometry args={[0.02, 0.02, 0.44, 8]} />
            <meshStandardMaterial color="#7d94a8" metalness={0.7} roughness={0.3} />
          </mesh>
        ))}
        {[-0.2, 0.05, 0.25].map((x) => (
          <mesh key={x} position={[x, 0.58, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.16, 14]} />
            <meshPhysicalMaterial color="#cfe9ff" transparent opacity={0.55} roughness={0.1} />
          </mesh>
        ))}
        <Label3D text="عربة نقل الأدوات" position={[0, 1.15, 0]} scale={0.7} />
      </group>

      {/* hazard signs on the wall above the bench */}
      <mesh position={[-4.6, 2.3, -HALF_D + 0.14]}>
        <planeGeometry args={[0.45, 0.45]} />
        <meshStandardMaterial color="#f6b73c" />
      </mesh>
      <Label3D text="ممنوع الأكل والشرب" position={[-4.6, 2.85, -HALF_D + 0.2]} scale={0.65} />

      {/* gas taps and sockets above the bench */}
      {[-2.4, 0, 2.4].map((x) => (
        <group key={x} position={[x, 1.12, -HALF_D + 0.16]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh>
            <cylinderGeometry args={[0.035, 0.035, 0.08, 12]} />
            <meshStandardMaterial color="#b9c6d0" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[0.35, 0, 0]}>
            <boxGeometry args={[0.12, 0.12, 0.04]} />
            <meshStandardMaterial color="#e8f2fb" roughness={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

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
      <group position={[-2.5, 0, 0.9]}>
        <mesh position={[0, 0.44, 0]}>
          <boxGeometry args={[2.8, 0.88, 0.95]} />
          <meshLambertMaterial color="#3d5b73" />
        </mesh>
        <mesh position={[0, 0.9, 0]}>
          <boxGeometry args={[2.9, 0.07, 1.05]} />
          <meshLambertMaterial color="#7a5636" />
        </mesh>
        {[-1.0, 1.0].map((x) => (
          <mesh key={x} position={[x, 0.62, 0.52]}>
            <boxGeometry args={[0.42, 0.05, 0.04]} />
            <meshLambertMaterial color="#8fb4cc" />
          </mesh>
        ))}
        {/* rack of test tubes on the island */}
        <mesh position={[-1.1, 1.02, -0.2]}>
          <boxGeometry args={[0.7, 0.04, 0.16]} />
          <meshLambertMaterial color="#9db9cc" />
        </mesh>
        {[-1.35, -1.15, -0.95, -0.75].map((x) => (
          <mesh key={x} position={[x, 1.11, -0.2]}>
            <cylinderGeometry args={[0.028, 0.028, 0.16, 12]} />
            <meshStandardMaterial color="#dff3ff" transparent opacity={0.55} roughness={0.08} />
          </mesh>
        ))}
        {/* wash bottle + beaker set */}
        <mesh position={[0.9, 1.03, -0.15]}>
          <cylinderGeometry args={[0.06, 0.07, 0.2, 16]} />
          <meshStandardMaterial color="#cfe9ff" transparent opacity={0.5} roughness={0.1} />
        </mesh>
        <mesh position={[0.55, 0.99, 0.18]}>
          <cylinderGeometry args={[0.07, 0.06, 0.12, 18]} />
          <meshStandardMaterial color="#dff3ff" transparent opacity={0.45} roughness={0.1} />
        </mesh>
        <Label3D text="طاولة معمل وسط القاعة" position={[0, 1.32, 0]} scale={0.8} />
      </group>

      {/* wall cabinets with glass doors above the back bench */}
      {[-3.2, -1.0, 1.2, 3.4].map((x) => (
        <group key={x} position={[x, 2.35, -HALF_D + 0.22]}>
          <mesh>
            <boxGeometry args={[1.9, 1.0, 0.4]} />
            <meshLambertMaterial color="#c9d6de" />
          </mesh>
          <mesh position={[0, 0, 0.21]}>
            <planeGeometry args={[1.7, 0.85]} />
            <meshStandardMaterial color="#bfe4f7" transparent opacity={0.28} roughness={0.06} />
          </mesh>
          <mesh position={[0, 0, 0.16]}>
            <boxGeometry args={[1.6, 0.03, 0.02]} />
            <meshLambertMaterial color="#9fc0d6" />
          </mesh>
          {[-0.55, 0, 0.55].map((cx) => (
            <mesh key={cx} position={[cx, 0.18, 0.02]}>
              <cylinderGeometry args={[0.05, 0.05, 0.22, 14]} />
              <meshStandardMaterial color="#cfe9ff" transparent opacity={0.5} roughness={0.1} />
            </mesh>
          ))}
        </group>
      ))}

      {/* ceiling duct + extractors */}
      <mesh position={[0, ROOM.height - 0.35, -0.2]}>
        <boxGeometry args={[ROOM.width - 1.2, 0.3, 0.5]} />
        <meshLambertMaterial color="#33495c" />
      </mesh>
      {[-4.0, 4.0].map((x) => (
        <mesh key={x} position={[x, ROOM.height - 0.6, -0.2]}>
          <boxGeometry args={[0.9, 0.3, 0.9]} />
          <meshLambertMaterial color="#3c5568" />
        </mesh>
      ))}

      {/* door on the front wall with exit sign */}
      <group position={[-3.4, 0, HALF_D - 0.14]}>
        <mesh position={[0, 1.05, 0]}>
          <boxGeometry args={[1.3, 2.1, 0.08]} />
          <meshLambertMaterial color="#4a6b84" />
        </mesh>
        <mesh position={[0.45, 1.05, -0.06]}>
          <boxGeometry args={[0.06, 0.06, 0.1]} />
          <meshLambertMaterial color="#c9d7e2" />
        </mesh>
        <mesh position={[0, 2.35, -0.06]}>
          <planeGeometry args={[0.9, 0.3]} />
          <meshLambertMaterial color="#0f7a3f" emissive="#12a053" emissiveIntensity={0.9} />
        </mesh>
        <Label3D text="مخرج الطوارئ" position={[0, 2.75, -0.1]} scale={0.75} />
      </group>

      {/* first aid + fire blanket + safety signage on the front wall */}
      <group position={[3.6, 1.5, HALF_D - 0.14]}>
        <mesh>
          <boxGeometry args={[0.6, 0.6, 0.14]} />
          <meshLambertMaterial color="#e7eef4" />
        </mesh>
        <mesh position={[0, 0, -0.08]}>
          <planeGeometry args={[0.16, 0.05]} />
          <meshLambertMaterial color="#c0392b" />
        </mesh>
        <mesh position={[0, 0, -0.08]}>
          <planeGeometry args={[0.05, 0.16]} />
          <meshLambertMaterial color="#c0392b" />
        </mesh>
        <Label3D text="صندوق إسعافات أولية" position={[0, 0.45, -0.12]} scale={0.7} />
      </group>
      <mesh position={[1.4, 1.6, HALF_D - 0.14]}>
        <boxGeometry args={[0.5, 0.7, 0.12]} />
        <meshLambertMaterial color="#b23b2f" />
      </mesh>
      <Label3D text="بطانية حريق" position={[1.4, 2.1, HALF_D - 0.2]} scale={0.7} />

      {/* wall clock on the back wall */}
      <group position={[5.4, 2.6, -HALF_D + 0.14]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh>
          <cylinderGeometry args={[0.22, 0.22, 0.05, 24]} />
          <meshLambertMaterial color="#e8f2fb" />
        </mesh>
      </group>

      {/* reagent trolley next to the chemical cabinet */}
      <group position={[5.5, 0, 2.6]}>
        <mesh position={[0, 0.45, 0]}>
          <boxGeometry args={[0.7, 0.06, 0.5]} />
          <meshLambertMaterial color="#9fb6c6" />
        </mesh>
        <mesh position={[0, 0.85, 0]}>
          <boxGeometry args={[0.7, 0.05, 0.5]} />
          <meshLambertMaterial color="#9fb6c6" />
        </mesh>
        {[[-0.3, -0.2], [0.3, -0.2], [-0.3, 0.2], [0.3, 0.2]].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.22, z]}>
            <cylinderGeometry args={[0.02, 0.02, 0.44, 8]} />
            <meshLambertMaterial color="#7d94a8" />
          </mesh>
        ))}
        {[-0.2, 0.05, 0.25].map((x) => (
          <mesh key={x} position={[x, 0.58, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.16, 14]} />
            <meshStandardMaterial color="#cfe9ff" transparent opacity={0.55} roughness={0.1} />
          </mesh>
        ))}
        <Label3D text="عربة نقل الأدوات" position={[0, 1.15, 0]} scale={0.7} />
      </group>

      {/* hazard signs on the wall above the bench */}
      <mesh position={[-4.6, 2.3, -HALF_D + 0.14]}>
        <planeGeometry args={[0.45, 0.45]} />
        <meshLambertMaterial color="#f6b73c" />
      </mesh>
      <Label3D text="ممنوع الأكل والشرب" position={[-4.6, 2.85, -HALF_D + 0.2]} scale={0.65} />

      {/* gas taps and sockets above the bench */}
      {[-2.4, 0, 2.4].map((x) => (
        <group key={x} position={[x, 1.12, -HALF_D + 0.16]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh>
            <cylinderGeometry args={[0.035, 0.035, 0.08, 12]} />
            <meshLambertMaterial color="#b9c6d0" />
          </mesh>
          <mesh position={[0.35, 0, 0]}>
            <boxGeometry args={[0.12, 0.12, 0.04]} />
            <meshLambertMaterial color="#e8f2fb" />
          </mesh>
        </group>
      ))}
    </group>
  )
}

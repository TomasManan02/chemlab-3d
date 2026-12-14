import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { CONTAINER_TYPES } from '../simulation/engine.js'

// Visual glassware: glass shell, liquid level, precipitate layer, gas bubbles
// and steam. Purely a visual approximation of what the engine reported.
export default function ContainerMesh({ container, scale = 2.2, showSteam = true }) {
  const t = CONTAINER_TYPES[container.kind] || CONTAINER_TYPES.beaker
  const r = t.radius * scale
  const h = t.height * scale
  const fill = container.volume > 0 ? Math.min(1, container.volume / t.capacity) : 0
  const liquidH = Math.max(0.004, h * 0.82 * fill)
  const bubblesRef = useRef()
  const steamRef = useRef()
  const t0 = useMemo(() => Math.random() * 10, [])

  useFrame((state) => {
    const time = state.clock.elapsedTime + t0
    if (bubblesRef.current) {
      bubblesRef.current.children.forEach((b, i) => {
        const p = ((time * 0.55 + i * 0.18) % 1)
        b.position.y = -h * 0.35 + p * liquidH
        b.position.x = Math.sin(time * 2 + i) * r * 0.45
        b.position.z = Math.cos(time * 1.7 + i) * r * 0.45
        b.scale.setScalar(0.6 + Math.sin(p * Math.PI) * 0.9)
      })
    }
    if (steamRef.current) {
      steamRef.current.children.forEach((s, i) => {
        const p = ((time * 0.35 + i * 0.25) % 1)
        s.position.y = h * 0.4 + p * h * 0.9
        s.position.x = Math.sin(time * 1.4 + i * 2) * r * 0.4
        s.scale.setScalar(0.5 + p)
        s.material.opacity = 0.5 * (1 - p)
      })
    }
  })

  const liquidColor = container.color || '#cfe9ff'

  return (
    <group>
      {/* glass body */}
      <mesh position={[0, h / 2, 0]}>
        <cylinderGeometry args={[r, r, h, 28, 1, true]} />
        <meshStandardMaterial
          color="#dff3ff"
          transparent
          opacity={0.26}
          roughness={0.05}
          metalness={0}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      {/* bottom */}
      <mesh position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[r, 28]} />
        <meshStandardMaterial color="#dff3ff" transparent opacity={0.35} roughness={0.05} side={THREE.DoubleSide} />
      </mesh>
      {/* rim */}
      <mesh position={[0, h, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[r * 0.96, r * 1.03, 28]} />
        <meshStandardMaterial color="#bfe4f7" transparent opacity={0.55} side={THREE.DoubleSide} />
      </mesh>

      {fill > 0 && (
        <mesh position={[0, 0.006 + liquidH / 2, 0]}>
          <cylinderGeometry args={[r * 0.93, r * 0.93, liquidH, 28]} />
          <meshStandardMaterial
            color={liquidColor}
            transparent
            opacity={0.88}
            roughness={0.15}
            metalness={0.05}
            emissive={liquidColor}
            emissiveIntensity={0.14}
          />
        </mesh>
      )}

      {container.precipitate && (
        <mesh position={[0, 0.012, 0]}>
          <cylinderGeometry args={[r * 0.88, r * 0.88, Math.min(0.03, h * 0.25), 24]} />
          <meshStandardMaterial color={container.precipitate.color} roughness={0.9} />
        </mesh>
      )}
      {container.deposit && (
        <mesh position={[0, 0.02, 0]}>
          <sphereGeometry args={[r * 0.5, 14, 10]} />
          <meshStandardMaterial color={container.deposit.color} roughness={0.55} metalness={0.5} />
        </mesh>
      )}

      {container.gas && (
        <group ref={bubblesRef}>
          {Array.from({ length: 6 }).map((_, i) => (
            <mesh key={i} position={[0, 0, 0]}>
              <sphereGeometry args={[r * 0.12, 8, 8]} />
              <meshStandardMaterial color="#ffffff" transparent opacity={0.65} emissive="#bfefff" emissiveIntensity={0.3} />
            </mesh>
          ))}
        </group>
      )}

      {showSteam && container.temp > 75 && (
        <group ref={steamRef}>
          {Array.from({ length: 4 }).map((_, i) => (
            <mesh key={i} position={[0, h * 0.5, 0]}>
              <sphereGeometry args={[r * 0.22, 8, 8]} />
              <meshStandardMaterial color="#ffffff" transparent opacity={0.4} depthWrite={false} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  )
}

import { Canvas, useFrame } from '@react-three/fiber'
import { useRef } from 'react'

function Shell({ radius, count, speed }) {
  const ref = useRef()
  useFrame((state) => {
    if (ref.current) ref.current.rotation.y = state.clock.elapsedTime * speed
  })
  return (
    <group ref={ref} rotation={[Math.PI / 2.4, 0, 0.2]}>
      <mesh>
        <torusGeometry args={[radius, 0.006, 8, 64]} />
        <meshStandardMaterial color="#2a6f8f" emissive="#1d5f7a" emissiveIntensity={0.5} />
      </mesh>
      {Array.from({ length: count }).map((_, i) => {
        const a = (i / count) * Math.PI * 2
        return (
          <mesh key={i} position={[Math.cos(a) * radius, Math.sin(a) * radius, 0]}>
            <sphereGeometry args={[0.035, 10, 10]} />
            <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.1} />
          </mesh>
        )
      })}
    </group>
  )
}

export default function AtomModel({ shells }) {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0.4, 2.8], fov: 50 }} gl={{ antialias: true }}>
      <ambientLight intensity={1.1} />
      <pointLight position={[2, 3, 3]} intensity={22} />
      <mesh>
        <sphereGeometry args={[0.22, 24, 24]} />
        <meshStandardMaterial color="#f6b73c" emissive="#a86f10" emissiveIntensity={0.6} />
      </mesh>
      {shells.map((count, i) => (
        <Shell key={i} radius={0.45 + i * 0.32} count={count} speed={0.5 / (i + 1)} />
      ))}
    </Canvas>
  )
}

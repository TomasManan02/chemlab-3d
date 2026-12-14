import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense } from 'react'
import LabScene from './LabScene.jsx'

function AutoOrbit() {
  const { camera } = useThree()
  useFrame((state) => {
    const t = state.clock.elapsedTime * 0.09
    camera.position.set(Math.sin(t) * 6.2, 2.3 + Math.sin(t * 0.7) * 0.2, Math.cos(t) * 5.2)
    camera.lookAt(0, 0.95, -2.6)
  })
  return null
}

// Slow orbiting preview of the real laboratory scene, used on the home page.
export default function PreviewCanvas() {
  return (
    <Canvas
      className="hero-canvas"
      dpr={[1, 1.5]}
      camera={{ fov: 55, position: [6, 2.7, 5], near: 0.1, far: 60 }}
      gl={{ antialias: true }}
    >
      <Suspense fallback={null}>
        <LabScene lab={{ containers: [], hoodOn: true, held: null }} />
        <AutoOrbit />
      </Suspense>
    </Canvas>
  )
}

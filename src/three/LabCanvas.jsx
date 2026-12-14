import { Canvas } from '@react-three/fiber'
import { Suspense, useMemo } from 'react'
import LabScene from './LabScene.jsx'
import Player from './Player.jsx'
import { BOTTLES, PLAYER_START, SLOTS, STATIONS } from './labLayout.js'
import { CONTAINER_TYPES } from '../simulation/engine.js'

export function buildInteractables(lab) {
  const list = [...STATIONS, ...BOTTLES]
  SLOTS.forEach((slot) => {
    const container = lab.containers.find((c) => c.slot === slot.id)
    list.push({
      id: `slot-${slot.id}`,
      kind: 'slot',
      slotId: slot.id,
      containerId: container ? container.id : null,
      pos: slot.pos,
      radius: 2.0,
      label: container ? CONTAINER_TYPES[container.kind].ar : 'مكان فاضي على الطاولة',
    })
  })
  return list
}

export default function LabCanvas({ lab, input, onFocus, onLockChange, paused }) {
  const interactables = useMemo(() => buildInteractables(lab), [lab.containers])
  return (
    <Canvas
      className="lab-canvas"
      dpr={[1, 1.5]}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      camera={{ fov: 72, near: 0.05, far: 60, position: PLAYER_START }}
      onCreated={({ gl }) => {
        gl.toneMappingExposure = 1.05
      }}
    >
      <Suspense fallback={null}>
        <LabScene lab={lab} />
        <Player
          input={input}
          interactables={interactables}
          onFocus={onFocus}
          onLockChange={onLockChange}
          paused={paused}
          held={lab.held}
        />
      </Suspense>
    </Canvas>
  )
}

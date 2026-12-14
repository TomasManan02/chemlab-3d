import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { BLOCKERS, BOUNDS, PLAYER_START } from './labLayout.js'
import ContainerMesh from './ContainerMesh.jsx'

const PLAYER_RADIUS = 0.32

function blocked(x, z) {
  return BLOCKERS.some((b) => x > b.x1 - PLAYER_RADIUS && x < b.x2 + PLAYER_RADIUS && z > b.z1 - PLAYER_RADIUS && z < b.z2 + PLAYER_RADIUS)
}

// First-person controller: WASD + mouse look with pointer lock, touch joystick
// and drag-to-look on phones, collision against the room and furniture.
export default function Player({ input, interactables, onFocus, onLockChange, paused, held }) {
  const { camera, gl } = useThree()
  const state = useRef({
    pos: new THREE.Vector3(...PLAYER_START),
    yaw: 0,
    pitch: -0.2,
    vel: new THREE.Vector3(),
  })
  const handRef = useRef()
  const focusRef = useRef(null)
  const lastCheck = useRef(0)
  const tmp = useMemo(() => new THREE.Vector3(), [])
  const handOffset = useMemo(() => new THREE.Vector3(0.26, -0.22, -0.78), [])

  useEffect(() => {
    const el = gl.domElement

    const onKeyDown = (e) => {
      input.keys[e.code] = true
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault()
    }
    const onKeyUp = (e) => {
      input.keys[e.code] = false
    }
    const onMouseMove = (e) => {
      if (document.pointerLockElement !== el) return
      state.current.yaw -= e.movementX * 0.0022
      state.current.pitch -= e.movementY * 0.0022
      state.current.pitch = Math.max(-1.2, Math.min(1.1, state.current.pitch))
    }
    const onLock = () => {
      onLockChange(document.pointerLockElement === el)
    }
    const requestLock = () => {
      if (document.pointerLockElement === el) return
      if (el.requestPointerLock) el.requestPointerLock()
    }
    const click = () => requestLock()

    let dragId = null
    let lastX = 0
    let lastY = 0
    const onPointerDown = (e) => {
      if (e.pointerType === 'mouse') return
      dragId = e.pointerId
      lastX = e.clientX
      lastY = e.clientY
    }
    const onPointerMove = (e) => {
      if (dragId !== e.pointerId) return
      const dx = e.clientX - lastX
      const dy = e.clientY - lastY
      lastX = e.clientX
      lastY = e.clientY
      input.look.x += dx
      input.look.y += dy
    }
    const onPointerUp = (e) => {
      if (dragId === e.pointerId) dragId = null
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('pointerlockchange', onLock)
    el.addEventListener('click', click)
    el.addEventListener('pointerdown', onPointerDown)
    el.addEventListener('pointermove', onPointerMove)
    el.addEventListener('pointerup', onPointerUp)
    el.addEventListener('pointercancel', onPointerUp)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      document.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('pointerlockchange', onLock)
      el.removeEventListener('click', click)
      el.removeEventListener('pointerdown', onPointerDown)
      el.removeEventListener('pointermove', onPointerMove)
      el.removeEventListener('pointerup', onPointerUp)
      el.removeEventListener('pointercancel', onPointerUp)
    }
  }, [gl, input, onLockChange])

  useFrame((_, dt) => {
    const s = state.current
    const delta = Math.min(dt, 0.05)
    if (input.teleport) {
      s.pos.set(input.teleport[0], 1.62, input.teleport[1])
      if (input.teleport.length > 2) s.yaw = input.teleport[2]
      input.teleport = null
    }
    input.pos = [s.pos.x, s.pos.z]

    // touch look
    if (input.look.x || input.look.y) {
      s.yaw -= input.look.x * 0.005
      s.pitch -= input.look.y * 0.005
      s.pitch = Math.max(-1.2, Math.min(1.1, s.pitch))
      input.look.x = 0
      input.look.y = 0
    }

    if (!paused) {
      const keys = input.keys
      let fwd = (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) - (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0)
      let strafe = (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) - (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0)
      fwd += input.move.y
      strafe += input.move.x
      const len = Math.hypot(fwd, strafe)
      if (len > 1) {
        fwd /= len
        strafe /= len
      }
      const speed = (keys['ShiftLeft'] || keys['ShiftRight'] ? 4.4 : 2.5) * delta
      if (fwd || strafe) {
        const sin = Math.sin(s.yaw)
        const cos = Math.cos(s.yaw)
        const dx = (-sin * fwd + cos * strafe) * speed
        const dz = (-cos * fwd - sin * strafe) * speed
        const nx = Math.max(-BOUNDS.x, Math.min(BOUNDS.x, s.pos.x + dx))
        const nz = Math.max(-BOUNDS.z, Math.min(BOUNDS.z, s.pos.z + dz))
        if (!blocked(nx, s.pos.z)) s.pos.x = nx
        if (!blocked(s.pos.x, nz)) s.pos.z = nz
      }
    }

    camera.position.copy(s.pos)
    camera.rotation.set(s.pitch, s.yaw, 0, 'YXZ')

    if (handRef.current) {
      camera.localToWorld(tmp.copy(handOffset))
      handRef.current.position.copy(tmp)
      handRef.current.quaternion.copy(camera.quaternion)
    }

    // focus detection
    const now = performance.now()
    if (now - lastCheck.current > 80 && interactables) {
      lastCheck.current = now
      const fx = -Math.sin(s.yaw)
      const fz = -Math.cos(s.yaw)
      let best = null
      let bestDist = Infinity
      for (const it of interactables) {
        const dx = it.pos[0] - s.pos.x
        const dz = it.pos[2] - s.pos.z
        const dist = Math.hypot(dx, dz)
        if (dist > (it.radius || 2)) continue
        const dot = (dx / (dist || 1)) * fx + (dz / (dist || 1)) * fz
        if (dot < 0.15 && dist > 0.8) continue
        if (dist < bestDist) {
          bestDist = dist
          best = it
        }
      }
      if ((best && best.id) !== focusRef.current) {
        focusRef.current = best ? best.id : null
        onFocus(best)
      }
    }
  })

  return (
    <group ref={handRef} visible={!!held}>
      {held && <ContainerMesh container={held} scale={1.2} showSteam={false} />}
    </group>
  )
}

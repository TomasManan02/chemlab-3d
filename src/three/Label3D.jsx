import { useMemo } from 'react'
import * as THREE from 'three'

// Sprite label with Arabic text drawn on a canvas texture, so Arabic shaping is
// done by the browser font stack instead of a bitmap font.
export default function Label3D({ text, position, scale = 1, tone = 'dark' }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 128
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, 512, 128)
    if (tone === 'dark') {
      ctx.fillStyle = 'rgba(6, 15, 29, 0.88)'
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.75)'
      ctx.fillRect(4, 24, 504, 80)
      ctx.strokeRect(4, 24, 504, 80)
      ctx.fillStyle = '#e8f2fb'
    } else {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)'
      ctx.fillRect(4, 24, 504, 80)
      ctx.fillStyle = '#0a1a2f'
    }
    ctx.font = 'bold 42px Cairo, "Segoe UI", sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.direction = 'rtl'
    ctx.fillText(text, 256, 66, 480)
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }, [text, tone])

  return (
    <sprite position={position} scale={[0.66 * scale, 0.165 * scale, 1]}>
      <spriteMaterial map={texture} transparent depthWrite={false} />
    </sprite>
  )
}

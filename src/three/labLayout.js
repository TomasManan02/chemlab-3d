// Spatial layout of the 3D laboratory. Positions are in metres.
import { CHEMICALS } from '../data/chemicals.js'

export const ROOM = { width: 14, depth: 11, height: 3.2 }
export const PLAYER_START = [0, 1.62, 4.3]
export const BENCH = { x1: -4.8, x2: 4.8, z1: -3.65, z2: -2.5, top: 0.92 }

export const SLOTS = [
  { id: 'slot1', pos: [-1.7, 0.92, -3.05] },
  { id: 'slot2', pos: [-0.3, 0.92, -3.05] },
  { id: 'slot3', pos: [1.1, 0.92, -3.05] },
]

export const STATIONS = [
  { id: 'take-beaker', kind: 'take', payload: 'beaker', pos: [3.15, 0.92, -3.05], radius: 1.9, label: 'كأس زجاجي ٢٥٠ مل' },
  { id: 'take-flask', kind: 'take', payload: 'flask', pos: [3.6, 0.92, -3.05], radius: 1.9, label: 'دورق مخروطي ٢٥٠ مل' },
  { id: 'take-tube', kind: 'take', payload: 'tube', pos: [4.05, 0.92, -3.05], radius: 1.9, label: 'أنبوبة اختبار' },
  { id: 'burner', kind: 'burner', pos: [2.3, 0.92, -3.05], radius: 2.0, label: 'موقد بنزن' },
  { id: 'filter', kind: 'filter', pos: [-4.4, 0.92, -3.05], radius: 1.9, label: 'قمع الترشيح' },
  { id: 'electrolysis', kind: 'electrolysis', pos: [4.55, 0.92, -3.05], radius: 2.0, label: 'جهاز التحليل الكهربائي' },
  { id: 'ph-meter', kind: 'ph', pos: [-2.7, 0.92, -3.05], radius: 1.9, label: 'جهاز قياس pH' },
  { id: 'balance', kind: 'balance', pos: [-3.7, 0.92, -3.05], radius: 1.9, label: 'ميزان رقمي' },
  { id: 'sink', kind: 'sink', pos: [-6.0, 0.92, -1.8], radius: 2.0, label: 'حوض الغسيل' },
  { id: 'hood', kind: 'hood', pos: [5.95, 1.25, -3.25], radius: 2.3, label: 'دولاب الغازات (Fume Hood)' },
  { id: 'eyewash', kind: 'info', pos: [-6.2, 0.95, 0.9], radius: 1.8, label: 'غسالة العين (Eyewash)' },
  { id: 'extinguisher', kind: 'info', pos: [6.85, 1.35, 3.4], radius: 1.8, label: 'طفاية حريق CO₂' },
  { id: 'info-screen', kind: 'info', pos: [-6.85, 1.75, 3.2], radius: 1.9, label: 'شاشة إرشادات المعمل' },
]

// Reagent bottles live on two shelves of the chemical cabinet along the right wall.
export const BOTTLE_SHELVES = [
  { y: 1.09, x: 6.52, zStart: -2.9, gap: 0.5, count: 9 },
  { y: 1.64, x: 6.52, zStart: -2.9, gap: 0.5, count: 8 },
]

export const BOTTLES = CHEMICALS.map((chem, i) => {
  const shelf = i < BOTTLE_SHELVES[0].count ? BOTTLE_SHELVES[0] : BOTTLE_SHELVES[1]
  const index = i < BOTTLE_SHELVES[0].count ? i : i - BOTTLE_SHELVES[0].count
  return {
    id: `bottle-${chem.id}`,
    kind: 'bottle',
    payload: chem.id,
    pos: [shelf.x, shelf.y, shelf.zStart + index * shelf.gap],
    radius: 2.0,
    label: chem.ar,
  }
})

// Simple axis-aligned colliders (x1,z1)-(x2,z2) for walls and furniture.
export const BLOCKERS = [
  { x1: BENCH.x1, z1: BENCH.z1, x2: BENCH.x2, z2: BENCH.z2 },
  { x1: 6.05, z1: -3.35, x2: 7.1, z2: 1.7 },
  { x1: -7.1, z1: -3.45, x2: -5.55, z2: -0.1 },
  { x1: -3.85, z1: 1.15, x2: -0.55, z2: 2.3 },
  { x1: 5.1, z1: 2.3, x2: 5.95, z2: 2.95 },
  { x1: 4.9, z1: -5.5, x2: 7.1, z2: -3.55 },
  { x1: -7.1, z1: -5.5, x2: -6.4, z2: 5.5 },
]

export const BOUNDS = { x: 6.6, z: 5.15 }

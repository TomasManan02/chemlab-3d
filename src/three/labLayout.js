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
export const EQUIPMENT_STATIONS = [
  { id: 'eq-burette', kind: 'equipment', payload: 'burette', pos: [-3.7, 0.9, 1.05], radius: 1.9, label: 'سحاحة' },
  { id: 'eq-cylinder', kind: 'equipment', payload: 'graduated-cylinder', pos: [-3.22, 0.9, 1.05], radius: 1.9, label: 'أسطوانة مدرّجة' },
  { id: 'eq-volflask', kind: 'equipment', payload: 'volumetric-flask', pos: [-2.74, 0.9, 1.05], radius: 1.9, label: 'دورق حجمي' },
  { id: 'eq-sepfunnel', kind: 'equipment', payload: 'separating-funnel', pos: [-2.26, 0.9, 1.05], radius: 1.9, label: 'قمع فصل' },
  { id: 'eq-hotplate', kind: 'hotplate', payload: 'hot-plate', pos: [-1.78, 0.9, 1.05], radius: 1.9, label: 'سطح تسخين' },
  { id: 'eq-tripod', kind: 'equipment', payload: 'tripod', pos: [-1.36, 0.9, 1.05], radius: 1.9, label: 'حامل ثلاثي' },
  { id: 'eq-pipette', kind: 'equipment', payload: 'pipette', pos: [-3.6, 0.9, 0.62], radius: 1.9, label: 'ماصة' },
  { id: 'eq-spatula', kind: 'equipment', payload: 'spatula', pos: [-3.05, 0.9, 0.62], radius: 1.9, label: 'ملعقة' },
  { id: 'eq-tongs', kind: 'equipment', payload: 'tongs', pos: [-2.5, 0.9, 0.62], radius: 1.9, label: 'ماسك' },
  { id: 'eq-watchglass', kind: 'equipment', payload: 'watch-glass', pos: [-1.95, 0.9, 0.62], radius: 1.9, label: 'زجاجة ساعة' },
  { id: 'eq-goggles', kind: 'ppe', payload: 'goggles', pos: [-2.95, 1.5, 5.32], radius: 1.8, label: 'نظارة واقية' },
  { id: 'eq-gloves', kind: 'ppe', payload: 'gloves', pos: [-2.55, 1.5, 5.32], radius: 1.8, label: 'جوانتي' },
  { id: 'eq-coat', kind: 'ppe', payload: 'lab-coat', pos: [-2.15, 1.45, 5.32], radius: 1.8, label: 'بالطو المعمل' },
]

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
  { x1: -3.95, z1: 0.35, x2: -1.05, z2: 1.45 },
  { x1: 5.1, z1: 2.3, x2: 5.95, z2: 2.95 },
  { x1: 4.9, z1: -5.5, x2: 7.1, z2: -3.55 },
  { x1: -7.1, z1: -5.5, x2: -6.4, z2: 5.5 },
]

export const BOUNDS = { x: 6.6, z: 5.15 }

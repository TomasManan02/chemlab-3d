// Rule-based chemistry engine.
// It only ever reports outcomes that exist in the reaction library (reactions.js).
// Any combination without a verified rule is reported as "unsupported" instead of
// inventing a result. Quantities are simplified: when a rule fires the engine
// assumes equivalent (stoichiometric) amounts, which is stated in the UI.

import { CHEMICALS_BY_ID } from '../data/chemicals.js'
import { RULES } from './reactions.js'

export const CONTAINER_TYPES = {
  beaker: { ar: 'كأس زجاجي', en: 'Beaker', capacity: 250, radius: 0.055, height: 0.11 },
  flask: { ar: 'دورق مخروطي', en: 'Conical flask', capacity: 250, radius: 0.05, height: 0.13 },
  tube: { ar: 'أنبوبة اختبار', en: 'Test tube', capacity: 30, radius: 0.014, height: 0.12 },
}

let seq = 0
export function newContainer(kind = 'beaker') {
  seq += 1
  return {
    id: `c${seq}-${Math.random().toString(36).slice(2, 7)}`,
    kind,
    volume: 0,
    species: {},
    solids: {},
    temp: 25,
    ph: 7,
    color: '#dbeefb',
    gas: null,
    precipitate: null,
    deposit: null,
    applied: [],
    label: 'فاضي',
  }
}

export function hexToRgb(hex) {
  const h = hex.replace('#', '')
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
}
function rgbToHex(r, g, b) {
  const f = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')
  return `#${f(r)}${f(g)}${f(b)}`
}

export function indicatorColor(ph) {
  if (ph <= 2) return '#e14b3c'
  if (ph <= 4) return '#ef8b2c'
  if (ph <= 6) return '#e8d13a'
  if (ph < 8) return '#57b85a'
  if (ph < 10) return '#2f8fd8'
  return '#7b4fbf'
}

export function indicatorName(ph) {
  if (ph <= 3) return 'أحمر قوي: وسط حمضي قوي'
  if (ph <= 5) return 'برتقالي/أصفر: حمضي'
  if (ph < 8) return 'أخضر: متعادل تقريبًا'
  if (ph < 10) return 'أزرق: قلوي'
  return 'بنفسجي: قلوي قوي'
}

function recolor(c) {
  if (c.species.indicator) return indicatorColor(c.ph)
  const entries = Object.entries(c.species)
  if (!entries.length) return Object.keys(c.solids).length ? '#d9c9a6' : '#dbeefb'
  let r = 0, g = 0, b = 0, w = 0
  for (const [id, ml] of entries) {
    const chem = CHEMICALS_BY_ID[id]
    if (!chem || !chem.color) continue
    const [rr, gg, bb] = hexToRgb(chem.color)
    const weight = id === 'water' ? ml * 0.3 : ml
    r += rr * weight; g += gg * weight; b += bb * weight; w += weight
  }
  if (!w) return '#dbeefb'
  return rgbToHex(r / w, g / w, b / w)
}

function recomputePh(c) {
  let total = 0, wsum = 0
  for (const [id, ml] of Object.entries(c.species)) {
    const chem = CHEMICALS_BY_ID[id]
    if (!chem || chem.ph == null) continue
    total += chem.ph * ml; wsum += ml
  }
  if (wsum > 0) c.ph = Math.round((total / wsum) * 10) / 10
}

function findRule(c) {
  return RULES.find((rule) => {
    if (c.applied.includes(rule.id)) return false
    if (rule.requiresGas && c.gas !== rule.requiresGas) return false
    return rule.requires.every((id) => c.species[id] || c.solids[id])
  })
}

function labelFor(c) {
  const names = []
  for (const id of Object.keys(c.species)) {
    const chem = CHEMICALS_BY_ID[id]
    if (chem && id !== 'water') names.push(chem.ar)
  }
  for (const id of Object.keys(c.solids)) {
    const chem = CHEMICALS_BY_ID[id]
    if (chem) names.push(chem.ar)
  }
  if (!names.length) return c.volume > 0 ? 'ماء' : 'فاضي'
  return names.slice(0, 3).join(' + ')
}

export function describeContainer(c) {
  if (!c) return 'فاضي'
  const parts = []
  if (c.volume > 0) parts.push(`${Math.round(c.volume)} مل`)
  if (c.gas) parts.push(`غاز ${c.gas}`)
  if (c.precipitate) parts.push(`راسب ${c.precipitate.ar}`)
  return `${labelFor(c)}${parts.length ? ' — ' + parts.join('، ') : ''}`
}

export function attemptAdd(container, chemId, opts = {}) {
  const chem = CHEMICALS_BY_ID[chemId]
  if (!chem) return { ok: false, message: 'مادة غير معروفة في المخزن.' }
  const cap = CONTAINER_TYPES[container.kind].capacity
  const amount = opts.amount != null ? Number(opts.amount) : chem.dose
  if (chem.state === 'liquid' && container.volume + amount > cap) {
    return { ok: false, message: `${CONTAINER_TYPES[container.kind].ar} سعته ${cap} مل، ومش هيكفي الكمية دي. افرغ الإناء الأول.` }
  }

  const draft = {
    ...container,
    species: { ...container.species },
    solids: { ...container.solids },
    applied: [...container.applied],
  }
  if (chem.state === 'solid') {
    draft.solids[chemId] = (draft.solids[chemId] || 0) + amount
  } else {
    draft.species[chemId] = (draft.species[chemId] || 0) + amount
    draft.volume += amount
  }
  recomputePh(draft)

  const rule = findRule(draft)
  if (rule && rule.needsHood && !opts.hoodOn) {
    return {
      ok: false,
      blocked: true,
      ruleId: rule.id,
      message: `التفاعل ده بينتج غاز ${rule.gas} ومحتاج دولاب الغازات شغال. شغّل دولاب الغازات ثم جرّب تاني.`,
    }
  }

  if (!rule) {
    draft.color = recolor(draft)
    draft.label = labelFor(draft)
    const reactiveCount =
      Object.keys(draft.species).filter((k) => k !== 'water').length + Object.keys(draft.solids).length
    const unsupported = reactiveCount > 1 && !draft.species.indicator
    return {
      ok: true,
      container: draft,
      event: {
        status: unsupported ? 'unsupported' : 'added',
        title: unsupported ? 'مفيش قاعدة متحققة للخليط ده' : `اتضاف: ${chem.ar}`,
        message: unsupported
          ? 'المواد موجودة مع بعض في الإناء، لكن المحاكاة ماعندهاش قاعدة علمية متحققة للتفاعل ده، فمش هتطلع نتيجة مخترعة. جرّب مادة تانية أو راجع جدول التجارب.'
          : `${chem.ar} اتضاف للإناء (${chem.state === 'solid' ? amount + ' جم' : amount + ' مل'}).`,
      },
    }
  }

  return applyRule(draft, rule)
}

function applyRule(draft, rule) {
  rule.consumes.forEach((id) => {
    delete draft.species[id]
    delete draft.solids[id]
  })
  rule.products.forEach((id) => {
    const p = CHEMICALS_BY_ID[id]
    if (!p) return
    if (p.state === 'solid') draft.solids[id] = (draft.solids[id] || 0) + 2
    else draft.species[id] = (draft.species[id] || 0) + 15
  })

  draft.temp = Math.min(120, Math.round((draft.temp + (rule.deltaT || 0)) * 10) / 10)
  if (rule.ph != null) draft.ph = rule.ph
  draft.gas = rule.gas || draft.gas
  if (rule.precipitate) draft.precipitate = rule.precipitate
  if (rule.deposit) draft.deposit = rule.deposit
  draft.applied = [...draft.applied, rule.id]
  draft.color = rule.color || recolor(draft)
  if (draft.species.indicator) draft.color = indicatorColor(draft.ph)
  draft.label = rule.name

  return {
    ok: true,
    container: draft,
    event: {
      status: rule.kind,
      ruleId: rule.id,
      title: rule.name,
      equation: rule.equation,
      observations: rule.observations,
      explanation: rule.explanation,
      safety: rule.safety,
      hazard: rule.hazard,
      message: `حصل تفاعل: ${rule.name}`,
    },
  }
}

export function mergeInto(target, source, opts = {}) {
  const cap = CONTAINER_TYPES[target.kind].capacity
  if (target.volume + source.volume > cap) {
    return { ok: false, message: `${CONTAINER_TYPES[target.kind].ar} مش هيكفي المحتوى كله (السعة ${cap} مل).` }
  }
  const draft = {
    ...target,
    species: { ...target.species },
    solids: { ...target.solids },
    applied: [...target.applied],
    volume: target.volume + source.volume,
  }
  Object.entries(source.species).forEach(([id, ml]) => {
    draft.species[id] = (draft.species[id] || 0) + ml
  })
  Object.entries(source.solids).forEach(([id, g]) => {
    draft.solids[id] = (draft.solids[id] || 0) + g
  })
  if (source.gas) draft.gas = source.gas
  recomputePh(draft)
  const rule = findRule(draft)
  if (rule && rule.needsHood && !opts.hoodOn) {
    return { ok: false, blocked: true, message: `التفاعل ده بينتج غاز ${rule.gas} ومحتاج دولاب الغازات شغال.` }
  }
  if (!rule) {
    draft.color = recolor(draft)
    draft.label = labelFor(draft)
    return {
      ok: true,
      container: draft,
      event: { status: 'added', title: 'تم السكب', message: 'المحتوى اتسكب في الإناء. مفيش تفاعل متحقق بين المواد دي.' },
    }
  }
  return applyRule(draft, rule)
}

export function heatContainer(container) {
  const c = { ...container, species: { ...container.species }, solids: { ...container.solids } }
  c.temp = Math.min(120, Math.round((c.temp + 40) * 10) / 10)
  const messages = [`درجة الحرارة بقت ${c.temp}°س`]
  if (c.temp >= 100 && c.volume > 0) {
    const evap = Math.min(c.volume, 10)
    const water = c.species.water || 0
    const takeFromWater = Math.min(water, evap)
    if (takeFromWater > 0) {
      c.species.water = water - takeFromWater
      if (c.species.water <= 0) delete c.species.water
      c.volume -= takeFromWater
    } else {
      const factor = (c.volume - evap) / c.volume
      Object.keys(c.species).forEach((k) => {
        c.species[k] = Math.round(c.species[k] * factor)
        if (c.species[k] <= 0) delete c.species[k]
      })
      c.volume -= evap
    }
    messages.push('الماء بيتبخر (فقاعات بخار).')
    if (c.volume <= 8) {
      if (c.species.nacl) {
        c.solids.nacl_solid = (c.solids.nacl_solid || 0) + 2
        delete c.species.nacl
        messages.push('بدأت بلورات ملح أبيض تظهر في القاع.')
      }
      if (c.species.cuso4) {
        c.solids.cuso4_solid = (c.solids.cuso4_solid || 0) + 2
        delete c.species.cuso4
        messages.push('بلورات كبريتات نحاس زرقاء بدأت تتكوّن.')
      }
    }
  } else if (c.temp >= 60) {
    messages.push('المحلول بقى سخن: أي تفاعل غازي هيبقى أسرع مع الحرارة.')
  }
  c.color = recolor(c)
  c.label = labelFor(c)
  return { ok: true, container: c, event: { status: 'heat', title: 'تسخين', messages } }
}

export function coolContainer(container) {
  return { ...container, temp: 25, label: container.label }
}

export function rinseContainer(container) {
  const fresh = newContainer(container.kind)
  fresh.id = container.id
  return fresh
}

export function measureContainer(container, kind) {
  if (kind === 'ph') {
    return { kind: 'ph', value: container.ph, text: `pH = ${container.ph} (${phWord(container.ph)})` }
  }
  if (kind === 'mass') {
    const liquidMass = container.volume
    const solidMass = Object.values(container.solids).reduce((a, b) => a + b, 0)
    const total = Math.round((liquidMass + solidMass) * 10) / 10
    return { kind: 'mass', value: total, text: `الكتلة = ${total} جم (المحتوى فقط)` }
  }
  if (kind === 'temp') {
    return { kind: 'temp', value: container.temp, text: `درجة الحرارة = ${container.temp}°س` }
  }
  return { kind: 'volume', value: Math.round(container.volume), text: `الحجم = ${Math.round(container.volume)} مل` }
}

export function phWord(ph) {
  if (ph <= 3) return 'حمضي قوي'
  if (ph < 6.5) return 'حمضي'
  if (ph <= 7.5) return 'متعادل'
  if (ph < 11) return 'قلوي'
  return 'قلوي قوي'
}

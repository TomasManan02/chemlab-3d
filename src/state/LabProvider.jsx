import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {
  CONTAINER_TYPES,
  attemptAdd,
  coolContainer,
  describeContainer,
  heatContainer,
  measureContainer,
  mergeInto,
  newContainer,
  rinseContainer,
} from '../simulation/engine.js'

const SLOTS = ['slot1', 'slot2', 'slot3']
const Ctx = createContext(null)

export function useLab() {
  return useContext(Ctx)
}

const EMPTY_LAB = { containers: [], held: null, hoodOn: false, readings: [], events: [], mission: null, electrolysis: { on: false, h2: 0, o2: 0 } }

export function LabProvider({ children }) {
  const [lab, setLab] = useState(EMPTY_LAB)

  useEffect(() => {
    if (!lab.electrolysis.on) return
    const id = setInterval(() => {
      setLab((l) => {
        if (!l.electrolysis.on) return l
        const h2 = Math.min(60, l.electrolysis.h2 + 2)
        const o2 = Math.min(30, l.electrolysis.o2 + 1)
        return { ...l, electrolysis: { on: h2 < 60, h2, o2 } }
      })
    }, 1200)
    return () => clearInterval(id)
  }, [lab.electrolysis.on])

  const api = useMemo(() => {
    const withEvent = (l, ev) => ({
      ...l,
      events: [{ ...ev, id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}` }, ...l.events].slice(0, 5),
    })

    return {
      lab,
      describeContainer,
      takeGlassware: (kind) =>
        setLab((l) => {
          if (l.held) {
            return withEvent(l, { status: 'warn', title: 'إيدك مشغولة', message: 'حط الإناء اللي في إيدك على الطاولة الأول.' })
          }
          return withEvent({ ...l, held: newContainer(kind) }, {
            status: 'info',
            title: `خدت ${CONTAINER_TYPES[kind].ar}`,
            message: 'قرّب من زجاجة كيماويات واضغط E تحط فيها كمية، أو حط الإناء على الطاولة.',
          })
        }),
      placeHeld: () =>
        setLab((l) => {
          if (!l.held) return withEvent(l, { status: 'warn', title: 'مفيش إناء في إيدك' })
          const used = new Set(l.containers.map((c) => c.slot))
          const slot = SLOTS.find((s) => !used.has(s))
          if (!slot) return withEvent(l, { status: 'warn', title: 'الطاولة مليانة', message: 'ارفع إناء من الطاولة الأول.' })
          return withEvent(
            { ...l, containers: [...l.containers, { ...l.held, slot }], held: null },
            { status: 'info', title: 'الإناء اتحط على الطاولة' }
          )
        }),
      pickUp: (id) =>
        setLab((l) => {
          if (l.held) return withEvent(l, { status: 'warn', title: 'إيدك مشغولة', message: 'حط اللي في إيدك الأول.' })
          const c = l.containers.find((x) => x.id === id)
          if (!c) return l
          return withEvent(
            { ...l, containers: l.containers.filter((x) => x.id !== id), held: { ...c, slot: null } },
            { status: 'info', title: `خدت ${CONTAINER_TYPES[c.kind].ar}` }
          )
        }),
      addChemical: (chemId, opts = {}) =>
        setLab((l) => {
          if (!l.held) return withEvent(l, { status: 'warn', title: 'لازم تمسك إناء الأول' })
          const res = attemptAdd(l.held, chemId, { hoodOn: l.hoodOn, ...opts })
          if (!res.ok) {
            return withEvent(l, {
              status: res.blocked ? 'bad' : 'warn',
              title: res.blocked ? 'محتاج دولاب الغازات' : 'مش ممكن',
              message: res.message,
            })
          }
          return withEvent({ ...l, held: res.container }, res.event)
        }),
      pourInto: (targetId) =>
        setLab((l) => {
          if (!l.held) return withEvent(l, { status: 'warn', title: 'مفيش إناء في إيدك' })
          const target = l.containers.find((c) => c.id === targetId)
          if (!target) return l
          if (!l.held.volume && !Object.keys(l.held.solids).length) {
            return withEvent(l, { status: 'warn', title: 'الإناء اللي في إيدك فاضي' })
          }
          const res = mergeInto(target, l.held, { hoodOn: l.hoodOn })
          if (!res.ok) return withEvent(l, { status: 'warn', title: 'مش ممكن', message: res.message })
          return withEvent(
            {
              ...l,
              containers: l.containers.map((c) => (c.id === targetId ? { ...res.container, slot: c.slot } : c)),
              held: rinseContainer(l.held),
            },
            res.event
          )
        }),
      heatHeld: () =>
        setLab((l) => {
          if (!l.held) return withEvent(l, { status: 'warn', title: 'امسك إناء الأول' })
          if (!l.held.volume && !Object.keys(l.held.solids).length) {
            return withEvent(l, { status: 'warn', title: 'الإناء فاضي', message: 'ضيف مواد الأول.' })
          }
          const res = heatContainer(l.held)
          return withEvent({ ...l, held: res.container }, res.event)
        }),
      coolHeld: () =>
        setLab((l) => {
          if (!l.held) return l
          return withEvent({ ...l, held: coolContainer(l.held) }, { status: 'info', title: 'الإناء برد لدرجة حرارة الغرفة (٢٥°س)' })
        }),
      rinseHeld: () =>
        setLab((l) => {
          if (!l.held) return withEvent(l, { status: 'warn', title: 'امسك إناء الأول' })
          return withEvent({ ...l, held: rinseContainer(l.held) }, { status: 'info', title: 'الإناء اتغسل واتفرغ' })
        }),
      measureHeld: (kind) =>
        setLab((l) => {
          if (!l.held) return withEvent(l, { status: 'warn', title: 'امسك إناء الأول' })
          if (!l.held.volume && !Object.keys(l.held.solids).length) {
            return withEvent(l, { status: 'warn', title: 'الإناء فاضي', message: 'مفيش حاجة تتقاس.' })
          }
          const reading = measureContainer(l.held, kind)
          return withEvent(
            { ...l, readings: [{ ...reading, at: Date.now() }, ...l.readings].slice(0, 8) },
            { status: 'good', title: 'قراءة جديدة', message: reading.text }
          )
        }),
      filterHeld: () =>
        setLab((l) => {
          if (!l.held) return withEvent(l, { status: 'warn', title: 'امسك إناء الأول' })
          const hasSolids = Object.keys(l.held.solids).length > 0 || !!l.held.precipitate
          if (!hasSolids) {
            return withEvent(l, { status: 'warn', title: 'مفيش صلب يترشح', message: 'الترشيح بيفصل الصلب غير الذائب أو الراسب بس.' })
          }
          const filtered = {
            ...l.held,
            solids: {},
            precipitate: null,
            deposit: null,
            label: 'رشاحة',
            color: l.held.color,
          }
          const reading = { kind: 'filter', value: 1, text: 'الترشيح تم: الصلب اتحجز على ورق الترشيح والرشاحة صافية' }
          return withEvent(
            { ...l, held: filtered, readings: [{ ...reading, at: Date.now() }, ...l.readings].slice(0, 8) },
            { status: 'good', title: 'ترشيح', message: 'الصلب/الراسب اتحجز على ورق الترشيح، والسائل اللي عدّى هو الرشاحة.' }
          )
        }),
      toggleElectrolysis: () =>
        setLab((l) =>
          withEvent({ ...l, electrolysis: { ...l.electrolysis, on: !l.electrolysis.on } }, {
            status: 'info',
            title: !l.electrolysis.on ? 'التحليل الكهربائي اشتغل' : 'التحليل الكهربائي اتقفل',
            message: !l.electrolysis.on
              ? 'التيار بيفصل الماء: هيدروجين عند الكاثود وأكسجين عند الأنود بنسبة 2:1.'
              : 'الغاز المتجمع: هيدروجين ' + l.electrolysis.h2 + ' مل وأكسجين ' + l.electrolysis.o2 + ' مل.',
          })
        ),
      resetElectrolysis: () =>
        setLab((l) => withEvent({ ...l, electrolysis: { on: false, h2: 0, o2: 0 } }, { status: 'info', title: 'الجهاز اتفضّى واتصفّر' })),
      toggleHood: () =>
        setLab((l) =>
          withEvent({ ...l, hoodOn: !l.hoodOn }, {
            status: 'info',
            title: !l.hoodOn ? 'دولاب الغازات اشتغل' : 'دولاب الغازات اتقفل',
            message: !l.hoodOn
              ? 'دلوقتي تقدر تعمل التفاعلات اللي بتنتج غازات خطرة.'
              : 'التفاعلات اللي بتنتج غازات خطرة هتتوقف.',
          })
        ),
      setMission: (id) => setLab((l) => ({ ...l, mission: id, events: [] })),
      clearEvents: () => setLab((l) => ({ ...l, events: [] })),
      resetLab: () => setLab(EMPTY_LAB),
    }
  }, [lab])

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

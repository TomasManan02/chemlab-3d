import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { EXPERIMENTS } from '../data/experiments.js'

const KEY = 'chemlab3d.progress.v1'

const DEFAULT = {
  profile: { name: 'طالب', stage: 'prep3' },
  completed: {},
  quiz: {},
  notebook: [],
  activity: [],
}

export const STAGES = [
  { id: 'prep1', ar: 'الأول الإعدادي' },
  { id: 'prep2', ar: 'الثاني الإعدادي' },
  { id: 'prep3', ar: 'الثالث الإعدادي' },
  { id: 'sec1', ar: 'الأول الثانوي' },
  { id: 'sec2', ar: 'الثاني الثانوي' },
  { id: 'sec3', ar: 'الثالث الثانوي' },
]

const BADGES = [
  { id: 'first', ar: 'أول تجربة', need: 1, icon: '🧪' },
  { id: 'three', ar: 'ثلاث تجارب', need: 3, icon: '⚗️' },
  { id: 'six', ar: 'ست تجارب', need: 6, icon: '🔬' },
  { id: 'ten', ar: 'عشر تجارب', need: 10, icon: '🏅' },
  { id: 'all', ar: 'كيميائي المعمل', need: 15, icon: '🏆' },
]

const Ctx = createContext(null)

export function useProgress() {
  return useContext(Ctx)
}

export function ProgressProvider({ children }) {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(KEY)
      if (raw) return { ...DEFAULT, ...JSON.parse(raw) }
    } catch (e) {
      /* ignore corrupted storage */
    }
    return DEFAULT
  })

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch (e) {
      /* storage full or blocked */
    }
  }, [state])

  const api = useMemo(() => {
    const log = (text) => ({ text, at: new Date().toISOString() })
    return {
      state,
      badges: BADGES.filter((b) => Object.keys(state.completed).length >= b.need),
      allBadges: BADGES,
      completedCount: Object.keys(state.completed).length,
      totalExperiments: EXPERIMENTS.length,
      setProfile: (patch) => setState((s) => ({ ...s, profile: { ...s.profile, ...patch } })),
      completeExperiment: (id, score = null) =>
        setState((s) => ({
          ...s,
          completed: { ...s.completed, [id]: { score, date: new Date().toISOString() } },
          activity: [log(`خلصت تجربة: ${EXPERIMENTS.find((e) => e.id === id)?.title || id}`), ...s.activity].slice(0, 20),
        })),
      saveQuiz: (id, score, total) =>
        setState((s) => ({
          ...s,
          quiz: { ...s.quiz, [id]: { score, total, date: new Date().toISOString() } },
          activity: [log(`اختبار تجربة: ${score}/${total}`), ...s.activity].slice(0, 20),
        })),
      addReport: (report) =>
        setState((s) => ({
          ...s,
          notebook: [{ ...report, id: `r${Date.now()}`, date: new Date().toISOString() }, ...s.notebook],
          activity: [log(`تقرير جديد: ${report.title}`), ...s.activity].slice(0, 20),
        })),
      updateReport: (id, patch) =>
        setState((s) => ({ ...s, notebook: s.notebook.map((r) => (r.id === id ? { ...r, ...patch } : r)) })),
      deleteReport: (id) => setState((s) => ({ ...s, notebook: s.notebook.filter((r) => r.id !== id) })),
      log: (text) => setState((s) => ({ ...s, activity: [log(text), ...s.activity].slice(0, 20) })),
      reset: () => setState(DEFAULT),
    }
  }, [state])

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

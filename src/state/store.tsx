import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ACHIEVEMENTS, newlyEarned, type AchievementDef } from '../domain/achievements'
import { dateKey } from '../domain/dates'
import { levelFromXp } from '../domain/levels'
import { syncDay, type Who } from '../domain/schedule'
import { applySwap, KID_NAME, other, shortDay } from '../domain/family'
import { codeId, decodeCode, encodeCode, type CodeMsg } from '../domain/codes'
import { computeStats, summarizeDay, type Stats } from '../domain/stats'
import type { AppState, Family, GroupId, KidId, Profile, Settings, Task } from '../domain/types'
import { initialState } from '../data/defaults'
import { loadState, migrate, saveState, withFixedProfile } from '../data/storage'
import { configure, play } from '../audio/sound'

// Geschäftslogik-Schicht: verbindet Daten (storage), Regeln (domain) und
// Rückmeldungen (Sounds, Feiern). Die UI ruft nur diese Funktionen auf.

export type Celebration =
  | { kind: 'goal'; id: number }
  | { kind: 'levelup'; id: number; level: number }
  | { kind: 'achievement'; id: number; ach: AchievementDef }
  | { kind: 'group'; id: number; group: GroupId; xp: number }

export interface ToggleResult {
  checked: boolean
  /** Zwischenschritt bei Mehrfach-Aufgaben */
  partial?: boolean
  xp: number
  groupDone: boolean
}

interface Store {
  state: AppState
  today: string
  stats: Stats
  reducedMotion: boolean
  saveError: boolean
  toggle: (taskId: string) => ToggleResult | null
  saveTask: (task: Task) => void
  deleteTask: (id: string) => void
  setPaused: (id: string, paused: boolean) => void
  moveTask: (id: string, dir: -1 | 1) => void
  updateSettings: (patch: Partial<Settings>) => void
  resetProgress: () => void
  resetAll: () => void
  importData: (json: string) => void
  celebrations: Celebration[]
  dismissCelebration: (id: number) => void
  kid: KidId | null
  setProfile: (p: Profile | null) => void
  /** Tausch setzen und den Code zum Verschicken liefern */
  swapDay: (key: string, to: KidId) => string
  makeFixCode: (kid: KidId, task: Task, note: string) => string
  makePlanCode: (patch: Partial<Pick<Family, 'dutyStart' | 'dutyFirst' | 'lat' | 'lon'>>) => string
  redeem: (text: string) => { ok: boolean; msg: string }
}

const StoreCtx = createContext<Store | null>(null)

let celebId = 1

export function whoOf(s: AppState): Who {
  const p = s.family.profile
  return { kid: p && p !== 'papa' ? p : null, family: s.family }
}

function withToday(s: AppState, key: string): AppState {
  const rec = syncDay(s.tasks, key, s.history[key], whoOf(s))
  return { ...s, history: { ...s.history, [key]: rec } }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [today, setToday] = useState(dateKey)
  const [state, setStateRaw] = useState<AppState>(() => withToday(loadState(), dateKey()))
  const [celebrations, setCelebrations] = useState<Celebration[]>([])
  const [saveError, setSaveError] = useState(false)
  const ref = useRef(state)
  ref.current = state

  const commit = useCallback((next: AppState) => {
    ref.current = next
    setStateRaw(next)
    setSaveError(!saveState(next))
  }, [])

  // erste Speicherung (z. B. Startaufgaben)
  useEffect(() => {
    setSaveError(!saveState(ref.current))
  }, [])

  // Tageswechsel: regelmäßig und beim Zurückkehren in die App prüfen
  useEffect(() => {
    let current = dateKey()
    const check = () => {
      const k = dateKey()
      if (k === current) return
      current = k
      setToday(k)
      commit(withToday(ref.current, k))
    }
    const iv = window.setInterval(check, 20_000)
    document.addEventListener('visibilitychange', check)
    window.addEventListener('focus', check)
    return () => {
      clearInterval(iv)
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('focus', check)
    }
  }, [commit])

  // Sound-Einstellungen an die Audio-Engine weitergeben
  useEffect(() => {
    configure({ on: state.settings.soundOn, volume: state.settings.volume })
  }, [state.settings.soundOn, state.settings.volume])

  // Effekte sind Kern der App: nur der eigene Schalter reduziert sie.
  // Viele Android-Geräte melden „Animationen reduzieren“ (z. B. im Energiesparmodus), das soll nichts abschalten.
  const reducedMotion = state.settings.motion === 'reduced'
  useEffect(() => {
    document.documentElement.dataset.motion = reducedMotion ? 'reduced' : 'full'
  }, [reducedMotion])

  const stats = useMemo(() => computeStats(state, today), [state, today])

  const celebrate = useCallback((c: Celebration[]) => {
    if (c.length) setCelebrations((q) => [...q, ...c])
  }, [])

  const toggle = useCallback(
    (taskId: string): ToggleResult | null => {
      const s = ref.current
      const key = dateKey()
      const task = s.tasks.find((t) => t.id === taskId)
      const rec = syncDay(s.tasks, key, s.history[key], whoOf(s))
      if (!task || !rec.due[taskId]) return null

      const before = computeStats(s, key)
      const wasDone = !!rec.done[taskId]
      const ticks = { ...(rec.ticks ?? {}) }
      // Mehrfach-Aufgabe: erst die Zwischenschritte zählen
      const need = task.count ?? 1
      if (!wasDone && need > 1 && (ticks[taskId] ?? 0) + 1 < need) {
        ticks[taskId] = (ticks[taskId] ?? 0) + 1
        commit({ ...s, history: { ...s.history, [key]: { ...rec, ticks } } })
        play('check')
        return { checked: false, partial: true, xp: 0, groupDone: false }
      }
      const done = { ...rec.done }
      const fix = { ...(rec.fix ?? {}) }
      if (wasDone) {
        delete done[taskId]
        delete ticks[taskId]
      } else {
        done[taskId] = { xp: task.xp, group: task.group, at: Date.now() }
        if (need > 1) ticks[taskId] = need
        delete fix[taskId] // nachgebessert
      }
      let next: AppState = {
        ...s,
        history: { ...s.history, [key]: { ...rec, done, ticks, fix, titles: { ...rec.titles, [taskId]: task.title } } },
      }

      // Erfolge prüfen (bleiben dauerhaft freigeschaltet)
      let after = computeStats(next, key)
      const earned = wasDone ? [] : newlyEarned(after, next.achievements)
      if (earned.length) {
        const ach = { ...next.achievements }
        for (const a of earned) ach[a.id] = { at: Date.now() }
        next = { ...next, achievements: ach }
        after = computeStats(next, key)
      }
      commit(next)

      const g: GroupId = task.group
      const groupDone =
        !wasDone && after.today.groups[g].due > 0 && after.today.groups[g].done === after.today.groups[g].due
      const goalNow = !wasDone && after.today.goal && !before.today.goal
      const lvBefore = levelFromXp(before.totalXp).level
      const lvAfter = levelFromXp(after.totalXp).level

      // Sounds: immer nur den wichtigsten Effekt spielen, damit es nicht nervt
      const queue: Celebration[] = []
      if (lvAfter > lvBefore) {
        play('levelup')
        queue.push({ kind: 'levelup', id: celebId++, level: lvAfter })
      } else if (goalNow) play('goal')
      else if (groupDone) play('group')
      else if (earned.length) play('achievement')
      else play(wasDone ? 'uncheck' : 'check')

      if (goalNow) queue.unshift({ kind: 'goal', id: celebId++ })
      else if (groupDone && lvAfter === lvBefore) {
        const gx = Object.values(next.history[key]?.done ?? {})
          .filter((c) => c.group === g)
          .reduce((a, c) => a + c.xp, 0)
        queue.unshift({ kind: 'group', id: celebId++, group: g, xp: gx })
      }
      for (const a of earned) queue.push({ kind: 'achievement', id: celebId++, ach: a })
      celebrate(queue)

      return { checked: !wasDone, xp: task.xp, groupDone }
    },
    [commit, celebrate],
  )

  const mutateTasks = useCallback(
    (fn: (tasks: Task[]) => Task[]) => {
      const s = ref.current
      commit(withToday({ ...s, tasks: fn(s.tasks) }, dateKey()))
    },
    [commit],
  )

  const saveTask = useCallback(
    (task: Task) =>
      mutateTasks((ts) => {
        const i = ts.findIndex((t) => t.id === task.id)
        if (i === -1) {
          const order = Math.max(-1, ...ts.filter((t) => t.group === task.group).map((t) => t.order)) + 1
          return [...ts, { ...task, order }]
        }
        const old = ts[i]
        const copy = [...ts]
        copy[i] = old.group !== task.group
          ? { ...task, order: Math.max(-1, ...ts.filter((t) => t.group === task.group).map((t) => t.order)) + 1 }
          : task
        return copy
      }),
    [mutateTasks],
  )

  const deleteTask = useCallback((id: string) => mutateTasks((ts) => ts.filter((t) => t.id !== id)), [mutateTasks])
  const setPaused = useCallback(
    (id: string, paused: boolean) => mutateTasks((ts) => ts.map((t) => (t.id === id ? { ...t, paused } : t))),
    [mutateTasks],
  )
  const moveTask = useCallback(
    (id: string, dir: -1 | 1) =>
      mutateTasks((ts) => {
        const t = ts.find((x) => x.id === id)
        if (!t) return ts
        const sibs = ts.filter((x) => x.group === t.group).sort((a, b) => a.order - b.order)
        const i = sibs.findIndex((x) => x.id === id)
        const j = i + dir
        if (j < 0 || j >= sibs.length) return ts
        ;[sibs[i], sibs[j]] = [sibs[j], sibs[i]]
        const orders = new Map(sibs.map((x, k) => [x.id, k]))
        return ts.map((x) => (orders.has(x.id) ? { ...x, order: orders.get(x.id)! } : x))
      }),
    [mutateTasks],
  )

  const updateSettings = useCallback(
    (patch: Partial<Settings>) => {
      const s = ref.current
      commit({ ...s, settings: { ...s.settings, ...patch } })
    },
    [commit],
  )

  const resetProgress = useCallback(() => {
    const s = ref.current
    commit(withToday({ ...s, history: {}, achievements: {} }, dateKey()))
  }, [commit])

  const resetAll = useCallback(() => {
    const fam = ref.current.family
    const fresh = initialState()
    commit(withToday({ ...fresh, family: { ...fresh.family, ...fam, swaps: fam.swaps } }, dateKey()))
  }, [commit])

  const importData = useCallback(
    (json: string) => {
      const data = withFixedProfile(migrate(JSON.parse(json)))
      commit(withToday(data, dateKey()))
    },
    [commit],
  )

  const setProfile = useCallback(
    (p: Profile | null) => {
      const s = ref.current
      const name = p && p !== 'papa' ? KID_NAME[p] : s.settings.name
      commit(withToday({ ...s, family: { ...s.family, profile: p }, settings: { ...s.settings, name } }, dateKey()))
    },
    [commit],
  )

  /** Code-Nachricht auf diesem Gerät anwenden. */
  const apply = useCallback(
    (m: CodeMsg): { ok: boolean; msg: string } => {
      const s = ref.current
      if (s.family.redeemed.includes(m.id)) return { ok: true, msg: 'Diesen Code hast du schon eingelöst.' }
      const redeemed = [...s.family.redeemed.slice(-300), m.id]
      const key = dateKey()
      if (m.t === 'swap') {
        const family = { ...applySwap(s.family, m.d, m.to, m.at), redeemed }
        commit(withToday({ ...s, family }, key))
        return { ok: true, msg: `Eingetragen: ${KID_NAME[m.to]} hat am ${shortDay(m.d)} Hühnerdienst.` }
      }
      if (m.t === 'plan') {
        if (m.at < s.family.planAt) return { ok: false, msg: 'Du hast schon einen neueren Plan.' }
        const family = { ...s.family, dutyStart: m.s, dutyFirst: m.f, lat: m.lat, lon: m.lon, planAt: m.at, redeemed }
        commit(withToday({ ...s, family }, key))
        return { ok: true, msg: 'Neuer Dienstplan übernommen.' }
      }
      // Nachbessern
      const me = whoOf(s).kid
      if (me !== m.kid) return { ok: false, msg: `Dieser Hinweis ist für ${KID_NAME[m.kid]}.` }
      if (m.d !== key) return { ok: false, msg: 'Dieser Hinweis gilt nur für den Tag, an dem Papa ihn geschickt hat.' }
      const rec = syncDay(s.tasks, key, s.history[key], whoOf(s))
      const done = { ...rec.done }
      const ticks = { ...(rec.ticks ?? {}) }
      delete done[m.task]
      delete ticks[m.task]
      const fix = { ...(rec.fix ?? {}), [m.task]: { note: m.note, at: m.at } }
      const titles = { ...rec.titles, [m.task]: rec.titles[m.task] ?? m.title }
      commit({ ...s, family: { ...s.family, redeemed }, history: { ...s.history, [key]: { ...rec, done, ticks, fix, titles } } })
      play('uncheck')
      return { ok: true, msg: `Papa sagt: „${m.title}“ bitte nachbessern.` }
    },
    [commit],
  )

  const swapDay = useCallback(
    (key: string, to: KidId) => {
      const m: CodeMsg = { t: 'swap', id: codeId(), d: key, to, at: Date.now() }
      apply(m)
      const code = encodeCode(m)
      return `🐔 LEVEL UP Tausch: ${KID_NAME[to]} übernimmt am ${shortDay(key)} den Hühnerdienst für ${KID_NAME[other(to)]}.\nCode in der App unter „Code einlösen“ einfügen:\n${code}`
    },
    [apply],
  )

  const makeFixCode = useCallback((kid: KidId, task: Task, note: string) => {
    const m: CodeMsg = { t: 'fix', id: codeId(), d: dateKey(), kid, task: task.id, title: task.title, note, at: Date.now() }
    return `⚠️ LEVEL UP Nachbessern für ${KID_NAME[kid]}: „${task.title}“${note ? ` – ${note}` : ''}\nCode in der App einlösen:\n${encodeCode(m)}`
  }, [])

  const makePlanCode = useCallback(
    (patch: Partial<Pick<Family, 'dutyStart' | 'dutyFirst' | 'lat' | 'lon'>>) => {
      const f = { ...ref.current.family, ...patch }
      const m: CodeMsg = { t: 'plan', id: codeId(), s: f.dutyStart, f: f.dutyFirst, lat: f.lat, lon: f.lon, at: Date.now() }
      apply(m)
      return `📅 LEVEL UP Dienstplan: Ab ${shortDay(f.dutyStart)} beginnt ${KID_NAME[f.dutyFirst]}, dann täglicher Wechsel.\nCode in der App einlösen:\n${encodeCode(m)}`
    },
    [apply],
  )

  const redeem = useCallback(
    (text: string) => {
      const m = decodeCode(text)
      if (!m) return { ok: false, msg: 'Kein gültiger LEVEL-UP-Code gefunden.' }
      return apply(m)
    },
    [apply],
  )

  const kid = whoOf(state).kid
  useEffect(() => {
    document.documentElement.dataset.theme = state.family.profile ?? 'elias'
  }, [state.family.profile])

  const dismissCelebration = useCallback((id: number) => setCelebrations((q) => q.filter((c) => c.id !== id)), [])

  const value: Store = {
    state,
    today,
    stats,
    reducedMotion,
    saveError,
    toggle,
    saveTask,
    deleteTask,
    setPaused,
    moveTask,
    updateSettings,
    resetProgress,
    resetAll,
    importData,
    celebrations,
    dismissCelebration,
    kid,
    setProfile,
    swapDay,
    makeFixCode,
    makePlanCode,
    redeem,
  }
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>
}

export function useStore(): Store {
  const s = useContext(StoreCtx)
  if (!s) throw new Error('StoreProvider fehlt')
  return s
}

export { ACHIEVEMENTS, summarizeDay }

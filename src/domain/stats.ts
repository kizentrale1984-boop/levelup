import { addDays, dateKey, weekStart } from './dates'
import { RESCUE_XP, rescues } from './family'
import type { AppState, DayRecord, GroupId } from './types'

export const GROUPS: GroupId[] = ['morning', 'day', 'evening']

export interface DaySummary {
  key: string
  due: number
  done: number
  pct: number
  xp: number
  goal: boolean
  perfect: boolean
  groups: Record<GroupId, { due: number; done: number }>
}

export function summarizeDay(key: string, rec: DayRecord | undefined, goalPct: number): DaySummary {
  const groups = { morning: { due: 0, done: 0 }, day: { due: 0, done: 0 }, evening: { due: 0, done: 0 } }
  let xp = 0
  if (rec) {
    for (const [id, g] of Object.entries(rec.due)) {
      groups[g].due++
      if (rec.done[id]) groups[g].done++
    }
    for (const c of Object.values(rec.done)) xp += c.xp
  }
  const due = groups.morning.due + groups.day.due + groups.evening.due
  const done = groups.morning.done + groups.day.done + groups.evening.done
  const pct = due ? done / due : 0
  return {
    key,
    due,
    done,
    pct,
    xp,
    goal: due > 0 && pct * 100 >= goalPct - 1e-9,
    perfect: due > 0 && done >= due,
    groups,
  }
}

export interface Stats {
  today: DaySummary
  totalXp: number
  taskXp: number
  totalDone: number
  currentStreak: number
  bestStreak: number
  groupBestStreak: Record<GroupId, number>
  groupCurrentStreak: Record<GroupId, number>
  perfectDays: number
  goalDays: number
  perfectWeeks: number
  weeklyGoalsHit: number
  earlyBirds: number
  activeDays: number
  week: { start: string; days: DaySummary[]; goalDays: number; xp: number }
  lastDays: DaySummary[]
  taskCounts: { id: string; title: string; count: number }[]
  groupRate: Record<GroupId, number>
  firstDay: string
}

/** Berechnet alle Kennzahlen in einem Durchlauf über die Historie. */
export function computeStats(state: AppState, todayKey: string = dateKey()): Stats {
  const { history, settings } = state
  const goal = settings.dailyGoalPct
  const keys = Object.keys(history).sort()
  const firstDay = keys[0] ?? todayKey

  let taskXp = 0
  let totalDone = 0
  let perfectDays = 0
  let goalDays = 0
  let earlyBirds = 0
  let activeDays = 0
  const counts = new Map<string, { title: string; count: number }>()
  const groupTotals = { morning: [0, 0], day: [0, 0], evening: [0, 0] }

  for (const k of keys) {
    const rec = history[k]
    const s = summarizeDay(k, rec, goal)
    taskXp += s.xp
    totalDone += s.done
    if (s.perfect) perfectDays++
    if (s.goal) goalDays++
    if (s.done > 0) activeDays++
    for (const g of GROUPS) {
      groupTotals[g][0] += s.groups[g].done
      groupTotals[g][1] += s.groups[g].due
    }
    // Frühaufsteher: alle Morgenaufgaben vor 8 Uhr erledigt
    if (s.groups.morning.due > 0 && s.groups.morning.done === s.groups.morning.due) {
      const last = Math.max(...Object.values(rec.done).filter((c) => c.group === 'morning').map((c) => c.at))
      if (new Date(last).getHours() < 8) earlyBirds++
    }
    for (const id of Object.keys(rec.done)) {
      const e = counts.get(id) ?? { title: rec.titles[id] ?? 'Aufgabe', count: 0 }
      e.count++
      e.title = rec.titles[id] ?? e.title
      counts.set(id, e)
    }
  }

  // Serien: Tag für Tag von der ersten Aufzeichnung bis heute
  let run = 0
  let bestStreak = 0
  const gRun = { morning: 0, day: 0, evening: 0 }
  const gBest = { morning: 0, day: 0, evening: 0 }
  for (let k = firstDay; k <= todayKey; k = addDays(k, 1)) {
    const s = summarizeDay(k, history[k], goal)
    const isToday = k === todayKey
    if (s.goal) run++
    else if (!isToday) run = 0
    bestStreak = Math.max(bestStreak, run)
    for (const g of GROUPS) {
      const gs = s.groups[g]
      if (gs.due > 0 && gs.done === gs.due) gRun[g]++
      else if (gs.due > 0 && !isToday) gRun[g] = 0
      else if (!history[k] && !isToday) gRun[g] = 0
      gBest[g] = Math.max(gBest[g], gRun[g])
    }
  }

  // Kalenderwochen (Mo–So)
  let perfectWeeks = 0
  let weeklyGoalsHit = 0
  const weekOf = (start: string) => {
    const days: DaySummary[] = []
    for (let i = 0; i < 7; i++) {
      const k = addDays(start, i)
      days.push(summarizeDay(k, history[k], goal))
    }
    const gd = days.filter((d) => d.goal).length
    const xp = days.reduce((a, d) => a + d.xp, 0)
    return { start, days, goalDays: gd, xp }
  }
  for (let ws = weekStart(firstDay); ws <= todayKey; ws = addDays(ws, 7)) {
    const w = weekOf(ws)
    if (w.goalDays === 7) perfectWeeks++
    if (w.goalDays >= settings.weeklyGoalDays && w.xp >= settings.weeklyGoalXp) weeklyGoalsHit++
  }

  const lastDays: DaySummary[] = []
  for (let i = 27; i >= 0; i--) {
    const k = addDays(todayKey, -i)
    lastDays.push(summarizeDay(k, history[k], goal))
  }

  const bonus = Object.keys(state.achievements).length ? achievementBonus(state) : 0
  const groupRate = Object.fromEntries(
    GROUPS.map((g) => [g, groupTotals[g][1] ? groupTotals[g][0] / groupTotals[g][1] : 0]),
  ) as Record<GroupId, number>

  return {
    today: summarizeDay(todayKey, history[todayKey], goal),
    totalXp: taskXp + bonus + rescueXp(state, todayKey),
    taskXp,
    totalDone,
    currentStreak: run,
    bestStreak,
    groupBestStreak: gBest,
    groupCurrentStreak: gRun,
    perfectDays,
    goalDays,
    perfectWeeks,
    weeklyGoalsHit,
    earlyBirds,
    activeDays,
    week: weekOf(weekStart(todayKey)),
    lastDays,
    taskCounts: [...counts.entries()]
      .map(([id, v]) => ({ id, ...v }))
      .sort((a, b) => b.count - a.count),
    groupRate,
    firstDay,
  }
}

/** Retter-Bonus: XP für jeden Tag, an dem man für das andere Kind eingesprungen ist. */
function rescueXp(state: AppState, todayKey: string): number {
  const p = state.family?.profile
  return p && p !== 'papa' ? rescues(state.family, p, todayKey) * RESCUE_XP : 0
}

// Bonus-XP der freigeschalteten Erfolge (ohne Zirkelimport)
let bonusLookup: Record<string, number> = {}
export function registerAchievementBonus(map: Record<string, number>) {
  bonusLookup = map
}
function achievementBonus(state: AppState): number {
  return Object.keys(state.achievements).reduce((a, id) => a + (bonusLookup[id] ?? 0), 0)
}

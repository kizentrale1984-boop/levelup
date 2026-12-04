// Levelsystem 1–100.
// XP für den Schritt von Level n auf n+1 steigt sanft an:
// Level 2 nach 50 XP (erster Tag), Level 100 nach rund 90.000 XP (etwa 1,5–2 Jahre).

export const MAX_LEVEL = 100
export const XP_BY_SIZE = { small: 10, medium: 15, large: 20 } as const

export function xpForNext(level: number): number {
  const raw = 50 + 8 * Math.pow(level - 1, 1.2)
  return Math.round(raw / 5) * 5
}

const CUMULATIVE: number[] = (() => {
  const arr = [0, 0] // arr[level] = Gesamt-XP, um dieses Level zu erreichen
  for (let l = 1; l < MAX_LEVEL; l++) arr.push(arr[l] + xpForNext(l))
  return arr
})()

export function totalXpForLevel(level: number): number {
  return CUMULATIVE[Math.min(Math.max(level, 1), MAX_LEVEL)]
}

export interface LevelInfo {
  level: number
  /** XP innerhalb des aktuellen Levels */
  into: number
  /** benötigte XP für das nächste Level (0 bei Max) */
  needed: number
  pct: number
  isMax: boolean
}

export function levelFromXp(total: number): LevelInfo {
  let level = 1
  while (level < MAX_LEVEL && total >= CUMULATIVE[level + 1]) level++
  if (level === MAX_LEVEL) return { level, into: total - CUMULATIVE[level], needed: 0, pct: 1, isMax: true }
  const into = total - CUMULATIVE[level]
  const needed = xpForNext(level)
  return { level, into, needed, pct: into / needed, isMax: false }
}

/** Ränge geben den Levels einen Namen. */
const RANKS: [number, string][] = [
  [1, 'Rookie'],
  [5, 'Starter'],
  [10, 'Pro'],
  [20, 'Elite'],
  [35, 'Champion'],
  [50, 'Master'],
  [70, 'Grandmaster'],
  [90, 'Legende'],
]

export function rankFor(level: number): string {
  let r = RANKS[0][1]
  for (const [min, name] of RANKS) if (level >= min) r = name
  return r
}

export function nextRank(level: number): { level: number; name: string } | null {
  const n = RANKS.find(([min]) => min > level)
  return n ? { level: n[0], name: n[1] } : null
}

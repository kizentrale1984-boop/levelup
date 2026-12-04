import { daysBetween, parseKey, WEEKDAY_SHORT, WEEK_ORDER } from './dates'
import { dutyFor } from './family'
import type { DayRecord, Family, GroupId, KidId, Repeat, Task } from './types'

/** Für wen wird geplant? Ohne Kontext zählt nur die Wiederholung. */
export interface Who {
  kid: KidId | null
  family: Family
}

/** Ist die Aufgabe am Tag `key` fällig (für dieses Kind)? */
export function isDueOn(task: Task, key: string, who?: Who): boolean {
  if (task.paused) return false
  if (!repeatsOn(task.repeat, key)) return false
  if (who && task.scope === 'duty') return !!who.kid && dutyFor(who.family, key) === who.kid
  return true
}

export function repeatsOn(r: Repeat, key: string): boolean {
  switch (r.type) {
    case 'daily':
      return true
    case 'weekly':
      return r.days.includes(parseKey(key).getDay())
    case 'interval': {
      const diff = daysBetween(r.start, key)
      return diff >= 0 && diff % Math.max(1, r.every) === 0
    }
    case 'monthly': {
      const d = parseKey(key)
      return d.getDay() === r.weekday && Math.floor((d.getDate() - 1) / 7) + 1 === r.nth
    }
  }
}

export function describeRepeat(r: Repeat): string {
  switch (r.type) {
    case 'daily':
      return 'Täglich'
    case 'weekly': {
      if (r.days.length === 7) return 'Täglich'
      const set = new Set(r.days)
      if (r.days.length === 5 && [1, 2, 3, 4, 5].every((d) => set.has(d))) return 'Mo–Fr'
      if (r.days.length === 2 && set.has(0) && set.has(6)) return 'Wochenende'
      return WEEK_ORDER.filter((d) => set.has(d)).map((d) => WEEKDAY_SHORT[d]).join(', ') || 'Nie'
    }
    case 'interval':
      return r.every === 1 ? 'Täglich' : `Alle ${r.every} Tage`
    case 'monthly':
      return `Monatlich, ${r.nth}. ${WEEKDAY_SHORT[r.weekday]}`
  }
}

/**
 * Baut den Tages-Datensatz für heute neu auf: fällige Aufgaben laut aktueller Planung
 * plus alles, was heute schon erledigt wurde (damit verdiente XP nie verloren gehen).
 */
export function syncDay(tasks: Task[], key: string, rec: DayRecord | undefined, who?: Who): DayRecord {
  const done = rec?.done ?? {}
  const due: Record<string, GroupId> = {}
  const titles: Record<string, string> = { ...(rec?.titles ?? {}) }
  for (const t of tasks) {
    if (isDueOn(t, key, who) || done[t.id]) {
      due[t.id] = t.group
      titles[t.id] = t.title
    }
  }
  // erledigte Aufgaben, die inzwischen gelöscht wurden, bleiben in der Historie
  for (const id of Object.keys(done)) if (!due[id]) due[id] = done[id].group
  return { ...rec, due, done, titles }
}

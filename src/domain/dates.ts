// Datumshilfen. Alle Tage werden als lokales YYYY-MM-DD geführt,
// damit der Tageswechsel um Mitternacht der Ortszeit passiert.

export function dateKey(d: Date = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function parseKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d, 12) // Mittag: robust gegen Zeitumstellung
}

export function addDays(key: string, n: number): string {
  const d = parseKey(key)
  d.setDate(d.getDate() + n)
  return dateKey(d)
}

export function daysBetween(a: string, b: string): number {
  return Math.round((parseKey(b).getTime() - parseKey(a).getTime()) / 86400000)
}

/** Montag der Woche, in der `key` liegt. */
export function weekStart(key: string): string {
  const d = parseKey(key)
  const wd = (d.getDay() + 6) % 7 // Mo = 0
  return addDays(key, -wd)
}

export const WEEKDAY_SHORT = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa']
/** Anzeige-Reihenfolge Mo … So */
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0]

export function formatLong(key: string): string {
  return parseKey(key).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })
}

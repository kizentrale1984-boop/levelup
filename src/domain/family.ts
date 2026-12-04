import { addDays, daysBetween, parseKey } from './dates'
import type { Family, KidId, Swap } from './types'

// Hühnerdienst: Elias und Melena wechseln sich tageweise ab.
// Alle Handys rechnen mit derselben Regel, Tausche kommen per Code dazu.

export const KIDS: KidId[] = ['elias', 'melena']
export const KID_NAME: Record<KidId, string> = { elias: 'Elias', melena: 'Melena' }
export const other = (k: KidId): KidId => (k === 'elias' ? 'melena' : 'elias')

/** Standard-Plan, identisch auf allen Geräten. */
export const DEFAULT_FAMILY: Family = {
  profile: null,
  dutyStart: '2026-12-04',
  dutyFirst: 'elias',
  swaps: {},
  redeemed: [],
  lat: 51.16,
  lon: 10.45,
  planAt: 0,
}

/** Wer hätte laut Wechsel-Regel Dienst (ohne Tausch)? */
export function plannedDuty(f: Family, key: string): KidId {
  const d = daysBetween(f.dutyStart, key)
  return ((d % 2) + 2) % 2 === 0 ? f.dutyFirst : other(f.dutyFirst)
}

export function dutyFor(f: Family, key: string): KidId {
  return f.swaps[key]?.to ?? plannedDuty(f, key)
}

/** Tauschkonto: positiv = Melena schuldet Elias Tage, negativ = umgekehrt. */
export function swapBalance(f: Family): number {
  let n = 0
  for (const s of Object.values(f.swaps)) {
    if (s.from === s.to) continue
    n += s.to === 'elias' ? 1 : -1
  }
  return n
}

export function balanceText(f: Family): string {
  const n = swapBalance(f)
  if (n === 0) return 'Ausgeglichen. Keiner schuldet dem anderen einen Tag.'
  const debtor = n > 0 ? 'Melena' : 'Elias'
  const creditor = n > 0 ? 'Elias' : 'Melena'
  const k = Math.abs(n)
  return `${debtor} schuldet ${creditor} ${k} ${k === 1 ? 'Tag' : 'Tage'}.`
}

/** Tage, an denen `kid` für das andere Kind eingesprungen ist (für den Retter-Bonus). */
export function rescues(f: Family, kid: KidId, upTo: string): number {
  return Object.entries(f.swaps).filter(([k, s]) => s.to === kid && s.from !== kid && k <= upTo).length
}

export const RESCUE_XP = 25

/** Tausch für `key` setzen; zurück auf den Plan löscht den Eintrag. */
export function applySwap(f: Family, key: string, to: KidId, at: number): Family {
  const swaps = { ...f.swaps }
  const planned = plannedDuty(f, key)
  const prev = swaps[key]
  if (prev && prev.at > at) return f // neuerer Tausch existiert schon
  if (to === planned) delete swaps[key]
  else swaps[key] = { from: planned, to, at } satisfies Swap
  return { ...f, swaps }
}

export function nextDays(from: string, n: number): string[] {
  return Array.from({ length: n }, (_, i) => addDays(from, i))
}

export function shortDay(key: string): string {
  return parseKey(key).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'numeric' })
}

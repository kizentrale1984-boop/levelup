import type { AppState, Profile } from '../domain/types'
import { DEFAULT_FAMILY } from '../domain/family'
import { DEFAULT_SETTINGS, defaultTasks, initialState } from './defaults'

// Persistenz in localStorage. Jede Änderung wird sofort gespeichert,
// damit ein Neuladen der Seite nichts verliert.

// Installations-Links (elias/, melena/, papa/) setzen <meta name="levelup-profile">.
// Dann ist das Profil fest, und jedes Profil hat seinen eigenen Speicher,
// damit man alle drei Apps auf einem Handy testen kann, ohne dass sich Daten mischen.
export const FIXED_PROFILE: Profile | null = (() => {
  if (typeof document === 'undefined') return null
  const v = document.querySelector('meta[name="levelup-profile"]')?.getAttribute('content')
  return v === 'elias' || v === 'melena' || v === 'papa' ? v : null
})()

const KEY = FIXED_PROFILE ? `levelup:state:v1:${FIXED_PROFILE}` : 'levelup:state:v1'

export function loadState(): AppState {
  let s: AppState
  try {
    const raw = localStorage.getItem(KEY)
    s = raw ? migrate(JSON.parse(raw)) : initialState()
  } catch {
    s = initialState()
  }
  return withFixedProfile(s)
}

/** Erzwingt das Profil des Installations-Links (Name des Kindes inklusive). */
export function withFixedProfile(s: AppState): AppState {
  if (!FIXED_PROFILE || s.family.profile === FIXED_PROFILE) return s
  const name = FIXED_PROFILE === 'papa' ? s.settings.name : FIXED_PROFILE === 'elias' ? 'Elias' : 'Melena'
  return { ...s, family: { ...s.family, profile: FIXED_PROFILE }, settings: { ...s.settings, name } }
}

export function saveState(state: AppState): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}

/** Füllt fehlende Felder auf, falls ältere Daten geladen werden. */
export function migrate(data: unknown): AppState {
  const d = data as Partial<AppState>
  if (!d || typeof d !== 'object' || !Array.isArray(d.tasks)) throw new Error('Ungültige Daten')
  // Version 1 hatte allgemeine Beispiel-Aufgaben: durch die echten Familien-Aufgaben ersetzen.
  // Verlauf, XP und Erfolge bleiben erhalten.
  const v2 = (d as { version?: number }).version === 2
  return {
    version: 2,
    tasks: v2 ? d.tasks : defaultTasks(),
    history: d.history ?? {},
    achievements: d.achievements ?? {},
    settings: normalizeSettings({ ...DEFAULT_SETTINGS, ...(d.settings ?? {}) }),
    family: { ...DEFAULT_FAMILY, ...(d.family ?? {}) },
  }
}

export function exportJson(state: AppState): string {
  return JSON.stringify(state, null, 2)
}

/** Früher folgte die App der Systemeinstellung für Animationen. Jetzt gilt: volle Effekte, außer man reduziert selbst. */
function normalizeSettings(s: AppState['settings']): AppState['settings'] {
  // Notiz-Version: „Alles erledigt“ gibt es nur bei 100 %.
  return { ...s, motion: s.motion === 'system' ? 'full' : s.motion, dailyGoalPct: 100 }
}

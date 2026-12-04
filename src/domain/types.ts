// Zentrale Datentypen. Reine Daten, keine Logik.

export type GroupId = 'morning' | 'day' | 'evening'
export type TaskSize = 'small' | 'medium' | 'large'

/** Wiederholungsregel einer Aufgabe. */
export type Repeat =
  | { type: 'daily' }
  /** Nur an bestimmten Wochentagen (0 = Sonntag … 6 = Samstag) */
  | { type: 'weekly'; days: number[] }
  /** Alle N Tage, gerechnet ab Startdatum (YYYY-MM-DD) */
  | { type: 'interval'; every: number; start: string }
  /** Monatlich am n-ten Wochentag, z. B. erster Samstag */
  | { type: 'monthly'; weekday: number; nth: number }

/** Die beiden Kinder. Papa hat ein eigenes Profil ohne Aufgaben. */
export type KidId = 'elias' | 'melena'
export type Profile = KidId | 'papa'

/** self = jedes Kind macht es selbst; duty = nur wer Hühnerdienst hat */
export type TaskScope = 'self' | 'duty'

export interface Task {
  id: string
  title: string
  description: string
  icon: string
  group: GroupId
  size: TaskSize
  xp: number
  repeat: Repeat
  paused: boolean
  order: number
  createdAt: string
  scope?: TaskScope
  /** kurzer Zeithinweis, z. B. „bis 18 Uhr“ */
  hint?: string
  /** muss vor Dunkelheit erledigt sein (zeigt Sonnenuntergang) */
  beforeDark?: boolean
  /** mehrfach abhaken, z. B. Büdchen-Check 3× */
  count?: number
}

export interface Completion {
  xp: number
  group: GroupId
  /** Zeitpunkt in ms */
  at: number
}

/** Alles, was an einem Kalendertag passiert ist. */
export interface DayRecord {
  /** Fällige Aufgaben an diesem Tag (Schnappschuss, damit spätere Änderungen die Historie nicht verfälschen) */
  due: Record<string, GroupId>
  done: Record<string, Completion>
  /** Titel-Schnappschuss für die Historie */
  titles: Record<string, string>
  /** Zwischenstand bei Mehrfach-Aufgaben */
  ticks?: Record<string, number>
  /** Nachbessern-Hinweise von Papa */
  fix?: Record<string, FixNote>
}

export interface FixNote {
  note: string
  at: number
}

/** Tausch: an Tag `date` übernimmt `to` den Hühnerdienst von `from`. */
export interface Swap {
  from: KidId
  to: KidId
  at: number
}

export interface Family {
  profile: Profile | null
  /** Ab diesem Tag gilt der Wechsel; an diesem Tag hat `first` Dienst */
  dutyStart: string
  dutyFirst: KidId
  swaps: Record<string, Swap>
  /** bereits eingelöste Codes (IDs), damit nichts doppelt zählt */
  redeemed: string[]
  lat: number
  lon: number
  /** Stand der Plan-Einstellungen (neuere Plan-Codes gewinnen) */
  planAt: number
}

export type MotionPref = 'system' | 'reduced' | 'full'

export interface Settings {
  name: string
  avatar: string | null // Data-URL eines Profilbilds
  avatarIcon: string
  soundOn: boolean
  volume: number // 0..1
  motion: MotionPref
  /** Tagesziel in Prozent der fälligen Aufgaben */
  dailyGoalPct: number
  /** Wochenziel: an wie vielen Tagen das Tagesziel erreicht werden soll */
  weeklyGoalDays: number
  /** Wochenziel in XP */
  weeklyGoalXp: number
}

export interface UnlockedAchievement {
  at: number
}

export interface AppState {
  version: 2
  tasks: Task[]
  history: Record<string, DayRecord>
  achievements: Record<string, UnlockedAchievement>
  settings: Settings
  family: Family
}

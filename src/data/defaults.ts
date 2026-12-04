import { XP_BY_SIZE } from '../domain/levels'
import { DEFAULT_FAMILY } from '../domain/family'
import type { AppState, GroupId, Repeat, Settings, Task, TaskScope, TaskSize } from '../domain/types'

// Die echten Aufgaben der Familie. Feste IDs, damit Codes (z. B. Nachbessern)
// auf jedem Handy dieselbe Aufgabe meinen.

interface Seed {
  id: string
  title: string
  description: string
  icon: string
  group: GroupId
  size: TaskSize
  scope: TaskScope
  repeat?: Repeat
  hint?: string
  beforeDark?: boolean
  count?: number
  xp?: number
}

const WE: Repeat = { type: 'weekly', days: [6, 0] }

const SEEDS: Seed[] = [
  // jeden Tag für jedes Kind
  { id: 'bett', title: 'Bett machen', description: 'Decke glatt, Kissen an seinen Platz', icon: 'bed', group: 'morning', size: 'small', scope: 'self' },
  { id: 'spuren', title: 'Spuren beseitigen', description: 'Deine Sachen aus Wohnzimmer, Elternschlafzimmer, Bad und Küche wegräumen', icon: 'broom', group: 'day', size: 'medium', scope: 'self', hint: 'bis 18 Uhr' },
  // Hühnerdienst
  { id: 'huehner-raus', title: 'Hühner raus, Schlafhaus zu', description: 'Alle raus ins Gehege, dann das Schlafhaus schließen', icon: 'door', group: 'morning', size: 'medium', scope: 'duty', hint: 'gleich morgens' },
  { id: 'eier-runde', title: 'Eier-Runde', description: 'Gelände und Stall absuchen, alle Eier einsammeln', icon: 'egg', group: 'morning', size: 'medium', scope: 'duty' },
  { id: 'futter', title: 'Futter & Wasser', description: 'Kontrollieren und bei Bedarf auffüllen', icon: 'grain', group: 'morning', size: 'small', scope: 'duty' },
  { id: 'faecher-auf', title: 'Legefächer öffnen', description: 'Damit die Hühner zum Legen rein können', icon: 'sunrise', group: 'morning', size: 'small', scope: 'duty' },
  { id: 'buedchen-fuellen', title: 'Eierbüdchen auffüllen', description: 'Kartons aus der Werkstatt ins Büdchen an der Straße', icon: 'cart', group: 'morning', size: 'large', scope: 'duty', repeat: WE, hint: 'früh, geht auch Fr abends' },
  { id: 'kasse', title: 'Geld aus der Kasse holen', description: 'Für den Kassensturz mit Papa am Tisch', icon: 'gem', group: 'morning', size: 'small', scope: 'duty', repeat: { type: 'weekly', days: [0] } },
  { id: 'faecher-leeren', title: 'Legefächer leeren', description: 'Alle Eier aus den Fächern holen', icon: 'egg', group: 'day', size: 'small', scope: 'duty', hint: 'mittags' },
  { id: 'kompost', title: 'Kompost-Tour', description: 'Kompost zu den Hühnern, leere Eierkartons aus der Küche in die Werkstatt', icon: 'leaf', group: 'day', size: 'small', scope: 'duty' },
  { id: 'buedchen-check', title: 'Büdchen-Check', description: 'Genug Eier drin? Bei Bedarf nachfüllen. Leeres Büdchen kostet Kunden!', icon: 'target', group: 'day', size: 'small', scope: 'duty', repeat: WE, count: 3, hint: '3× über den Tag', xp: 20 },
  { id: 'ausmisten', title: 'Hühnerhaus ausmisten', description: 'Boss-Aufgabe: alte Einstreu raus, frische Hobelspäne rein', icon: 'crown', group: 'day', size: 'large', scope: 'duty', repeat: { type: 'monthly', weekday: 6, nth: 1 }, hint: '1× im Monat', xp: 60 },
  { id: 'eier-service', title: 'Eier-Service', description: 'Eier säubern, in gute Kartons packen, in der Werkstatt lagern', icon: 'sparkles', group: 'evening', size: 'medium', scope: 'duty' },
  { id: 'faecher-zu', title: 'Legefächer schließen', description: 'Damit niemand in den Fächern schläft', icon: 'lock', group: 'evening', size: 'small', scope: 'duty', beforeDark: true },
  { id: 'schlafhaus-auf', title: 'Schlafhaus öffnen', description: 'Damit die Hühner ihre Stangen noch finden', icon: 'moon', group: 'evening', size: 'small', scope: 'duty', beforeDark: true },
]

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)
}

export function defaultTasks(): Task[] {
  const now = new Date().toISOString()
  const order: Record<GroupId, number> = { morning: 0, day: 0, evening: 0 }
  return SEEDS.map(({ xp, repeat, ...s }) => ({
    ...s,
    xp: xp ?? XP_BY_SIZE[s.size],
    repeat: repeat ?? { type: 'daily' },
    paused: false,
    order: order[s.group]++,
    createdAt: now,
  }))
}

export const DEFAULT_SETTINGS: Settings = {
  name: '',
  avatar: null,
  avatarIcon: 'mountain',
  soundOn: true,
  volume: 0.7,
  motion: 'full',
  dailyGoalPct: 100,
  weeklyGoalDays: 5,
  weeklyGoalXp: 600,
}

export function initialState(): AppState {
  return { version: 2, tasks: defaultTasks(), history: {}, achievements: {}, settings: { ...DEFAULT_SETTINGS }, family: { ...DEFAULT_FAMILY } }
}

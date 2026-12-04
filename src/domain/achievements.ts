import { levelFromXp } from './levels'
import { registerAchievementBonus, type Stats } from './stats'

export type Tier = 'bronze' | 'silver' | 'gold' | 'platinum'

export interface AchievementDef {
  id: string
  title: string
  desc: string
  icon: string
  tier: Tier
  bonus: number
  /** liefert [aktuell, Ziel] */
  progress: (s: Stats) => [number, number]
}

const lvl = (s: Stats) => levelFromXp(s.totalXp).level

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first', title: 'Erster Schritt', desc: 'Die erste Aufgabe erledigt', icon: 'bolt', tier: 'bronze', bonus: 5, progress: (s) => [s.totalDone, 1] },
  { id: 'perfect1', title: 'Volle Punktzahl', desc: 'Einen Tag komplett erledigt', icon: 'target', tier: 'bronze', bonus: 20, progress: (s) => [s.perfectDays, 1] },
  { id: 'streak3', title: 'Warmgelaufen', desc: '3 Tage in Folge das Tagesziel erreicht', icon: 'flame', tier: 'bronze', bonus: 15, progress: (s) => [s.bestStreak, 3] },
  { id: 'early', title: 'Frühaufsteher', desc: 'Alle Morgenaufgaben vor 8 Uhr erledigt', icon: 'sunrise', tier: 'bronze', bonus: 15, progress: (s) => [s.earlyBirds, 1] },
  { id: 'tasks50', title: 'Halbes Hundert', desc: '50 Aufgaben abgeschlossen', icon: 'check-badge', tier: 'silver', bonus: 30, progress: (s) => [s.totalDone, 50] },
  { id: 'morning7', title: 'Morgenroutine-Profi', desc: '7 Tage hintereinander alle Morgenaufgaben erledigt', icon: 'sunrise', tier: 'silver', bonus: 40, progress: (s) => [s.groupBestStreak.morning, 7] },
  { id: 'evening7', title: 'Nachtwache', desc: '7 Tage hintereinander alle Abendaufgaben erledigt', icon: 'moon', tier: 'silver', bonus: 40, progress: (s) => [s.groupBestStreak.evening, 7] },
  { id: 'streak7', title: 'Wochenserie', desc: '7 Tage in Folge das Tagesziel erreicht', icon: 'flame', tier: 'silver', bonus: 50, progress: (s) => [s.bestStreak, 7] },
  { id: 'level5', title: 'Aufsteiger', desc: 'Level 5 erreicht', icon: 'chevrons-up', tier: 'bronze', bonus: 0, progress: (s) => [lvl(s), 5] },
  { id: 'weekgoal', title: 'Wochenziel geknackt', desc: 'Ein Wochenziel erreicht', icon: 'calendar-check', tier: 'silver', bonus: 50, progress: (s) => [s.weeklyGoalsHit, 1] },
  { id: 'perfectweek', title: 'Perfekte Woche', desc: 'Eine komplette Woche (Mo–So) jeden Tag das Tagesziel erreicht', icon: 'crown', tier: 'gold', bonus: 100, progress: (s) => [s.perfectWeeks, 1] },
  { id: 'tasks100', title: 'Hunderter', desc: '100 Aufgaben abgeschlossen', icon: 'check-badge', tier: 'gold', bonus: 60, progress: (s) => [s.totalDone, 100] },
  { id: 'level10', title: 'Pro-Status', desc: 'Level 10 erreicht', icon: 'chevrons-up', tier: 'silver', bonus: 0, progress: (s) => [lvl(s), 10] },
  { id: 'streak14', title: 'Unaufhaltsam', desc: '14 Tage in Folge das Tagesziel erreicht', icon: 'flame', tier: 'gold', bonus: 100, progress: (s) => [s.bestStreak, 14] },
  { id: 'xp2500', title: 'XP-Sammler', desc: '2.500 XP gesammelt', icon: 'gem', tier: 'gold', bonus: 0, progress: (s) => [s.totalXp, 2500] },
  { id: 'perfect30', title: 'Perfektionist', desc: '30 Tage komplett erledigt', icon: 'target', tier: 'gold', bonus: 150, progress: (s) => [s.perfectDays, 30] },
  { id: 'tasks500', title: 'Maschine', desc: '500 Aufgaben abgeschlossen', icon: 'cpu', tier: 'platinum', bonus: 200, progress: (s) => [s.totalDone, 500] },
  { id: 'streak30', title: 'Eiserner Wille', desc: '30 Tage in Folge das Tagesziel erreicht', icon: 'shield', tier: 'platinum', bonus: 250, progress: (s) => [s.bestStreak, 30] },
  { id: 'level25', title: 'Elite', desc: 'Level 25 erreicht', icon: 'chevrons-up', tier: 'gold', bonus: 0, progress: (s) => [lvl(s), 25] },
  { id: 'perfectweek4', title: 'Monatsmeister', desc: '4 perfekte Wochen geschafft', icon: 'trophy', tier: 'platinum', bonus: 300, progress: (s) => [s.perfectWeeks, 4] },
  { id: 'level50', title: 'Master', desc: 'Level 50 erreicht', icon: 'star', tier: 'platinum', bonus: 0, progress: (s) => [lvl(s), 50] },
  { id: 'level100', title: 'Legende', desc: 'Level 100 erreicht', icon: 'crown', tier: 'platinum', bonus: 0, progress: (s) => [lvl(s), 100] },
]

registerAchievementBonus(Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a.bonus])))

/** Erfolge, die jetzt erfüllt, aber noch nicht freigeschaltet sind. */
export function newlyEarned(stats: Stats, unlocked: Record<string, unknown>): AchievementDef[] {
  return ACHIEVEMENTS.filter((a) => {
    if (unlocked[a.id]) return false
    const [cur, max] = a.progress(stats)
    return cur >= max
  })
}

export const TIER_LABEL: Record<Tier, string> = { bronze: 'Bronze', silver: 'Silber', gold: 'Gold', platinum: 'Platin' }

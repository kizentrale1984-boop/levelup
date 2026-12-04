import { levelFromXp, MAX_LEVEL, nextRank, rankFor, totalXpForLevel, xpForNext, XP_BY_SIZE } from '../domain/levels'
import { useStore } from '../state/store'
import { Icon } from '../ui/Icon'
import { AnimatedNumber, ProgressBar, ProgressRing } from '../ui/primitives'
import { GoalRow } from './Stats'

export function Level() {
  const { stats, state } = useStore()
  const info = levelFromXp(stats.totalXp)
  const nr = nextRank(info.level)
  const { settings } = state
  const today = stats.today
  const dailyTarget = Math.ceil((today.due * settings.dailyGoalPct) / 100)
  const avg7 = stats.lastDays.slice(-7).reduce((a, d) => a + d.xp, 0) / 7
  const daysToNext = !info.isMax && avg7 > 0 ? Math.ceil((info.needed - info.into) / avg7) : null

  const upcoming = Array.from({ length: 5 }, (_, i) => info.level + 1 + i).filter((l) => l <= MAX_LEVEL)

  return (
    <div className="screen">
      <header className="page-head">
        <span className="eyebrow">Level</span>
        <h1>Dein Rang</h1>
      </header>

      <section className="level-hero glass glow-violet">
        <ProgressRing pct={info.pct} size={176} stroke={12} colors={['var(--violet)', 'var(--blue)', 'var(--teal)']}>
          <span className="lv-label">LEVEL</span>
          <span className="lv-num">{info.level}</span>
          <span className="lv-rank">{rankFor(info.level)}</span>
        </ProgressRing>
        <div className="level-hero-text">
          <p className="num xp-line">
            <AnimatedNumber value={info.into} /> <span className="muted">/ {info.isMax ? '∞' : info.needed.toLocaleString('de-DE')} XP</span>
          </p>
          <ProgressBar pct={info.pct} tone="violet" />
          <p className="muted small">
            {info.isMax
              ? 'Maximales Level erreicht. Legende!'
              : `Noch ${(info.needed - info.into).toLocaleString('de-DE')} XP bis Level ${info.level + 1}`}
            {daysToNext !== null && ` · ca. ${daysToNext} ${daysToNext === 1 ? 'Tag' : 'Tage'}`}
          </p>
          <div className="lv-stats">
            <span>
              <Icon name="gem" size={14} /> <AnimatedNumber value={stats.totalXp} /> XP gesamt
            </span>
            {nr && (
              <span>
                <Icon name="chevrons-up" size={14} /> {nr.name} ab Level {nr.level}
              </span>
            )}
          </div>
        </div>
      </section>

      <section className="card glass">
        <div className="card-head">
          <h2>Ziele</h2>
        </div>
        <div className="goal-rows">
          <GoalRow label={`Tagesziel (${settings.dailyGoalPct} % der Aufgaben)`} cur={today.done} max={dailyTarget || 0} tone="default" />
          <GoalRow label="Wochenziel: Tage mit Tagesziel" cur={stats.week.goalDays} max={settings.weeklyGoalDays} tone="violet" />
          <GoalRow label="Wochenziel: XP" cur={stats.week.xp} max={settings.weeklyGoalXp} tone="gold" />
        </div>
      </section>

      <section className="card glass">
        <div className="card-head">
          <h2>Nächste Level</h2>
        </div>
        <ul className="lv-list">
          {upcoming.map((l) => (
            <li key={l}>
              <span className="lv-chip">{l}</span>
              <span className="grow">{rankFor(l)}</span>
              <span className="muted small num">{totalXpForLevel(l).toLocaleString('de-DE')} XP</span>
            </li>
          ))}
        </ul>
        {!info.isMax && <p className="muted tiny">Level {info.level} → {info.level + 1} braucht {xpForNext(info.level)} XP. Jedes Level braucht etwas mehr.</p>}
      </section>

      <section className="card glass">
        <div className="card-head">
          <h2>So sammelst du XP</h2>
        </div>
        <ul className="xp-rules">
          <li>
            <span className="xp-tag">+{XP_BY_SIZE.small}</span> Kleine Aufgabe
          </li>
          <li>
            <span className="xp-tag">+{XP_BY_SIZE.medium}</span> Mittlere Aufgabe
          </li>
          <li>
            <span className="xp-tag">+{XP_BY_SIZE.large}</span> Große Aufgabe
          </li>
          <li>
            <span className="xp-tag gold">Bonus</span> Für jede freigeschaltete Trophäe
          </li>
        </ul>
      </section>
    </div>
  )
}

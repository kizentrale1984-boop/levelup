import { parseKey, WEEKDAY_SHORT } from '../domain/dates'
import { GROUPS } from '../domain/stats'
import { useStore } from '../state/store'
import { GROUP_META } from '../ui/groups'
import { Icon } from '../ui/Icon'
import { AnimatedNumber, ProgressBar, ProgressRing } from '../ui/primitives'

export function Stats() {
  const { stats, state, today } = useStore()
  const { week, settings } = { week: stats.week, settings: state.settings }
  const maxXp = Math.max(60, ...week.days.map((d) => d.xp))
  const rec = state.history[today]
  const doneToday = rec
    ? Object.entries(rec.done)
        .map(([id, c]) => ({ id, ...c, title: rec.titles[id] ?? 'Aufgabe' }))
        .sort((a, b) => b.at - a.at)
    : []

  return (
    <div className="screen">
      <header className="page-head">
        <span className="eyebrow">Statistik</span>
        <h1>Dein Fortschritt</h1>
      </header>

      <div className="tiles">
        <Tile icon="gem" label="Gesamt-XP" tone="blue" value={stats.totalXp} />
        <Tile icon="check-badge" label="Aufgaben erledigt" tone="neon" value={stats.totalDone} />
        <Tile icon="flame" label="Aktuelle Serie" tone="gold" value={stats.currentStreak} unit={stats.currentStreak === 1 ? "Tag" : "Tage"} />
        <Tile icon="crown" label="Beste Serie" tone="violet" value={stats.bestStreak} unit={stats.bestStreak === 1 ? "Tag" : "Tage"} />
      </div>

      <section className="card glass">
        <div className="card-head">
          <h2>Diese Woche</h2>
          <span className="muted small">{week.xp} XP</span>
        </div>
        <div className="week-chart" role="img" aria-label="XP pro Tag in dieser Woche">
          {week.days.map((d) => {
            const isToday = d.key === today
            const future = d.key > today
            return (
              <div key={d.key} className={`wc-col ${isToday ? 'today' : ''} ${future ? 'future' : ''}`}>
                <span className="wc-val">{d.xp > 0 ? d.xp : ''}</span>
                <div className="wc-track">
                  <div className={`wc-bar ${d.goal ? 'goal' : ''}`} style={{ height: `${(d.xp / maxXp) * 100}%` }} />
                </div>
                <span className="wc-day">{WEEKDAY_SHORT[parseKey(d.key).getDay()]}</span>
                <span className={`wc-dot ${d.goal ? 'on' : ''}`} title={d.goal ? 'Tagesziel erreicht' : ''} />
              </div>
            )
          })}
        </div>
        <div className="goal-rows">
          <GoalRow label="Tage mit Tagesziel" cur={week.goalDays} max={settings.weeklyGoalDays} tone="default" />
          <GoalRow label="XP diese Woche" cur={week.xp} max={settings.weeklyGoalXp} tone="gold" />
        </div>
      </section>

      <section className="card glass">
        <div className="card-head">
          <h2>Letzte 4 Wochen</h2>
          <span className="muted small">{stats.perfectDays} perfekte Tage</span>
        </div>
        <div className="heat" role="img" aria-label="Erledigungsquote der letzten 28 Tage">
          {stats.lastDays.map((d) => (
            <span
              key={d.key}
              className={`heat-cell ${d.key === today ? 'today' : ''}`}
              style={{ ['--a' as string]: d.due ? 0.12 + d.pct * 0.88 : 0.04 }}
              title={`${parseKey(d.key).toLocaleDateString('de-DE')}: ${d.done}/${d.due}`}
            />
          ))}
        </div>
        <div className="heat-legend muted small">
          <span>weniger</span>
          {[0.12, 0.4, 0.7, 1].map((a) => (
            <span key={a} className="heat-cell" style={{ ['--a' as string]: a }} />
          ))}
          <span>mehr</span>
        </div>
      </section>

      <section className="card glass">
        <div className="card-head">
          <h2>Quote nach Tageszeit</h2>
        </div>
        <div className="group-rates">
          {GROUPS.map((g) => (
            <div key={g} className={`rate g-${g}`}>
              <ProgressRing pct={stats.groupRate[g]} size={84} stroke={8} colors={[`var(--${g})`, `var(--${g}-2)`]}>
                <span className="rate-pct">{Math.round(stats.groupRate[g] * 100)}%</span>
              </ProgressRing>
              <span className="rate-label">
                <Icon name={GROUP_META[g].icon} size={14} /> {GROUP_META[g].label}
              </span>
              <span className="muted tiny">Serie {stats.groupCurrentStreak[g]}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="card glass">
        <div className="card-head">
          <h2>Heute erledigt</h2>
          <span className="muted small">{doneToday.length}</span>
        </div>
        {doneToday.length === 0 ? (
          <p className="muted small">Noch nichts abgehakt. Der erste Haken wartet auf dich.</p>
        ) : (
          <ul className="done-list">
            {doneToday.map((d) => (
              <li key={d.id}>
                <span className={`dot g-${d.group}`} />
                <span className="grow">{d.title}</span>
                <span className="muted tiny">{new Date(d.at).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}</span>
                <span className="xp-tag">+{d.xp}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {stats.taskCounts.length > 0 && (
        <section className="card glass">
          <div className="card-head">
            <h2>Top-Aufgaben</h2>
            <span className="muted small">seit {parseKey(stats.firstDay).toLocaleDateString('de-DE')}</span>
          </div>
          <ul className="top-list">
            {stats.taskCounts.slice(0, 5).map((t, i) => (
              <li key={t.id}>
                <span className="rank">{i + 1}</span>
                <span className="grow">{t.title}</span>
                <span className="num">{t.count}×</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

function Tile({ icon, label, value, unit, tone }: { icon: string; label: string; value: number; unit?: string; tone: string }) {
  return (
    <div className={`tile glass tone-${tone}`}>
      <Icon name={icon} size={20} />
      <strong>
        <AnimatedNumber value={value} />
        {unit && <small> {unit}</small>}
      </strong>
      <span className="muted tiny">{label}</span>
    </div>
  )
}

export function GoalRow({ label, cur, max, tone }: { label: string; cur: number; max: number; tone: 'default' | 'gold' | 'violet' }) {
  const ok = cur >= max
  return (
    <div className={`goal-row ${ok ? 'ok' : ''}`}>
      <div className="goal-row-top">
        <span>{label}</span>
        <span className="num">
          {ok && <Icon name="check" size={14} stroke={2.6} />} {cur.toLocaleString('de-DE')} / {max.toLocaleString('de-DE')}
        </span>
      </div>
      <ProgressBar pct={max ? cur / max : 0} tone={tone} thin />
    </div>
  )
}

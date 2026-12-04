import { ACHIEVEMENTS, TIER_LABEL } from '../domain/achievements'
import { useStore } from '../state/store'
import { Icon } from '../ui/Icon'
import { ProgressBar } from '../ui/primitives'

export function Achievements() {
  const { state, stats } = useStore()
  const unlocked = state.achievements
  const count = Object.keys(unlocked).length
  const bonus = ACHIEVEMENTS.filter((a) => unlocked[a.id]).reduce((s, a) => s + a.bonus, 0)

  // freigeschaltete zuerst (neueste oben), dann nach Fortschritt
  const list = [...ACHIEVEMENTS].sort((a, b) => {
    const ua = unlocked[a.id]
    const ub = unlocked[b.id]
    if (ua && ub) return ub.at - ua.at
    if (ua) return -1
    if (ub) return 1
    const [ca, ma] = a.progress(stats)
    const [cb, mb] = b.progress(stats)
    return cb / mb - ca / ma
  })

  return (
    <div className="screen">
      <header className="page-head">
        <span className="eyebrow">Erfolge</span>
        <h1>Trophäen</h1>
      </header>

      <section className="ach-summary glass glow-gold">
        <Icon name="trophy" size={40} className="trophy" />
        <div>
          <strong className="big num">
            {count}
            <span className="muted"> / {ACHIEVEMENTS.length}</span>
          </strong>
          <span className="muted small">freigeschaltet · +{bonus} Bonus-XP</span>
        </div>
        <div className="grow">
          <ProgressBar pct={count / ACHIEVEMENTS.length} tone="gold" />
        </div>
      </section>

      <div className="ach-grid">
        {list.map((a) => {
          const u = unlocked[a.id]
          const [cur, max] = a.progress(stats)
          return (
            <article key={a.id} className={`ach glass tier-${a.tier} ${u ? 'unlocked' : 'locked'}`}>
              <div className="ach-badge">
                <Icon name={u ? a.icon : 'lock'} size={26} />
              </div>
              <div className="ach-body">
                <div className="ach-top">
                  <h3>{a.title}</h3>
                  <span className="tier">{TIER_LABEL[a.tier]}</span>
                </div>
                <p className="muted small">{a.desc}</p>
                {u ? (
                  <span className="ach-date tiny">
                    <Icon name="check" size={12} stroke={2.6} /> {new Date(u.at).toLocaleDateString('de-DE')}
                    {a.bonus > 0 && ` · +${a.bonus} XP`}
                  </span>
                ) : (
                  <div className="ach-progress">
                    <ProgressBar pct={cur / max} thin tone="violet" />
                    <span className="tiny muted num">
                      {Math.min(cur, max).toLocaleString('de-DE')}/{max.toLocaleString('de-DE')}
                    </span>
                  </div>
                )}
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}

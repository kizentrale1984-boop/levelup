import { useEffect } from 'react'
import { TIER_LABEL } from '../domain/achievements'
import { rankFor } from '../domain/levels'
import { useStore } from '../state/store'
import { GROUP_META } from './groups'
import { Icon } from './Icon'

// Funken rund um die Feier-Karte (fliegen von der Mitte nach außen)
const SPARKS = [
  [-90, -50, 0], [90, -40, 0.3], [-70, 40, 0.6], [80, 50, 0.9], [-110, -10, 0.15], [110, 0, 0.75], [-30, -95, 1.3],
].map(([x, y, d]) => ({ x, y, d }))
const DOTS = [[-40, -80, 0.45], [50, -70, 1.1], [35, 90, 0.5], [-95, 75, 1.5], [100, -85, 0.2]].map(([x, y, d]) => ({ x, y, d }))
const STARS = [
  { left: 18, top: 24, s: 16, d: 0 },
  { right: 22, top: 40, s: 16, d: 0.4 },
  { left: 30, bottom: 30, s: 12, d: 0.8 },
  { right: 34, bottom: 42, s: 12, d: 1.2 },
]

/** Große Einblendungen (Tageszeit geschafft, Tagesziel, Level-up) und Toasts (Trophäen). */
export function Celebrations() {
  const { celebrations, dismissCelebration, stats, reducedMotion } = useStore()
  const overlay = celebrations.find((c) => c.kind === 'goal' || c.kind === 'levelup' || c.kind === 'group')
  const toast = celebrations.find((c) => c.kind === 'achievement')

  useEffect(() => {
    if (!overlay) return
    const t = setTimeout(() => dismissCelebration(overlay.id), 3200)
    return () => clearTimeout(t)
  }, [overlay, dismissCelebration])

  useEffect(() => {
    if (!toast || overlay) return
    const t = setTimeout(() => dismissCelebration(toast.id), 3400)
    return () => clearTimeout(t)
  }, [toast, overlay, dismissCelebration])

  return (
    <>
      {overlay && (
        <div className="cele" onClick={() => dismissCelebration(overlay.id)} role="status" aria-live="polite">
          <div className={`cele-card ${overlay.kind}`}>
            {!reducedMotion && (
              <>
                {SPARKS.map((s, i) => (
                  <span key={`s${i}`} className="spark" style={{ ['--x' as string]: `${s.x}px`, ['--y' as string]: `${s.y}px`, animationDelay: `${s.d}s` }} />
                ))}
                {DOTS.map((s, i) => (
                  <span key={`d${i}`} className="spark dot" style={{ ['--x' as string]: `${s.x}px`, ['--y' as string]: `${s.y}px`, animationDelay: `${s.d}s` }} />
                ))}
              </>
            )}
            {STARS.map((s, i) => (
              <span
                key={`t${i}`}
                className="star"
                style={{ left: s.left, right: s.right, top: s.top, bottom: s.bottom, width: s.s, height: s.s, animationDelay: `${s.d}s` }}
              />
            ))}
            {overlay.kind === 'levelup' ? (
              <>
                <span className="lu-eyebrow">LEVEL UP</span>
                <div className="lu-num">{overlay.level}</div>
                <h3>{rankFor(overlay.level)}</h3>
                <p className="muted">Du hast Level {overlay.level} erreicht.</p>
              </>
            ) : (
              <>
                <div className="big">
                  <Icon name="check" size={50} stroke={3} />
                </div>
                <h3>{overlay.kind === 'goal' ? 'Super gemacht!' : `${GROUP_META[overlay.group].label} geschafft!`}</h3>
                {overlay.kind === 'goal' && <p className="muted">Tagesziel erreicht</p>}
                <div className="cx">+{overlay.kind === 'goal' ? stats.today.xp : overlay.xp} XP</div>
              </>
            )}
            <small>Tippen zum Schließen</small>
          </div>
        </div>
      )}
      {toast && !overlay && toast.kind === 'achievement' && (
        <div className={`toast glass tier-${toast.ach.tier}`} role="status" aria-live="polite" onClick={() => dismissCelebration(toast.id)}>
          <span className="toast-badge">
            <Icon name={toast.ach.icon} size={22} />
          </span>
          <span className="toast-text">
            <span className="tiny">Trophäe freigeschaltet · {TIER_LABEL[toast.ach.tier]}</span>
            <strong>{toast.ach.title}</strong>
          </span>
          {toast.ach.bonus > 0 && <span className="xp-tag gold">+{toast.ach.bonus}</span>}
        </div>
      )}
    </>
  )
}

import { memo } from 'react'

// Animierter Hintergrund: Neon-Gitterboden, der langsam heranläuft, und aufsteigende Lichtpunkte wie XP.
// Nur transform/opacity-Animationen, damit es auf dem Handy flüssig bleibt.
const MOTES = [
  [8, 9, 0, ''], [22, 12, 3, 'g'], [37, 10, 6, 'v'], [51, 13, 1.5, ''], [64, 9.5, 4.5, 'g'],
  [78, 11, 2, ''], [90, 12.5, 7, 'v'], [30, 14, 8, ''], [70, 10.5, 9, 'g'],
] as const

function FxBackgroundInner() {
  return (
    <div className="fx-bg" aria-hidden="true">
      <div className="grid-floor" />
      {MOTES.map(([l, d, dl, c], i) => (
        <span key={i} className={`mote ${c}`} style={{ left: `${l}%`, animationDuration: `${d}s`, animationDelay: `${dl}s` }} />
      ))}
    </div>
  )
}

export const FxBackground = memo(FxBackgroundInner)

import { useState } from 'react'
import { parseKey } from '../domain/dates'
import { dutyFor, KID_NAME, KIDS, nextDays, other, plannedDuty } from '../domain/family'
import type { KidId } from '../domain/types'
import { useStore } from '../state/store'
import { Icon } from '../ui/Icon'
import { Sheet } from '../ui/primitives'

export function KidBadge({ kid, small }: { kid: KidId; small?: boolean }) {
  return <span className={`kid-badge k-${kid} ${small ? 'sm' : ''}`}>{KID_NAME[kid]}</span>
}

/** Dienstplan der nächsten 14 Tage. Tausch wird mündlich abgesprochen und hier nur auf diesem Handy eingetragen. */
export function Plan() {
  const { state, today, kid, swapDay } = useStore()
  const f = state.family
  const days = nextDays(today, 14)
  const [pick, setPick] = useState<string | null>(null)

  const pickDuty = pick ? dutyFor(f, pick) : null
  const doSwap = (to: KidId) => {
    if (!pick) return
    swapDay(pick, to)
    setPick(null)
  }
  const close = () => setPick(null)

  return (
    <div className="screen plan">
      <div className="sec">
        <h2>
          <Icon name="calendar-check" size={18} /> Hühnerdienst
        </h2>
      </div>

      <ul className="plan-list">
        {days.map((k) => {
          const d = dutyFor(f, k)
          const swapped = !!f.swaps[k]
          const mine = kid === d
          return (
            <li key={k}>
              <button className={`plan-day ${mine ? 'mine' : ''} ${k === today ? 'today' : ''}`} onClick={() => setPick(k)}>
                <span className="pd-date">
                  <b>{k === today ? 'Heute' : parseKey(k).toLocaleDateString('de-DE', { weekday: 'short' })}</b>
                  <span>{parseKey(k).toLocaleDateString('de-DE', { day: 'numeric', month: 'numeric' })}</span>
                </span>
                <KidBadge kid={d} />
                {swapped && (
                  <span className="pd-swap">
                    <Icon name="repeat" size={13} /> getauscht
                  </span>
                )}
                {[0, 6].includes(parseKey(k).getDay()) && <span className="pd-we">Büdchen</span>}
                <Icon name="chevron-right" size={18} className="muted" />
              </button>
            </li>
          )
        })}
      </ul>
      <p className="muted small center">Tauscht ihr einen Tag? Sprecht euch ab und tippt den Tag an, damit es hier richtig steht.</p>

      <Sheet open={!!pick} onClose={close} title={pick ? parseKey(pick).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' }) : ''}>
        {pick && pickDuty && (
          <div className="form">
            <p>
              Hühnerdienst hat <KidBadge kid={pickDuty} small />
              {f.swaps[pick] ? ` (eigentlich ${KID_NAME[plannedDuty(f, pick)]})` : ''}.
            </p>
            {kid && kid === pickDuty && (
              <button className="btn wide" onClick={() => doSwap(other(kid))}>
                {KID_NAME[other(kid)]} übernimmt für mich
              </button>
            )}
            {kid && kid !== pickDuty && (
              <button className="btn wide" onClick={() => doSwap(kid)}>
                Ich übernehme für {KID_NAME[pickDuty]}
              </button>
            )}
            {!kid &&
              KIDS.filter((x) => x !== pickDuty).map((x) => (
                <button key={x} className="btn wide" onClick={() => doSwap(x)}>
                  {KID_NAME[x]} übernimmt diesen Tag
                </button>
              ))}
            {f.swaps[pick] && (
              <button className="btn ghost wide" onClick={() => doSwap(plannedDuty(f, pick))}>
                Tausch rückgängig machen
              </button>
            )}
            <p className="muted small">Das gilt nur auf diesem Handy. Sprecht euch ab, dann trägt es jeder bei sich ein.</p>
          </div>
        )}
      </Sheet>

    </div>
  )
}


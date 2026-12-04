import { useState } from 'react'
import { parseKey } from '../domain/dates'
import { balanceText, dutyFor, KID_NAME, KIDS, nextDays, other, plannedDuty, RESCUE_XP } from '../domain/family'
import type { KidId } from '../domain/types'
import { useStore } from '../state/store'
import { Icon } from '../ui/Icon'
import { Sheet } from '../ui/primitives'
import { RedeemBox, ShareBox } from '../ui/ShareBox'

export function KidBadge({ kid, small }: { kid: KidId; small?: boolean }) {
  return <span className={`kid-badge k-${kid} ${small ? 'sm' : ''}`}>{KID_NAME[kid]}</span>
}

/** Dienstplan der nächsten 14 Tage mit Tauschen und Tauschkonto. */
export function Plan() {
  const { state, today, kid, swapDay, redeem } = useStore()
  const f = state.family
  const days = nextDays(today, 14)
  const [pick, setPick] = useState<string | null>(null)
  const [shareText, setShareText] = useState<string | null>(null)
  const [redeemOpen, setRedeemOpen] = useState(false)

  const pickDuty = pick ? dutyFor(f, pick) : null
  const doSwap = (to: KidId) => {
    if (!pick) return
    setShareText(swapDay(pick, to))
  }
  const close = () => {
    setPick(null)
    setShareText(null)
  }

  return (
    <div className="screen plan">
      <div className="sec">
        <h2>
          <Icon name="calendar-check" size={18} /> Hühnerdienst
        </h2>
        <button className="btn ghost sm" onClick={() => setRedeemOpen(true)}>
          <Icon name="download" size={16} /> Code einlösen
        </button>
      </div>

      <div className="card glass balance">
        <Icon name="repeat" size={20} />
        <div>
          <b>Tauschkonto</b>
          <p>{balanceText(f)}</p>
        </div>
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
      <p className="muted small center">Tippe auf einen Tag, um zu tauschen. Wer einspringt, bekommt +{RESCUE_XP} XP Retter-Bonus.</p>

      <Sheet open={!!pick} onClose={close} title={pick ? parseKey(pick).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' }) : ''}>
        {pick && pickDuty && !shareText && (
          <div className="form">
            <p>
              Hühnerdienst hat <KidBadge kid={pickDuty} small />
              {f.swaps[pick] ? ` (eigentlich ${KID_NAME[plannedDuty(f, pick)]})` : ''}.
            </p>
            {kid && kid === pickDuty && (
              <button className="btn wide" onClick={() => doSwap(other(kid))}>
                Ich kann nicht. {KID_NAME[other(kid)]} soll übernehmen
              </button>
            )}
            {kid && kid !== pickDuty && (
              <button className="btn wide" onClick={() => doSwap(kid)}>
                Ich springe für {KID_NAME[pickDuty]} ein (+{RESCUE_XP} XP)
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
            <p className="muted small">Danach bekommst du eine Nachricht mit Code. Schick sie in eure Familiengruppe, damit alle Handys den Tausch kennen.</p>
          </div>
        )}
        {shareText && (
          <div className="form">
            <p>
              <b>Eingetragen.</b> Jetzt die Nachricht an die Familie schicken:
            </p>
            <ShareBox text={shareText} onDone={close} />
          </div>
        )}
      </Sheet>

      <Sheet open={redeemOpen} onClose={() => setRedeemOpen(false)} title="Code einlösen">
        <div className="form">
          <p className="muted small">Kopiere die ganze WhatsApp-Nachricht mit dem Code und füge sie hier ein.</p>
          <RedeemBox onRedeem={redeem} />
        </div>
      </Sheet>
    </div>
  )
}


import { useState } from 'react'
import { Icon } from './Icon'

/** Zeigt eine fertige Nachricht mit Code und bietet Teilen/Kopieren an. */
export function ShareBox({ text, onDone }: { text: string; onDone?: () => void }) {
  const [msg, setMsg] = useState('')
  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ text })
        setMsg('Geteilt.')
        return
      }
    } catch (e) {
      if ((e as Error)?.name === 'AbortError') return
    }
    await copy()
  }
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setMsg('Kopiert. Jetzt in WhatsApp einfügen.')
    } catch {
      setMsg('Text unten lange drücken, alles markieren und kopieren.')
    }
  }
  return (
    <div className="sharebox">
      <textarea className="code" readOnly rows={4} value={text} onFocus={(e) => e.target.select()} />
      <div className="btn-row">
        <button className="btn" onClick={share}>
          <Icon name="upload" size={18} /> Teilen
        </button>
        <button className="btn ghost" onClick={copy}>
          <Icon name="list" size={18} /> Kopieren
        </button>
      </div>
      {msg && <p className="note">{msg}</p>}
      {onDone && (
        <button className="btn ghost wide" onClick={onDone}>
          Fertig
        </button>
      )}
    </div>
  )
}

/** Feld zum Einfügen eines Codes aus WhatsApp. */
export function RedeemBox({ onRedeem }: { onRedeem: (text: string) => { ok: boolean; msg: string } }) {
  const [text, setText] = useState('')
  const [res, setRes] = useState<{ ok: boolean; msg: string } | null>(null)
  const paste = async () => {
    try {
      const t = await navigator.clipboard.readText()
      setText(t)
    } catch {
      setRes({ ok: false, msg: 'Einfügen ist hier blockiert. Lange ins Feld drücken und „Einfügen“ wählen.' })
    }
  }
  return (
    <div className="redeem">
      <textarea
        className="code"
        rows={3}
        value={text}
        placeholder="Nachricht mit LEVELUP:… hier einfügen"
        onChange={(e) => {
          setText(e.target.value)
          setRes(null)
        }}
      />
      <div className="btn-row">
        <button className="btn ghost" onClick={paste}>
          <Icon name="download" size={18} /> Einfügen
        </button>
        <button
          className="btn"
          disabled={!text.trim()}
          onClick={() => {
            const r = onRedeem(text)
            setRes(r)
            if (r.ok) setText('')
          }}
        >
          <Icon name="check" size={18} /> Einlösen
        </button>
      </div>
      {res && <p className={`note ${res.ok ? '' : 'bad'}`}>{res.msg}</p>}
    </div>
  )
}

import { useMemo, useState } from 'react'
import { FIXED_PROFILE } from '../data/storage'
import { addDays, dateKey, formatLong } from '../domain/dates'
import { dutyFor, KID_NAME, KIDS } from '../domain/family'
import { isDueOn } from '../domain/schedule'
import { sunsetLabel } from '../domain/sun'
import type { KidId } from '../domain/types'
import { useStore } from '../state/store'
import { Icon } from '../ui/Icon'
import { ConfirmButton, Segmented } from '../ui/primitives'
import { ShareBox } from '../ui/ShareBox'
import { KidBadge, Plan } from './Plan'

type PTab = 'kontrolle' | 'plan' | 'mehr'

/** Papa-Profil: Kontrolle mit Nachbessern-Hinweis, Dienstplan, Einstellungen. */
export function PapaApp() {
  const [tab, setTab] = useState<PTab>('kontrolle')
  const tabs: { id: PTab; label: string; icon: string }[] = [
    { id: 'kontrolle', label: 'Kontrolle', icon: 'check-badge' },
    { id: 'plan', label: 'Dienstplan', icon: 'calendar-check' },
    { id: 'mehr', label: 'Einstellungen', icon: 'gear' },
  ]
  return (
    <div className="app papa">
      <header className="appbar solid">
        <span className="av papa-av">
          <span className="av-in">
            <Icon name="shield" size={18} />
          </span>
        </span>
        <div className="who">
          <strong>Papa-Zentrale</strong>
          <span>{formatLong(dateKey())}</span>
        </div>
      </header>
      <main key={tab} className="view">
        {tab === 'kontrolle' && <Kontrolle />}
        {tab === 'plan' && <Plan />}
        {tab === 'mehr' && <PapaSettings />}
      </main>
      <nav className="nav" aria-label="Hauptnavigation">
        <div className="nav-in">
          {tabs.map((t) => (
            <button key={t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>
              <Icon name={t.icon} size={22} />
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}

function Kontrolle() {
  const { state, today, makeFixCode } = useStore()
  const f = state.family
  const duty = dutyFor(f, today)
  const [kid, setKid] = useState<KidId>(duty)
  const [taskId, setTaskId] = useState('')
  const [note, setNote] = useState('')
  const [out, setOut] = useState<string | null>(null)

  const tasks = useMemo(
    () => state.tasks.filter((t) => isDueOn(t, today, { kid, family: f })).sort((a, b) => a.group.localeCompare(b.group) || a.order - b.order),
    [state.tasks, today, kid, f],
  )
  const task = tasks.find((t) => t.id === taskId)

  return (
    <div className="screen">
      <div className="card glass papa-today">
        <div>
          <span className="muted small">Hühnerdienst heute</span>
          <KidBadge kid={duty} />
        </div>
        <div>
          <span className="muted small">Morgen</span>
          <KidBadge kid={dutyFor(f, addDays(today, 1))} />
        </div>
        <div>
          <span className="muted small">Sonnenuntergang</span>
          <b>{sunsetLabel(today, f.lat, f.lon)}</b>
        </div>
      </div>

      <div className="sec">
        <h2>
          <Icon name="refresh" size={18} /> Nachbessern lassen
        </h2>
      </div>
      {!out ? (
        <div className="card glass form">
          <Segmented<KidId>
            label="Kind"
            value={kid}
            onChange={(k) => {
              setKid(k)
              setTaskId('')
            }}
            options={KIDS.map((k) => ({ value: k, label: KID_NAME[k] + (k === duty ? ' 🐔' : '') }))}
          />
          <label className="field">
            <span>Was ist nicht ordentlich?</span>
            <select value={taskId} onChange={(e) => setTaskId(e.target.value)}>
              <option value="">Aufgabe wählen …</option>
              {tasks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Kurzer Hinweis (optional)</span>
            <input value={note} maxLength={120} placeholder="z. B. Fach 2 ist noch voll" onChange={(e) => setNote(e.target.value)} />
          </label>
          <button className="btn wide" disabled={!task} onClick={() => task && setOut(makeFixCode(kid, task, note.trim()))}>
            <Icon name="refresh" size={18} /> Hinweis erstellen
          </button>
          <p className="muted small">
            Tipp: Schick dein Foto in WhatsApp direkt mit. Löst {KID_NAME[kid]} den Code ein, wird die Aufgabe rot markiert und die XP sind eingefroren, bis nachgebessert ist.
          </p>
        </div>
      ) : (
        <div className="card glass form">
          <p>
            <b>Fertig.</b> Schick diese Nachricht zusammen mit deinem Foto an {KID_NAME[kid]}:
          </p>
          <ShareBox
            text={out}
            onDone={() => {
              setOut(null)
              setNote('')
              setTaskId('')
            }}
          />
        </div>
      )}
    </div>
  )
}

function PapaSettings() {
  const { state, makePlanCode, setProfile } = useStore()
  const f = state.family
  const [start, setStart] = useState(f.dutyStart)
  const [first, setFirst] = useState<KidId>(f.dutyFirst)
  const [lat, setLat] = useState(f.lat)
  const [lon, setLon] = useState(f.lon)
  const [geoMsg, setGeoMsg] = useState('')
  const [out, setOut] = useState<string | null>(null)

  const locate = () => {
    if (!navigator.geolocation) return setGeoMsg('Standort ist hier nicht verfügbar.')
    setGeoMsg('Suche Standort …')
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setLat(Math.round(p.coords.latitude * 100) / 100)
        setLon(Math.round(p.coords.longitude * 100) / 100)
        setGeoMsg('Standort übernommen (auf ca. 1 km gerundet).')
      },
      () => setGeoMsg('Standort wurde nicht freigegeben. Es bleibt bei der Mitte Deutschlands.'),
      { timeout: 10000 },
    )
  }

  return (
    <div className="screen">
      <div className="sec">
        <h2>
          <Icon name="calendar-check" size={18} /> Dienstplan einstellen
        </h2>
      </div>
      {!out ? (
        <div className="card glass form">
          <label className="field">
            <span>Wechsel beginnt am</span>
            <input type="date" value={start} onChange={(e) => setStart(e.target.value)} />
          </label>
          <div className="field">
            <span>An diesem Tag hat Dienst</span>
            <Segmented<KidId> label="Erster Dienst" value={first} onChange={setFirst} options={KIDS.map((k) => ({ value: k, label: KID_NAME[k] }))} />
          </div>
          <div className="field">
            <span>Ort für den Sonnenuntergang</span>
            <button className="btn ghost" onClick={locate}>
              <Icon name="sun" size={18} /> Meinen Standort nehmen
            </button>
            {geoMsg && <p className="note">{geoMsg}</p>}
          </div>
          <button className="btn wide" onClick={() => setOut(makePlanCode({ dutyStart: start || dateKey(), dutyFirst: first, lat, lon }))}>
            Plan speichern & an Kinder senden
          </button>
          <p className="muted small">Die Kinder lösen den Code einmal ein, dann rechnen alle Handys mit demselben Plan. Bereits getauschte Tage bleiben erhalten.</p>
        </div>
      ) : (
        <div className="card glass form">
          <p>
            <b>Gespeichert.</b> Schick das an Elias und Melena:
          </p>
          <ShareBox text={out} onDone={() => setOut(null)} />
        </div>
      )}

      <div className="sec">
        <h2>
          <Icon name="user" size={18} /> Profil
        </h2>
      </div>
      <div className="card glass form">
        <p className="muted small">Dieses Handy ist als Papa-Handy eingerichtet.</p>
        {!FIXED_PROFILE && (<ConfirmButton className="btn ghost" label="Profil wechseln" confirmLabel="Sicher? Nochmal tippen" onConfirm={() => setProfile(null)} />)}
      </div>
    </div>
  )
}

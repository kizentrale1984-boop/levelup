import { useMemo, useState } from 'react'
import { addDays, dateKey, formatLong } from '../domain/dates'
import { dutyFor, KIDS } from '../domain/family'
import { isDueOn } from '../domain/schedule'
import { sunsetLabel } from '../domain/sun'
import { useStore } from '../state/store'
import { Icon } from '../ui/Icon'
import { GROUP_META } from '../ui/groups'
import { KidBadge, Plan } from './Plan'

type PTab = 'kontrolle' | 'plan'

/** Papa-Profil: Überblick, wer heute was zu tun hat, und Hühnerplan. */
export function PapaApp() {
  const [tab, setTab] = useState<PTab>('kontrolle')
  const tabs: { id: PTab; label: string; icon: string }[] = [
    { id: 'kontrolle', label: 'Heute', icon: 'check-badge' },
    { id: 'plan', label: 'Hühnerplan', icon: 'calendar-check' },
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
  const { state, today } = useStore()
  const f = state.family
  const duty = dutyFor(f, today)
  const lists = useMemo(
    () =>
      KIDS.map((kid) => ({
        kid,
        tasks: state.tasks
          .filter((t) => isDueOn(t, today, { kid, family: f }))
          .sort((a, b) => GROUP_ORDER[a.group] - GROUP_ORDER[b.group] || a.order - b.order),
      })),
    [state.tasks, today, f],
  )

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

      {lists.map(({ kid, tasks }) => (
        <div key={kid}>
          <div className="sec">
            <h2>
              <KidBadge kid={kid} /> heute
            </h2>
          </div>
          <ul className="card glass papa-list">
            {tasks.map((t) => (
              <li key={t.id}>
                <Icon name={t.icon} size={18} />
                <span>
                  <b>{t.title}</b>
                  {t.description && <small className="muted">{t.description}</small>}
                </span>
                <em className="muted small">{GROUP_META[t.group].label}</em>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

const GROUP_ORDER = { morning: 0, day: 1, evening: 2 } as const

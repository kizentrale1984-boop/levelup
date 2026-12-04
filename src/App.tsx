import { useEffect, useState } from 'react'
import { unlock } from './audio/sound'
import { Home } from './screens/Home'
import { PapaApp } from './screens/Papa'
import { Plan } from './screens/Plan'
import { Welcome } from './screens/Welcome'
import { SettingsSheet } from './screens/SettingsSheet'
import { TaskManager } from './screens/TaskManager'
import { useStore } from './state/store'
import { Celebrations } from './ui/Celebrations'
import { FxBackground } from './ui/FxBackground'
import { Icon } from './ui/Icon'

type Tab = 'home' | 'plan'
const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'home', label: 'Heute', icon: 'home' },
  { id: 'plan', label: 'Hühnerplan', icon: 'calendar-check' },
]

const tabFromHash = (): Tab => {
  const h = location.hash.replace('#', '') as Tab
  return TABS.some((t) => t.id === h) ? h : 'home'
}

export default function App() {
  const { state, saveError } = useStore()
  const [tab, setTab] = useState<Tab>(tabFromHash)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [managerOpen, setManagerOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  // Audio erst nach der ersten Interaktion freischalten (Browser-Vorgabe)
  useEffect(() => {
    const on = () => unlock()
    window.addEventListener('pointerdown', on, { once: true, capture: true })
    window.addEventListener('keydown', on, { once: true, capture: true })
    return () => {
      window.removeEventListener('pointerdown', on, { capture: true })
      window.removeEventListener('keydown', on, { capture: true })
    }
  }, [])

  useEffect(() => {
    const fn = () => setTab(tabFromHash())
    window.addEventListener('hashchange', fn)
    return () => window.removeEventListener('hashchange', fn)
  }, [])

  // App-Leiste bekommt beim Scrollen einen Hintergrund
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 24)
    fn()
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  const go = (t: Tab) => {
    setTab(t)
    if (location.hash !== `#${t}`) history.replaceState(null, '', `#${t}`)
    window.scrollTo({ top: 0 })
  }

  const s = state.settings
  if (!state.family.profile) return <Welcome />
  if (state.family.profile === 'papa') return <PapaApp />
  const onHero = tab === 'home' && !scrolled
  return (
    <div className="app">
      <FxBackground />
      <header className={`appbar ${onHero ? 'over-hero' : 'solid'}`}>
        <span className="av" style={{ ['--p' as string]: 0 }}>
          <span className="av-in">{s.avatar ? <img src={s.avatar} alt="" /> : <Icon name={s.avatarIcon} size={18} />}</span>
        </span>
        <div className="who">
          <strong>{s.name || 'Hallo'}</strong>
          <span>{new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
        </div>
        <button className="iconbtn" onClick={() => setSettingsOpen(true)} aria-label="Einstellungen">
          <Icon name="gear" size={22} />
        </button>
      </header>

      {saveError && <div className="warn">Speichern ist in diesem Browser blockiert. Fortschritt geht beim Schließen verloren.</div>}

      <main key={tab} className={`view view-${tab}`}>
        {tab === 'home' && <Home onManage={() => setManagerOpen(true)} onPlan={() => go('plan')} />}
        {tab === 'plan' && <Plan />}
      </main>

      <nav className="nav" aria-label="Hauptnavigation">
        <div className="nav-in">
          {TABS.map((t) => (
            <button key={t.id} className={tab === t.id ? 'on' : ''} aria-current={tab === t.id ? 'page' : undefined} onClick={() => go(t.id)}>
              <Icon name={t.icon} size={22} />
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      </nav>

      <SettingsSheet
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onManage={() => {
          setSettingsOpen(false)
          setManagerOpen(true)
        }}
      />
      <TaskManager open={managerOpen} onClose={() => setManagerOpen(false)} />
      <Celebrations />
    </div>
  )
}

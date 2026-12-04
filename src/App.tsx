import { useEffect, useState } from 'react'
import { unlock } from './audio/sound'
import { levelFromXp, rankFor } from './domain/levels'
import { Achievements } from './screens/Achievements'
import { Home } from './screens/Home'
import { Level } from './screens/Level'
import { PapaApp } from './screens/Papa'
import { Plan } from './screens/Plan'
import { Welcome } from './screens/Welcome'
import { SettingsSheet } from './screens/SettingsSheet'
import { Stats } from './screens/Stats'
import { TaskManager } from './screens/TaskManager'
import { useStore } from './state/store'
import { Celebrations } from './ui/Celebrations'
import { FxBackground } from './ui/FxBackground'
import { Icon } from './ui/Icon'

type Tab = 'home' | 'plan' | 'stats' | 'erfolge' | 'level'
const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'plan', label: 'Plan', icon: 'calendar-check' },
  { id: 'stats', label: 'Stats', icon: 'chart' },
  { id: 'erfolge', label: 'Erfolge', icon: 'trophy' },
  { id: 'level', label: 'Level', icon: 'layers' },
]

const tabFromHash = (): Tab => {
  const h = location.hash.replace('#', '') as Tab
  return TABS.some((t) => t.id === h) ? h : 'home'
}

export default function App() {
  const { state, stats, saveError } = useStore()
  const [tab, setTab] = useState<Tab>(tabFromHash)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [managerOpen, setManagerOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const lv = levelFromXp(stats.totalXp)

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
        <button className="av" onClick={() => go('level')} aria-label={`Level ${lv.level}, zur Level-Ansicht`} style={{ ['--p' as string]: lv.pct }}>
          <span className="av-in">{s.avatar ? <img src={s.avatar} alt="" /> : <Icon name={s.avatarIcon} size={18} />}</span>
        </button>
        <div className="who">
          <strong>
            {s.name || 'Player'} <Icon name="crown" size={14} fill="currentColor" stroke={1} />
          </strong>
          <span>
            <b>LV {lv.level}</b> · {rankFor(lv.level)} · {Math.round(lv.pct * 100)} %
          </span>
        </div>
        <span className="streak" title="Serie">
          <Icon name="flame" size={14} fill="currentColor" stroke={0} />
          {stats.currentStreak}
        </span>
        <button className="iconbtn" onClick={() => setSettingsOpen(true)} aria-label="Einstellungen">
          <Icon name="gear" size={22} />
        </button>
      </header>

      {saveError && <div className="warn">Speichern ist in diesem Browser blockiert. Fortschritt geht beim Schließen verloren.</div>}

      <main key={tab} className={`view view-${tab}`}>
        {tab === 'home' && <Home onManage={() => setManagerOpen(true)} onPlan={() => go('plan')} />}
        {tab === 'plan' && <Plan />}
        {tab === 'stats' && <Stats />}
        {tab === 'erfolge' && <Achievements />}
        {tab === 'level' && <Level />}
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

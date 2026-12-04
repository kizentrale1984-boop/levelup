import { memo, useState } from 'react'
import type { Task } from '../domain/types'
import { useStore } from '../state/store'
import { Icon } from './Icon'

// Kompakte Aufgabenkarte mit Abhak-Effekt:
// knallgrünes Häkchen, weißer Lichtblitz, Strahlen, zwei Schockwellen,
// 28 grüne, weiße und goldene Funken, Aufleuchten der Karte und „+XP“.
// Beim Zurücknehmen zieht sich das Häkchen zurück und „−XP“ erscheint.

interface Particle {
  x: number
  y: number
  kind: '' | 's' | 'w'
  delay: number
}
interface Burst {
  id: number
  on: boolean
  xp: number
  parts: Particle[]
}

function makeParticles(): Particle[] {
  return Array.from({ length: 28 }, (_, i) => {
    const a = Math.random() * Math.PI * 2
    const d = 46 + Math.random() * 60
    return {
      x: Math.cos(a) * d,
      y: Math.sin(a) * d * 0.8,
      kind: i % 4 === 0 ? 's' : i % 3 === 0 ? 'w' : '',
      delay: Math.floor(Math.random() * 60),
    }
  })
}

const RAYS = Array.from({ length: 10 }, (_, i) => i * 36 + 18)
let burstId = 1

function TaskCardInner({ task, done, ticks = 0, fix = false, sunset = '' }: { task: Task; done: boolean; ticks?: number; fix?: boolean; sunset?: string }) {
  const { toggle, reducedMotion } = useStore()
  const [bursts, setBursts] = useState<Burst[]>([])

  const onToggle = () => {
    const res = toggle(task.id)
    if (!res) return
    if (navigator.vibrate && (res.checked || res.partial)) navigator.vibrate(15)
    if (res.partial) return
    const b: Burst = { id: burstId++, on: res.checked, xp: res.xp, parts: res.checked && !reducedMotion ? makeParticles() : [] }
    setBursts((x) => [...x, b])
    setTimeout(() => setBursts((x) => x.filter((y) => y.id !== b.id)), 1250)
  }

  const zap = bursts.some((b) => b.on)
  const need = task.count ?? 1
  return (
    <button
      type="button"
      className={`tcard ${done ? 'done' : ''} ${zap ? 'zap' : ''} ${fix && !done ? 'fix' : ''}`}
      role="checkbox"
      aria-checked={done}
      aria-label={`${task.title}, ${task.xp} XP, ${done ? 'erledigt' : 'offen'}`}
      onClick={onToggle}
    >
      <svg className="chk" viewBox="0 0 32 32" aria-hidden="true">
        <circle className="r" cx="16" cy="16" r="14" />
        <circle className="f" cx="16" cy="16" r="14" />
        <path d="M10 16.5l4 4 8-9" />
      </svg>
      <span className="ti">
        <Icon name={task.icon} size={20} />
      </span>
      <span className="tt">
        <b>{task.title}</b>
        {task.description && <span>{task.description}</span>}
        {(task.hint || sunset || need > 1) && (
          <span className="tmeta">
            {sunset && (
              <em className="dark">
                <Icon name="moon" size={12} /> vor Dunkelheit · Sonnenuntergang {sunset}
              </em>
            )}
            {task.hint && <em>{task.hint}</em>}
            {need > 1 && (
              <span className="dots" aria-label={`${Math.min(ticks, need)} von ${need}`}>
                {Array.from({ length: need }, (_, i) => (
                  <i key={i} className={i < (done ? need : ticks) ? 'on' : ''} />
                ))}
              </span>
            )}
          </span>
        )}
      </span>
      <span className="xp">+{task.xp} XP</span>

      {bursts.map((b) =>
        b.on ? (
          <span key={b.id} className="fx" aria-hidden="true">
            <span className="flash" />
            <span className="ring1" />
            <span className="ring2" />
            {!reducedMotion && RAYS.map((r) => <span key={r} className="ray" style={{ ['--r' as string]: `${r}deg` }} />)}
            {b.parts.map((p, i) => (
              <span
                key={i}
                className={`p ${p.kind}`}
                style={{ ['--x' as string]: `${p.x.toFixed(1)}px`, ['--y' as string]: `${p.y.toFixed(1)}px`, animationDelay: `${p.delay}ms` }}
              />
            ))}
          </span>
        ) : null,
      )}
      {bursts.map((b) => (
        <span key={`x${b.id}`} className={`pop ${b.on ? '' : 'off'}`} aria-hidden="true">
          {b.on ? `+${b.xp} XP` : `−${b.xp} XP`}
        </span>
      ))}
    </button>
  )
}

export const TaskCard = memo(TaskCardInner)

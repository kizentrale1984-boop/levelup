import { useEffect, useState } from 'react'
import { dateKey, WEEKDAY_SHORT, WEEK_ORDER } from '../domain/dates'
import { XP_BY_SIZE } from '../domain/levels'
import { describeRepeat } from '../domain/schedule'
import type { GroupId, Repeat, Task, TaskSize } from '../domain/types'
import { uid } from '../data/defaults'
import { useStore } from '../state/store'
import { GROUP_META } from '../ui/groups'
import { Icon, TASK_ICONS } from '../ui/Icon'
import { ConfirmButton, Segmented, Sheet, Toggle } from '../ui/primitives'

type RepeatKind = Repeat['type']

export function blankTask(group: GroupId = 'morning'): Task {
  return {
    id: uid(),
    title: '',
    description: '',
    icon: 'star',
    group,
    size: 'small',
    xp: XP_BY_SIZE.small,
    repeat: { type: 'daily' },
    paused: false,
    order: 0,
    createdAt: new Date().toISOString(),
  }
}

export function TaskEditor({ task, isNew, onClose }: { task: Task | null; isNew: boolean; onClose: () => void }) {
  const { saveTask, deleteTask } = useStore()
  const [t, setT] = useState<Task | null>(task)
  const [error, setError] = useState('')
  useEffect(() => {
    setT(task)
    setError('')
  }, [task])
  if (!t) return null

  const set = (patch: Partial<Task>) => setT({ ...t, ...patch })
  const kind = t.repeat.type
  const days = t.repeat.type === 'weekly' ? t.repeat.days : [0, 1, 2, 3, 4, 5, 6]
  const every = t.repeat.type === 'interval' ? t.repeat.every : 2

  const setKind = (k: RepeatKind) => {
    if (k === 'daily') set({ repeat: { type: 'daily' } })
    if (k === 'weekly') set({ repeat: { type: 'weekly', days: t.repeat.type === 'weekly' ? t.repeat.days : [1, 2, 3, 4, 5] } })
    if (k === 'interval') set({ repeat: { type: 'interval', every, start: dateKey() } })
  }
  const toggleDay = (d: number) => {
    const next = days.includes(d) ? days.filter((x) => x !== d) : [...days, d]
    set({ repeat: { type: 'weekly', days: next.sort() } })
  }

  const submit = () => {
    if (!t.title.trim()) return setError('Gib der Aufgabe einen Namen.')
    if (t.repeat.type === 'weekly' && t.repeat.days.length === 0) return setError('Wähle mindestens einen Wochentag.')
    saveTask({ ...t, title: t.title.trim(), description: t.description.trim() })
    onClose()
  }

  return (
    <Sheet
      open
      onClose={onClose}
      title={isNew ? 'Neue Aufgabe' : 'Aufgabe bearbeiten'}
      footer={
        <>
          {!isNew && (
            <ConfirmButton
              label={<><Icon name="trash" size={18} /> Löschen</>}
              confirmLabel="Wirklich löschen?"
              onConfirm={() => {
                deleteTask(t.id)
                onClose()
              }}
            />
          )}
          <button className="btn primary grow" onClick={submit}>
            <Icon name="check" size={18} /> Speichern
          </button>
        </>
      }
    >
      <div className="form">
        <label className="field">
          <span>Name</span>
          <input id="task-title" value={t.title} maxLength={40} placeholder="z. B. Zähne putzen" onChange={(e) => set({ title: e.target.value })} />
        </label>
        <label className="field">
          <span>Beschreibung</span>
          <input id="task-desc" value={t.description} maxLength={60} placeholder="Kurzer Hinweis" onChange={(e) => set({ description: e.target.value })} />
        </label>

        <div className="field">
          <span>Tageszeit</span>
          <Segmented
            label="Tageszeit"
            value={t.group}
            onChange={(g) => set({ group: g })}
            options={(Object.keys(GROUP_META) as GroupId[]).map((g) => ({ value: g, label: GROUP_META[g].label, icon: GROUP_META[g].icon }))}
          />
        </div>

        <div className="field">
          <span>Größe und XP</span>
          <Segmented
            label="Größe"
            value={t.size}
            onChange={(s: TaskSize) => set({ size: s, xp: XP_BY_SIZE[s] })}
            options={[
              { value: 'small', label: `Klein · ${XP_BY_SIZE.small}` },
              { value: 'medium', label: `Mittel · ${XP_BY_SIZE.medium}` },
              { value: 'large', label: `Groß · ${XP_BY_SIZE.large}` },
            ]}
          />
          <div className="stepper-row">
            <span className="muted small">Eigener XP-Wert</span>
            <Stepper id="task-xp" value={t.xp} min={1} max={100} step={5} onChange={(xp) => set({ xp })} suffix="XP" />
          </div>
        </div>

        <div className="field">
          <span>Wer macht das?</span>
          <Segmented
            label="Wer"
            value={t.scope ?? 'self'}
            onChange={(v) => set({ scope: v as 'self' | 'duty' })}
            options={[
              { value: 'self', label: 'Jeder selbst' },
              { value: 'duty', label: 'Hühnerdienst' },
            ]}
          />
        </div>
        <div className="field">
          <span>Wiederholung · {describeRepeat(t.repeat)}</span>
          <Segmented
            label="Wiederholung"
            value={kind}
            onChange={setKind}
            options={[
              { value: 'daily', label: 'Täglich' },
              { value: 'weekly', label: 'Wochentage' },
              { value: 'interval', label: 'Alle X Tage' },
            ]}
          />
          {kind === 'weekly' && (
            <div className="days">
              {WEEK_ORDER.map((d) => (
                <button key={d} type="button" className={`day ${days.includes(d) ? 'on' : ''}`} aria-pressed={days.includes(d)} onClick={() => toggleDay(d)}>
                  {WEEKDAY_SHORT[d]}
                </button>
              ))}
            </div>
          )}
          {kind === 'interval' && (
            <div className="stepper-row">
              <span className="muted small">Alle … Tage, ab heute</span>
              <Stepper id="task-every" value={every} min={2} max={30} step={1} onChange={(n) => set({ repeat: { type: 'interval', every: n, start: t.repeat.type === 'interval' ? t.repeat.start : dateKey() } })} suffix="Tage" />
            </div>
          )}
        </div>

        <div className="field">
          <span>Icon</span>
          <div className="icon-grid">
            {TASK_ICONS.map((ic) => (
              <button key={ic} type="button" className={`icon-pick ${t.icon === ic ? 'on' : ''}`} aria-label={ic} aria-pressed={t.icon === ic} onClick={() => set({ icon: ic })}>
                <Icon name={ic} size={22} />
              </button>
            ))}
          </div>
        </div>

        <div className="field row">
          <span>
            Pausiert
            <small className="muted block">Taucht nicht im Tagesplan auf, bleibt aber gespeichert.</small>
          </span>
          <Toggle id="task-paused" checked={t.paused} onChange={(v) => set({ paused: v })} label="Aufgabe pausieren" />
        </div>
        {error && <p className="error">{error}</p>}
      </div>
    </Sheet>
  )
}

export function Stepper({ id, value, min, max, step, onChange, suffix }: { id: string; value: number; min: number; max: number; step: number; onChange: (n: number) => void; suffix?: string }) {
  const clamp = (n: number) => Math.max(min, Math.min(max, n))
  return (
    <div className="stepper">
      <button type="button" aria-label="weniger" onClick={() => onChange(clamp(value - step))}>
        −
      </button>
      <input
        id={id}
        inputMode="numeric"
        value={value}
        onChange={(e) => {
          const n = parseInt(e.target.value.replace(/\D/g, ''), 10)
          if (!isNaN(n)) onChange(clamp(n))
        }}
      />
      {suffix && <span className="muted small">{suffix}</span>}
      <button type="button" aria-label="mehr" onClick={() => onChange(clamp(value + step))}>
        +
      </button>
    </div>
  )
}

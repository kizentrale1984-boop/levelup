import { useState } from 'react'
import { describeRepeat } from '../domain/schedule'
import { GROUPS } from '../domain/stats'
import type { GroupId, Task } from '../domain/types'
import { useStore } from '../state/store'
import { GROUP_META } from '../ui/groups'
import { Icon } from '../ui/Icon'
import { Sheet } from '../ui/primitives'
import { blankTask, TaskEditor } from './TaskEditor'

export function TaskManager({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, setPaused, moveTask } = useStore()
  const [editing, setEditing] = useState<{ task: Task; isNew: boolean } | null>(null)

  if (!open) return null
  return (
    <>
      <Sheet
        open={!editing}
        onClose={onClose}
        title="Aufgaben verwalten"
        footer={
          <button className="btn primary grow" onClick={() => setEditing({ task: blankTask(), isNew: true })}>
            <Icon name="plus" size={18} /> Neue Aufgabe
          </button>
        }
      >
        {GROUPS.map((g: GroupId) => {
          const list = state.tasks.filter((t) => t.group === g).sort((a, b) => a.order - b.order)
          return (
            <div key={g} className={`mgr-group g-${g}`}>
              <div className="mgr-head">
                <Icon name={GROUP_META[g].icon} size={18} />
                <span>{GROUP_META[g].label}</span>
                <span className="muted small">{list.length}</span>
                <button className="icon-btn sm" aria-label={`Aufgabe für ${GROUP_META[g].label} anlegen`} onClick={() => setEditing({ task: blankTask(g), isNew: true })}>
                  <Icon name="plus" size={18} />
                </button>
              </div>
              {list.length === 0 && <p className="muted small">Noch keine Aufgaben.</p>}
              {list.map((t, i) => (
                <div key={t.id} className={`mgr-row ${t.paused ? 'paused' : ''}`}>
                  <button className="mgr-main" onClick={() => setEditing({ task: t, isNew: false })}>
                    <span className="mgr-icon">
                      <Icon name={t.icon} size={20} />
                    </span>
                    <span className="mgr-text">
                      <span className="mgr-title">{t.title}</span>
                      <span className="muted tiny">
                        {t.paused ? 'Pausiert' : describeRepeat(t.repeat)} · {t.xp} XP
                      </span>
                    </span>
                  </button>
                  <div className="mgr-actions">
                    <button className="icon-btn sm" aria-label="nach oben" disabled={i === 0} onClick={() => moveTask(t.id, -1)}>
                      <Icon name="arrow-up" size={16} />
                    </button>
                    <button className="icon-btn sm" aria-label="nach unten" disabled={i === list.length - 1} onClick={() => moveTask(t.id, 1)}>
                      <Icon name="arrow-down" size={16} />
                    </button>
                    <button className="icon-btn sm" aria-label={t.paused ? 'fortsetzen' : 'pausieren'} onClick={() => setPaused(t.id, !t.paused)}>
                      <Icon name={t.paused ? 'play' : 'pause'} size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        })}
      </Sheet>
      {editing && <TaskEditor task={editing.task} isNew={editing.isNew} onClose={() => setEditing(null)} />}
    </>
  )
}

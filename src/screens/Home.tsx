import { useMemo, useState } from 'react'
import { addDays } from '../domain/dates'
import { dutyFor, KID_NAME, other } from '../domain/family'
import { sunsetLabel } from '../domain/sun'
import { whoOf } from '../state/store'
import { ShareBox } from '../ui/ShareBox'
import { Sheet } from '../ui/primitives'
import { parseKey } from '../domain/dates'
import { levelFromXp } from '../domain/levels'
import { isDueOn } from '../domain/schedule'
import { GROUPS } from '../domain/stats'
import type { GroupId, Task } from '../domain/types'
import { useStore } from '../state/store'
import { GROUP_META } from '../ui/groups'
import { Hero } from '../ui/Hero'
import { Icon } from '../ui/Icon'
import { AnimatedNumber } from '../ui/primitives'
import { TaskCard } from '../ui/TaskCard'
import { Trophy } from '../ui/Trophy'

function subtitle(done: number, due: number): string {
  if (due === 0) return 'Heute ist nichts geplant. Genieß den Tag.'
  if (done >= due) return 'Tagesziel geknackt. Stark!'
  if (done === 0) return `Auf geht’s! ${due} Aufgaben warten auf dich.`
  const left = due - done
  return `Du schaffst das. Noch ${left} ${left === 1 ? 'Aufgabe' : 'Aufgaben'} bis zum Tagesziel.`
}

/** Tageszeit passend zur Uhrzeit: bis 11 Uhr Morgen, bis 17 Uhr Tag, danach Abend. */
function groupForNow(): GroupId {
  const h = new Date().getHours()
  return h < 11 ? 'morning' : h < 17 ? 'day' : 'evening'
}

const RING_R = 36
const RING_C = 2 * Math.PI * RING_R

export function Home({ onManage, onPlan }: { onManage: () => void; onPlan: () => void }) {
  const { state, today, stats, kid } = useStore()
  const [report, setReport] = useState<string | null>(null)
  const rec = state.history[today]
  const t = stats.today
  const lv = levelFromXp(stats.totalXp)

  const byGroup = useMemo(() => {
    const m: Record<GroupId, Task[]> = { morning: [], day: [], evening: [] }
    for (const task of state.tasks) {
      if (rec?.due[task.id] && (isDueOn(task, today, whoOf(state)) || rec.done[task.id])) m[task.group].push(task)
    }
    for (const g of GROUPS) m[g].sort((a, b) => a.order - b.order)
    return m
  }, [state, rec, today])

  const [picked, setPicked] = useState<GroupId | null>(null)
  const preferred = groupForNow()
  const active: GroupId = picked ?? (byGroup[preferred].length ? preferred : GROUPS.find((g) => byGroup[g].length) ?? preferred)
  const list = byGroup[active]
  const fixes = Object.entries(rec?.fix ?? {}).filter(([id]) => !rec?.done[id])

  return (
    <div className="screen home">
      <Hero title={`Hey ${state.settings.name || 'Player'}!`} subtitle={subtitle(t.done, t.due)} variant={kid === 'melena' ? 'melena' : 'elias'} />

      <section className="pcard" aria-label="Tagesfortschritt">
        <div className="prow">
          <div className="pring">
            <svg viewBox="0 0 84 84" aria-hidden="true">
              <defs>
                <linearGradient id="pring-g" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" style={{ stopColor: 'var(--ring-a)' }} />
                  <stop offset="1" style={{ stopColor: 'var(--ring-b)' }} />
                </linearGradient>
              </defs>
              <circle cx="42" cy="42" r={RING_R} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="8" />
              <circle
                className="val"
                cx="42"
                cy="42"
                r={RING_R}
                fill="none"
                stroke="url(#pring-g)"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={RING_C}
                strokeDashoffset={RING_C * (1 - t.pct)}
                style={{ opacity: t.pct > 0 ? 1 : 0 }}
              />
            </svg>
            <div className="pring-c">
              <Icon name="star" size={14} fill="currentColor" stroke={0} />
              <b>
                <AnimatedNumber value={t.done} />
                <i>/</i>
                {t.due}
              </b>
            </div>
          </div>
          <div className="pmain">
            <h2>Dein Tag</h2>
            <p>
              {t.done} von {t.due} erledigt
            </p>
            <div className="pbar">
              <i style={{ transform: `scaleX(${t.pct})` }} />
            </div>
          </div>
          <div className="xpt" aria-label={`${t.xp} XP heute`}>
            <Trophy />
            <b>
              <AnimatedNumber value={t.xp} prefix="+" />
            </b>
            <span>XP HEUTE</span>
          </div>
        </div>
        <div className="pfoot">
          <div>
            <b className="c-gold">
              {stats.currentStreak} {stats.currentStreak === 1 ? 'Tag' : 'Tage'}
            </b>
            <span>Serie</span>
          </div>
          <div>
            <b className="c-violet">LV {lv.level}</b>
            <span>{lv.isMax ? 'MAX' : `${lv.into}/${lv.needed} XP`}</span>
          </div>
          <div>
            <b className="c-blue">
              {stats.week.goalDays}/{state.settings.weeklyGoalDays}
            </b>
            <span>Wochenziel</span>
          </div>
        </div>
      </section>

      {kid && <DutyCard kid={kid} onPlan={onPlan} />}

      {fixes.length > 0 && (
        <section className="fixes" aria-label="Nachbessern">
          {fixes.map(([id, f]) => (
            <div key={id} className="fixcard">
              <Icon name="refresh" size={22} />
              <div>
                <b>Nachbessern: {rec?.titles[id] ?? 'Aufgabe'}</b>
                {f.note && <p>„{f.note}“</p>}
                <span>Papa hat nachgeschaut. Erledige es nochmal richtig und hake es dann wieder ab.</span>
              </div>
            </div>
          ))}
        </section>
      )}

      <div className="sec">
        <h2>
          <Icon name="bolt" size={18} fill="currentColor" stroke={0} /> Meine Aufgaben
        </h2>
        <span className="date">{parseKey(today).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short' })}</span>
      </div>

      {t.due === 0 ? (
        <div className="empty glass">
          <Icon name="moon" size={28} />
          <p>Für heute ist nichts geplant.</p>
          <button className="btn" onClick={onManage}>
            <Icon name="plus" size={18} /> Aufgabe anlegen
          </button>
        </div>
      ) : (
        <>
          <div className="gtabs" role="tablist" aria-label="Tageszeit">
            {GROUPS.map((g) => {
              const gs = t.groups[g]
              const full = gs.due > 0 && gs.done === gs.due
              return (
                <button
                  key={g}
                  role="tab"
                  aria-selected={g === active}
                  className={`gtab ${g === active ? 'on' : ''} ${full ? 'full' : ''}`}
                  onClick={() => setPicked(g)}
                >
                  <span className="gtab-top">
                    <Icon name={GROUP_META[g].icon} size={15} />
                    {GROUP_META[g].label}
                  </span>
                  <span className="gtab-n">
                    {full && <Icon name="check" size={11} stroke={3} />}
                    {gs.done}/{gs.due}
                  </span>
                  <span className="mini">
                    <i style={{ transform: `scaleX(${gs.due ? gs.done / gs.due : 0})` }} />
                  </span>
                </button>
              )
            })}
          </div>
          <div className="tlist" role="tabpanel">
            {list.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                done={!!rec?.done[task.id]}
                ticks={rec?.ticks?.[task.id] ?? 0}
                fix={!!rec?.fix?.[task.id]}
                sunset={task.beforeDark ? sunsetLabel(today, state.family.lat, state.family.lon) : ''}
              />
            ))}
            {list.length === 0 && <p className="muted small center">In diesem Block ist heute nichts geplant.</p>}
          </div>
        </>
      )}

      <button className="btn ghost wide report-btn" onClick={() => setReport(buildReport())}>
        <Icon name="upload" size={18} /> Tagesbericht an die Familie
      </button>

      <button className="addtask" onClick={onManage}>
        <Icon name="plus" size={16} /> Aufgaben verwalten
      </button>

      <Sheet open={!!report} onClose={() => setReport(null)} title="Tagesbericht">
        {report && (
          <div className="form">
            <p className="muted small">Schick das in eure Familiengruppe, dann sehen alle deinen Stand.</p>
            <ShareBox text={report} onDone={() => setReport(null)} />
          </div>
        )}
      </Sheet>
    </div>
  )

  function buildReport(): string {
    const name = state.settings.name || 'Ich'
    const date = parseKey(today).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'numeric' })
    const duty = kid && dutyFor(state.family, today) === kid
    const all = GROUPS.flatMap((g) => byGroup[g])
    const open = all.filter((x) => !rec?.done[x.id])
    const lines = [
      `📋 LEVEL UP · ${name} · ${date}${duty ? ' · 🐔 Hühnerdienst' : ''}`,
      `${t.done}/${t.due} erledigt · +${t.xp} XP · LV ${lv.level}`,
    ]
    if (open.length) lines.push('Noch offen: ' + open.map((x) => x.title).join(', '))
    else lines.push('✅ Alles erledigt!')
    return lines.join('\n')
  }
}

function DutyCard({ kid, onPlan }: { kid: Parameters<typeof other>[0]; onPlan: () => void }) {
  const { state, today } = useStore()
  const f = state.family
  const now = dutyFor(f, today)
  const tomorrow = dutyFor(f, addDays(today, 1))
  const mine = now === kid
  return (
    <button className={`dutycard ${mine ? 'mine' : ''}`} onClick={onPlan}>
      <span className="dc-ico">
        <Icon name="egg" size={22} />
      </span>
      <span className="dc-txt">
        <b>{mine ? 'Heute hast du Hühnerdienst' : `Heute hat ${KID_NAME[now]} Hühnerdienst`}</b>
        <span>
          {f.swaps[today] ? 'Getauscht · ' : ''}Morgen: {tomorrow === kid ? 'du' : KID_NAME[tomorrow]}
          {mine ? ' · Kannst du nicht? Tippen zum Tauschen' : ''}
        </span>
      </span>
      <Icon name="chevron-right" size={18} />
    </button>
  )
}

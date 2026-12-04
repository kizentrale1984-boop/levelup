import { useRef, useState } from 'react'
import { FIXED_PROFILE } from '../data/storage'
import { play, unlock } from '../audio/sound'
import type { MotionPref } from '../domain/types'
import { exportJson } from '../data/storage'
import { useStore } from '../state/store'
import { AVATAR_ICONS, Icon } from '../ui/Icon'
import { ConfirmButton, Segmented, Sheet, Toggle } from '../ui/primitives'
import { Stepper } from './TaskEditor'

export function SettingsSheet({ open, onClose, onManage }: { open: boolean; onClose: () => void; onManage: () => void }) {
  const { state, updateSettings, resetProgress, resetAll, importData, setProfile } = useStore()
  const s = state.settings
  const fileRef = useRef<HTMLInputElement>(null)
  const fileRef2 = useRef<HTMLInputElement>(null)
  const [backup, setBackup] = useState<string | null>(null)
  const [importText, setImportText] = useState('')
  const [msg, setMsg] = useState('')

  if (!open) return null

  const onPhoto = (f: File | undefined) => {
    if (!f) return
    const img = new Image()
    const url = URL.createObjectURL(f)
    img.onload = () => {
      // auf 160px verkleinern, damit der Speicher klein bleibt
      const c = document.createElement('canvas')
      c.width = c.height = 160
      const ctx = c.getContext('2d')!
      const m = Math.min(img.width, img.height)
      ctx.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, 160, 160)
      updateSettings({ avatar: c.toDataURL('image/jpeg', 0.85) })
      URL.revokeObjectURL(url)
    }
    img.src = url
  }

  const doImport = (text: string) => {
    try {
      importData(text)
      setMsg('Daten wiederhergestellt.')
      setImportText('')
    } catch {
      setMsg('Das ist keine gültige LEVEL-UP-Sicherung.')
    }
  }

  return (
    <Sheet open onClose={onClose} title="Einstellungen">
      <div className="form">
        <h3 className="form-h">Profil</h3>
        <label className="field">
          <span>Name</span>
          <input id="set-name" value={s.name} maxLength={20} onChange={(e) => updateSettings({ name: e.target.value })} />
        </label>
        <div className="field">
          <span>Avatar</span>
          <div className="avatar-pick">
            <button type="button" className={`icon-pick photo ${s.avatar ? 'on' : ''}`} onClick={() => fileRef.current?.click()} aria-label="Foto wählen">
              {s.avatar ? <img src={s.avatar} alt="" /> : <Icon name="upload" size={20} />}
            </button>
            {AVATAR_ICONS.map((ic) => (
              <button key={ic} type="button" className={`icon-pick ${!s.avatar && s.avatarIcon === ic ? 'on' : ''}`} aria-label={ic} onClick={() => updateSettings({ avatar: null, avatarIcon: ic })}>
                <Icon name={ic} size={20} />
              </button>
            ))}
            <input ref={fileRef} id="set-photo" type="file" accept="image/*" hidden onChange={(e) => onPhoto(e.target.files?.[0])} />
          </div>
        </div>

        {!FIXED_PROFILE && (<ConfirmButton className="btn ghost" label="Profil wechseln (Elias / Melena / Papa)" confirmLabel="Sicher? Nochmal tippen" onConfirm={() => { setProfile(null); onClose() }} />)}

        <h3 className="form-h">Sound</h3>
        <div className="field row">
          <span>Soundeffekte</span>
          <Toggle id="set-sound" checked={s.soundOn} onChange={(v) => { unlock(); updateSettings({ soundOn: v }) }} label="Soundeffekte" />
        </div>
        <label className={`field ${s.soundOn ? '' : 'disabled'}`}>
          <span>
            Lautstärke <span className="muted">{Math.round(s.volume * 100)} %</span>
          </span>
          <div className="range-row">
            <Icon name="volume-x" size={18} className="muted" />
            <input id="set-volume" type="range" min={0} max={1} step={0.05} value={s.volume} disabled={!s.soundOn} style={{ ['--v' as string]: s.volume }} onChange={(e) => updateSettings({ volume: Number(e.target.value) })} />
            <Icon name="volume" size={18} className="muted" />
          </div>
        </label>
        <div className="sound-tests">
          {(
            [
              ['check', 'Aufgabe'],
              ['group', 'Gruppe'],
              ['goal', 'Tagesziel'],
              ['levelup', 'Level-up'],
            ] as const
          ).map(([n, l]) => (
            <button key={n} className="btn ghost sm" disabled={!s.soundOn} onClick={() => { unlock(); play(n) }}>
              <Icon name="play" size={14} /> {l}
            </button>
          ))}
        </div>

        <h3 className="form-h">Animationen</h3>
        <div className="field">
          <Segmented<MotionPref>
            label="Animationen"
            value={s.motion}
            onChange={(m) => updateSettings({ motion: m })}
            options={[
              { value: 'full', label: 'Volle Effekte' },
              { value: 'reduced', label: 'Reduziert' },
            ]}
          />
        </div>

        <h3 className="form-h">Ziele</h3>
        <div className="field">
          <span>Tagesziel: Anteil erledigter Aufgaben</span>
          <Segmented
            label="Tagesziel"
            value={String(s.dailyGoalPct)}
            onChange={(v) => updateSettings({ dailyGoalPct: Number(v) })}
            options={['60', '75', '90', '100'].map((v) => ({ value: v, label: `${v} %` }))}
          />
        </div>
        <div className="stepper-row">
          <span>Wochenziel: Tage mit Tagesziel</span>
          <Stepper id="set-wdays" value={s.weeklyGoalDays} min={1} max={7} step={1} onChange={(n) => updateSettings({ weeklyGoalDays: n })} />
        </div>
        <div className="stepper-row">
          <span>Wochenziel: XP</span>
          <Stepper id="set-wxp" value={s.weeklyGoalXp} min={50} max={5000} step={50} onChange={(n) => updateSettings({ weeklyGoalXp: n })} />
        </div>

        <h3 className="form-h">Aufgaben</h3>
        <button className="btn wide" onClick={onManage}>
          <Icon name="list" size={18} /> Aufgaben verwalten ({state.tasks.length})
        </button>

        <h3 className="form-h">Daten</h3>
        <p className="muted small">Alles wird nur auf diesem Gerät gespeichert. Mit einer Sicherung kannst du die Daten auf ein anderes Gerät mitnehmen.</p>
        <div className="btn-row">
          <button
            className="btn ghost"
            onClick={async () => {
              const json = exportJson(state)
              setBackup(json)
              try {
                await navigator.clipboard.writeText(json)
                setMsg('Sicherung in die Zwischenablage kopiert.')
              } catch {
                setMsg('Text unten markieren und kopieren.')
              }
            }}
          >
            <Icon name="download" size={18} /> Sicherung kopieren
          </button>
          <button className="btn ghost" onClick={() => fileRef2.current?.click()}>
            <Icon name="upload" size={18} /> Datei laden
          </button>
        </div>
        <input
          ref={fileRef2}
          id="set-import-file"
          type="file"
          accept="application/json,.json,.txt"
          hidden
          onChange={async (e) => {
            const f = e.target.files?.[0]
            if (f) doImport(await f.text())
          }}
        />
        {backup && <textarea id="set-backup" className="code" readOnly value={backup} rows={4} onFocus={(e) => e.target.select()} />}
        <label className="field">
          <span>Sicherung einfügen</span>
          <textarea id="set-import" className="code" rows={3} value={importText} placeholder="Gesicherten Text hier einfügen" onChange={(e) => setImportText(e.target.value)} />
        </label>
        {importText && (
          <button className="btn" onClick={() => doImport(importText)}>
            Wiederherstellen
          </button>
        )}
        {msg && <p className="note">{msg}</p>}

        <div className="btn-row">
          <ConfirmButton label="Fortschritt zurücksetzen" confirmLabel="Sicher? Tippen zum Löschen" onConfirm={() => { resetProgress(); setMsg('Fortschritt zurückgesetzt.') }} />
          <ConfirmButton label="Alles zurücksetzen" confirmLabel="Wirklich alles?" onConfirm={() => { resetAll(); setMsg('App auf Anfang gesetzt.') }} />
        </div>
      </div>
    </Sheet>
  )
}


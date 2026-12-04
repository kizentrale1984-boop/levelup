import { useStore } from '../state/store'
import { Icon } from '../ui/Icon'

/** Erster Start: Wer benutzt dieses Handy? */
export function Welcome() {
  const { setProfile } = useStore()
  return (
    <div className="welcome">
      <div className="welcome-in">
        <h1>LEVEL UP</h1>
        <p>Wem gehört dieses Handy?</p>
        <button className="who-btn k-elias" onClick={() => setProfile('elias')}>
          <Icon name="bolt" size={26} fill="currentColor" stroke={0} />
          <span>
            <b>Elias</b>
            <small>Neon-Arena</small>
          </span>
        </button>
        <button className="who-btn k-melena" onClick={() => setProfile('melena')}>
          <Icon name="sparkles" size={26} />
          <span>
            <b>Melena</b>
            <small>Polarlicht-Welt</small>
          </span>
        </button>
        <button className="who-btn k-papa" onClick={() => setProfile('papa')}>
          <Icon name="shield" size={26} />
          <span>
            <b>Papa</b>
            <small>Kontrolle & Dienstplan</small>
          </span>
        </button>
        <p className="muted small">Das lässt sich später in den Einstellungen ändern.</p>
      </div>
    </div>
  )
}

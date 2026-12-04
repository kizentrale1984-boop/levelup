// Soundsystem auf Basis der Web Audio API.
// Alle Effekte werden zur Laufzeit synthetisiert: keine Dateien, keine externen Dienste.
//
// Klangdesign:
// - FM-Glocken (Träger + Modulator mit abklingendem Index) für einen klaren, „gläsernen“ Anschlag
// - weicher Tiefton-Impuls als fühlbarer Klick beim Abhaken
// - Glitzer aus kurzen hohen Pings, Stereo-Verteilung über Panner
// - gemeinsamer Hall (synthetische Impulsantwort) für Raum und Wertigkeit
// - Kompressor am Ausgang, damit nichts übersteuert
//
// Browser erlauben Audio erst nach einer Nutzerinteraktion, daher wird der
// AudioContext beim ersten Tippen angelegt bzw. fortgesetzt (unlock()).

export type SoundName = 'check' | 'uncheck' | 'group' | 'goal' | 'levelup' | 'achievement' | 'tap'

let ctx: AudioContext | null = null
let master: GainNode | null = null
let dry: GainNode | null = null
let wet: GainNode | null = null
let enabled = true
let volume = 0.7

function makeImpulse(c: AudioContext, seconds: number, decay: number): AudioBuffer {
  const len = Math.floor(c.sampleRate * seconds)
  const buf = c.createBuffer(2, len, c.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch)
    let lp = 0
    for (let i = 0; i < len; i++) {
      // gefiltertes Rauschen klingt wärmer als weißes
      lp = lp * 0.55 + (Math.random() * 2 - 1) * 0.45
      d[i] = lp * Math.pow(1 - i / len, decay)
    }
  }
  return buf
}

function ensure(): AudioContext | null {
  if (ctx) return ctx
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  const c = new AC({ latencyHint: 'interactive' })
  const comp = c.createDynamicsCompressor()
  comp.threshold.value = -16
  comp.knee.value = 12
  comp.ratio.value = 3.5
  comp.attack.value = 0.003
  comp.release.value = 0.2
  master = c.createGain()
  master.gain.value = volume
  master.connect(comp).connect(c.destination)

  dry = c.createGain()
  dry.gain.value = 0.9
  dry.connect(master)

  const rev = c.createConvolver()
  rev.buffer = makeImpulse(c, 1.8, 3.2)
  const revTone = c.createBiquadFilter()
  revTone.type = 'lowpass'
  revTone.frequency.value = 6500
  wet = c.createGain()
  wet.gain.value = 0.28
  wet.connect(rev).connect(revTone).connect(master)
  ctx = c
  return c
}

/** Beim ersten Nutzer-Tippen aufrufen. */
export function unlock() {
  const c = ensure()
  if (c && c.state === 'suspended') void c.resume()
}

export function configure(opts: { on: boolean; volume: number }) {
  enabled = opts.on
  volume = opts.volume
  if (master && ctx) master.gain.setTargetAtTime(volume, ctx.currentTime, 0.02)
}

// ---------- Bausteine ----------

interface Out {
  c: AudioContext
  send: (node: AudioNode, pan?: number, reverb?: number) => void
}

function bus(c: AudioContext): Out {
  return {
    c,
    send(node, pan = 0, reverb = 1) {
      const p = c.createStereoPanner()
      p.pan.value = pan
      node.connect(p)
      p.connect(dry!)
      if (reverb > 0) {
        const s = c.createGain()
        s.gain.value = reverb
        p.connect(s).connect(wet!)
      }
    },
  }
}

function env(g: GainNode, t: number, peak: number, attack: number, decay: number) {
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(peak, t + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay)
}

/** FM-Glocke: heller Anschlag, der zu einem reinen Ton ausklingt. */
function bell(o: Out, f: number, t: number, opts: { gain?: number; decay?: number; ratio?: number; index?: number; pan?: number; rev?: number } = {}) {
  const { gain = 0.2, decay = 0.9, ratio = 3.01, index = 2.2, pan = 0, rev = 1 } = opts
  const { c } = o
  const car = c.createOscillator()
  const mod = c.createOscillator()
  const modGain = c.createGain()
  const amp = c.createGain()
  car.frequency.value = f
  mod.frequency.value = f * ratio
  modGain.gain.setValueAtTime(f * index, t)
  modGain.gain.exponentialRampToValueAtTime(f * 0.02, t + decay * 0.35)
  mod.connect(modGain).connect(car.frequency)
  car.connect(amp)
  env(amp, t, gain, 0.004, decay)
  // leiser Oberton für Glanz
  const hi = c.createOscillator()
  const hiAmp = c.createGain()
  hi.frequency.value = f * 2.0
  hi.connect(hiAmp).connect(amp)
  env(hiAmp, t, 0.25, 0.003, decay * 0.4)
  o.send(amp, pan, rev)
  for (const n of [car, mod, hi]) {
    n.start(t)
    n.stop(t + decay + 0.1)
  }
}

/** Weicher Tiefton-Impuls: macht den Klick fühlbar, ohne zu dröhnen. */
function thump(o: Out, t: number, gain = 0.35) {
  const { c } = o
  const osc = c.createOscillator()
  const amp = c.createGain()
  osc.frequency.setValueAtTime(190, t)
  osc.frequency.exponentialRampToValueAtTime(70, t + 0.09)
  env(amp, t, gain, 0.002, 0.11)
  osc.connect(amp)
  o.send(amp, 0, 0)
  osc.start(t)
  osc.stop(t + 0.2)
}

/** Kurzes, gefiltertes Rauschen als Luft-Anteil des Anschlags. */
function air(o: Out, t: number, dur: number, gain: number, from: number, to: number, pan = 0) {
  const { c } = o
  const len = Math.floor(c.sampleRate * dur)
  const buf = c.createBuffer(1, len, c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1
  const src = c.createBufferSource()
  src.buffer = buf
  const f = c.createBiquadFilter()
  f.type = 'bandpass'
  f.Q.value = 1.4
  f.frequency.setValueAtTime(from, t)
  f.frequency.exponentialRampToValueAtTime(to, t + dur)
  const amp = c.createGain()
  amp.gain.setValueAtTime(0.0001, t)
  amp.gain.exponentialRampToValueAtTime(gain, t + dur * 0.6)
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  src.connect(f).connect(amp)
  o.send(amp, pan, 0.6)
  src.start(t)
}

/** Glitzer: viele winzige, hohe Pings, im Stereobild verteilt. */
function sparkle(o: Out, t: number, count: number, spread: number, gain = 0.05) {
  for (let i = 0; i < count; i++) {
    const f = 2600 + Math.random() * 3600
    const dt = (i / count) * spread + Math.random() * 0.02
    bell(o, f, t + dt, { gain: gain * (1 - (i / count) * 0.5), decay: 0.22, ratio: 2, index: 0.6, pan: Math.random() * 1.6 - 0.8, rev: 1.4 })
  }
}

/** Warmer Flächenklang aus verstimmten Sägezähnen hinter einem Tiefpass. */
function pad(o: Out, freqs: number[], t: number, dur: number, gain = 0.05, open = 2400) {
  const { c } = o
  const f = c.createBiquadFilter()
  f.type = 'lowpass'
  f.Q.value = 0.7
  f.frequency.setValueAtTime(400, t)
  f.frequency.exponentialRampToValueAtTime(open, t + dur * 0.35)
  f.frequency.exponentialRampToValueAtTime(600, t + dur)
  const amp = c.createGain()
  amp.gain.setValueAtTime(0.0001, t)
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.08)
  amp.gain.setValueAtTime(gain, t + dur * 0.5)
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  f.connect(amp)
  o.send(amp, 0, 1)
  for (const fr of freqs) {
    for (const det of [-7, 6]) {
      const osc = c.createOscillator()
      osc.type = 'sawtooth'
      osc.frequency.value = fr
      osc.detune.value = det
      osc.connect(f)
      osc.start(t)
      osc.stop(t + dur + 0.05)
    }
  }
}

const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12)
// E-Dur-Pentatonik ab B5: steigt beim schnellen Abhaken Stufe um Stufe
const COMBO = [83, 85, 88, 90, 92, 95]

let lastCheck = 0
let combo = 0

export function play(name: SoundName) {
  if (!enabled || volume <= 0) return
  const c = ensure()
  if (!c || !master) return
  if (c.state === 'suspended') void c.resume()
  const t = c.currentTime + 0.015
  const o = bus(c)

  switch (name) {
    case 'check': {
      const now = performance.now()
      combo = now - lastCheck < 2500 ? Math.min(combo + 1, COMBO.length - 1) : 0
      lastCheck = now
      const n = COMBO[combo]
      thump(o, t, 0.28)
      air(o, t, 0.06, 0.05, 7000, 3000)
      bell(o, hz(n), t, { gain: 0.2, decay: 0.7, pan: -0.15 })
      bell(o, hz(n + 7), t + 0.065, { gain: 0.17, decay: 0.9, pan: 0.15 })
      sparkle(o, t + 0.1, 5, 0.22, 0.035)
      break
    }
    case 'uncheck':
      bell(o, hz(76), t, { gain: 0.09, decay: 0.25, index: 0.8, rev: 0.3 })
      bell(o, hz(71), t + 0.07, { gain: 0.08, decay: 0.3, index: 0.6, rev: 0.3 })
      break
    case 'tap':
      bell(o, hz(88), t, { gain: 0.04, decay: 0.08, index: 0.5, rev: 0 })
      break
    case 'group': {
      thump(o, t, 0.25)
      ;[84, 88, 91, 96].forEach((m, i) => bell(o, hz(m), t + i * 0.085, { gain: 0.16, decay: 1.0, pan: -0.45 + i * 0.3 }))
      pad(o, [hz(60), hz(64), hz(67)], t + 0.15, 1.3, 0.035)
      sparkle(o, t + 0.32, 10, 0.5, 0.04)
      break
    }
    case 'goal': {
      thump(o, t, 0.35)
      pad(o, [hz(48), hz(60), hz(64), hz(67), hz(74)], t, 2.2, 0.05, 3200)
      ;[79, 84, 88, 91, 96].forEach((m, i) => bell(o, hz(m), t + 0.05 + i * 0.09, { gain: 0.15, decay: 1.3, pan: -0.5 + i * 0.25 }))
      bell(o, hz(100), t + 0.6, { gain: 0.1, decay: 1.6, index: 1.2 })
      sparkle(o, t + 0.45, 18, 1.0, 0.04)
      break
    }
    case 'levelup': {
      air(o, t, 0.45, 0.12, 400, 6000)
      thump(o, t + 0.42, 0.4)
      pad(o, [hz(55), hz(62), hz(67), hz(71), hz(74)], t + 0.42, 1.8, 0.06, 4200)
      ;[86, 91, 95, 98].forEach((m, i) => bell(o, hz(m), t + 0.44 + i * 0.06, { gain: 0.14, decay: 1.4, pan: -0.4 + i * 0.27 }))
      sparkle(o, t + 0.5, 16, 0.9, 0.045)
      break
    }
    case 'achievement': {
      bell(o, hz(91), t, { gain: 0.16, decay: 1.0, pan: -0.2 })
      bell(o, hz(98), t + 0.12, { gain: 0.15, decay: 1.3, pan: 0.2 })
      sparkle(o, t + 0.2, 8, 0.4, 0.035)
      break
    }
  }
}

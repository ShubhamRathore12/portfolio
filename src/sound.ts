// Tiny synthesized sound layer (no audio files): a low ambient drone + UI blips.
// Browsers only allow audio after a user gesture, so it starts off.

let ctx: AudioContext | null = null
let master: GainNode | null = null
let on = false
const listeners = new Set<(v: boolean) => void>()

function build() {
  ctx = new AudioContext()
  master = ctx.createGain()
  master.gain.value = 0
  master.connect(ctx.destination)

  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 420
  const droneGain = ctx.createGain()
  droneGain.gain.value = 0.05
  filter.connect(droneGain).connect(master)
  for (const [f, type] of [[55, 'sine'], [82.4, 'sine'], [110.3, 'triangle']] as const) {
    const o = ctx.createOscillator()
    o.type = type
    o.frequency.value = f
    o.connect(filter)
    o.start()
  }
  const lfo = ctx.createOscillator()
  const lfoGain = ctx.createGain()
  lfo.frequency.value = 0.08
  lfoGain.gain.value = 180
  lfo.connect(lfoGain).connect(filter.frequency)
  lfo.start()
}

export function soundOn() {
  return on
}

export function onSoundChange(fn: (v: boolean) => void) {
  listeners.add(fn)
  return () => void listeners.delete(fn)
}

export function setSound(v: boolean) {
  if (v && !ctx) build()
  if (!ctx || !master) return
  if (v) ctx.resume()
  on = v
  const t = ctx.currentTime
  master.gain.cancelScheduledValues(t)
  master.gain.setTargetAtTime(v ? 1 : 0, t, 0.4)
  listeners.forEach((fn) => fn(v))
}

export function blip(freq = 1600, dur = 0.045) {
  if (!on || !ctx || !master) return
  const t = ctx.currentTime
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = 'square'
  o.frequency.setValueAtTime(freq, t)
  o.frequency.exponentialRampToValueAtTime(freq * 0.5, t + dur)
  g.gain.setValueAtTime(0.025, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(master)
  o.start(t)
  o.stop(t + dur + 0.02)
}

/**
 * Small sounds for getting something right: plucks on the five notes 宫商角徵羽, so any run of right
 * answers is a tune. Made on the spot (Web Audio), quiet, and off in Settings → Audio.
 */
let ctx: AudioContext | undefined
let on = true
export const setSounds = (x: boolean) => { on = x }

/** iOS only lets sound start from a tap, and stops it again when you leave the app. */
export function wakeSounds() {
  if (!on) return
  try {
    ctx ??= new AudioContext()
    if (ctx.state !== 'running') ctx.resume().catch(() => {})
  } catch { /* no Web Audio here */ }
}

const ready = () => (on && ctx?.state === 'running' ? ctx : undefined)

/** Note `i` of the scale, `at` seconds from now. */
export function note(i: number, { gain = 0.1, length = 0.5, at = 0 } = {}) {
  const c = ready()
  if (!c) return
  const step = [0, 2, 4, 7, 9][((i % 5) + 5) % 5] + 12 * Math.floor(i / 5)
  const f = 523.25 * 2 ** (step / 12)
  const t = c.currentTime + at
  for (const [ratio, g, d] of [[1, gain, length], [2, gain * 0.35, length * 0.5], [3.01, gain * 0.12, length * 0.25]]) {
    const o = c.createOscillator()
    const v = c.createGain()
    o.frequency.value = f * ratio
    v.gain.setValueAtTime(0, t)
    v.gain.linearRampToValueAtTime(g, t + 0.006)
    v.gain.exponentialRampToValueAtTime(0.0001, t + d)
    o.connect(v).connect(c.destination)
    o.start(t)
    o.stop(t + d + 0.02)
  }
}

/** The egg being knocked on. */
export function thud(gain = 0.3) {
  const c = ready()
  if (!c) return
  const t = c.currentTime
  const o = c.createOscillator()
  const v = c.createGain()
  o.frequency.setValueAtTime(190, t)
  o.frequency.exponentialRampToValueAtTime(55, t + 0.12)
  v.gain.setValueAtTime(gain, t)
  v.gain.exponentialRampToValueAtTime(0.0001, t + 0.18)
  o.connect(v).connect(c.destination)
  o.start(t)
  o.stop(t + 0.2)
}

export const fanfare = () => [0, 2, 4, 5, 7, 9].forEach((n, i) => note(n, { at: i * 0.085, length: 0.9 }))

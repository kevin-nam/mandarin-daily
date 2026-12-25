// Plays pre-generated MP3s from /audio when available (see scripts/generate_audio.py),
// otherwise falls back to the device's built-in Mandarin voice.

let manifest: Set<string> | null = null
// One shared <audio> element: iOS unlocks it on the first tap, so later
// programmatic plays (auto-play, drill answers) are allowed.
let el: HTMLAudioElement | null = null
const audioEl = () => (el ??= new Audio())
let pending: (() => void) | null = null
let speed = 1
/** Playback speed for "normal" audio (1 = as recorded); slow is 70% of this. */
export const setSpeed = (x: number) => { speed = x }
let ep = 0
let heard = 0
/** When audio last started or finished: playing counts as being here. */
export const lastSound = () => heard
/** A clip being played: which one, and its own time in seconds right now. */
export interface Sound { key: string; time: () => number }
let onSound: (sound: Sound | undefined) => void = () => {}
/** The scene follows what's heard (world/scene.ts): called when a clip starts, and with undefined when it ends. */
export const listenToSound = (fn: typeof onSound) => { onSound = fn }

/** The element's clock moves in steps on some phones: run between its readings on our own. */
function clockOf(a: HTMLAudioElement, rate: number) {
  let base = a.currentTime
  let at = performance.now()
  return () => {
    const t = base + ((performance.now() - at) / 1000) * rate
    if (Math.abs(a.currentTime - t) < 0.15) return t
    base = a.currentTime
    at = performance.now()
    return base
  }
}

/** Changes every time playback is stopped — loops use it to bail out. */
export const epoch = () => ep

export async function initAudio() {
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}audio/manifest.json`)
    if (res.ok) manifest = new Set(await res.json())
  } catch {
    manifest = null
  }
}

export function hasRecordedAudio() {
  return !!manifest && manifest.size > 0
}

function zhVoice() {
  const voices = speechSynthesis.getVoices()
  return voices.find((v) => v.lang === 'zh-CN') ?? voices.find((v) => v.lang.startsWith('zh'))
}

export function stop() {
  ep++
  el?.pause()
  onSound(undefined)
  pending?.()
  pending = null
  if ('speechSynthesis' in window) speechSynthesis.cancel()
}

/** key: audio file name (without .mp3); text: Chinese text for the TTS fallback. */
export function play(key: string, text: string, opts: PlayOptions = {}): Promise<void> {
  stop()
  heard = Date.now()
  const mine = ep
  return playing(key, text, opts).finally(() => {
    heard = Date.now()
    if (ep === mine) onSound(undefined)
  })
}

/** `rate` plays at that speed whatever the setting (the demo). */
interface PlayOptions { slow?: boolean; rate?: number }

function playing(key: string, text: string, opts: PlayOptions): Promise<void> {
  const rate = opts.rate ?? speed * (opts.slow ? 0.7 : 1)
  if (manifest?.has(key)) {
    return new Promise((resolve) => {
      pending = resolve
      const a = audioEl()
      a.src = `${import.meta.env.BASE_URL}audio/${key}.mp3`
      a.playbackRate = rate
      a.onplaying = () => onSound({ key, time: clockOf(a, rate) })
      a.onended = () => resolve()
      a.onerror = () => resolve()
      a.play().catch(() => resolve())
    })
  }
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) return resolve()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'zh-CN'
    const v = zhVoice()
    if (v) u.voice = v
    u.rate = 0.9 * rate
    const began = performance.now()
    u.onstart = () => onSound({ key, time: () => (performance.now() - began) / 1000 })
    u.onend = () => resolve()
    u.onerror = () => resolve()
    speechSynthesis.speak(u)
  })
}

export const wordKey = (id: string) => id
export const sentenceKey = (id: string) => `${id}s`
export const lineKey = (dialogueId: string, i: number) => `${dialogueId}-${i}`

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

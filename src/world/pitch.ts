import { WORD_BY_ID } from '../data'
import { tonesOf } from '../syllables'
import { clamp, lerp } from './math'

/**
 * The melody of a clip, as the hill Xiǎojī runs along: the pitch measured from the recording itself
 * (scripts/build-pitch.py), one stretch per syllable in its tone's colour.
 */
export interface Melody {
  /** Heights across the screen, in px above the path (negative is up). */
  ridge: Float32Array
  /** Each syllable's stretch, 0-1 across the screen; tone -1 for a sentence, which takes one colour. */
  marks: { a: number; b: number; tone: number }[]
  /** Where on the path the clip is, at its own time in seconds. */
  x: (seconds: number) => number
}

/** Points along the ridge. */
export const POINTS = 97
export const ridgeOf = (f: (x: number) => number) => Float32Array.from({ length: POINTS }, (_, i) => f(i / (POINTS - 1)))

type Curve = [seconds: number, semitones: number][]
let clips: Record<string, number[][]> = {}
let loading: Promise<void> | undefined
/** Loads the measured pitch once; until it's there (or without it) the textbook tone shapes stand in. */
export const loadPitch = () => (loading ??= fetch(`${import.meta.env.BASE_URL}pitch.json`)
  .then(async (r) => { if (r.ok) clips = await r.json() })
  .catch(() => { loading = undefined }))

/** A tone's textbook shape. The third before another syllable stays low (Pinyin.tsx's half third). */
const SHAPES: Record<number, Curve> = {
  0: [[0, 0], [0.6, -1]], 1: [[0, 4], [1, 4]], 2: [[0, -0.5], [0.3, 0], [1, 4.5]],
  3: [[0, -0.5], [0.45, -4.5], [0.62, -4.5], [1, 0]], 4: [[0, 5], [0.2, 4.6], [1, -4.5]],
}
const LOW_THIRD: Curve = [[0, -1], [0.5, -4], [1, -4.4]]

const textbook = (tones: number[]) => tones.map((t, i) => {
  const at = 0.18 + i * 0.38
  return (t === 3 && i < tones.length - 1 ? LOW_THIRD : SHAPES[t]).map(([u, st]): Curve[number] => [at + u * 0.3, st])
})

/** The pinyin a clip says: `w001` a word, `p001` a phrase, `w001s` its sentence, `v1-w001` another voice. */
function pinyinOf(key: string) {
  const id = key.replace(/^v\d-/, '')
  return WORD_BY_ID.get(id)?.pinyin ?? WORD_BY_ID.get(id.replace(/s$/, ''))?.sentence.py ?? ''
}

export function melodyOf(key: string, height: number): Melody | undefined {
  const tones = tonesOf(pinyinOf(key))
  if (!tones.length) return undefined
  const measured = clips[key]?.map(([a, b, ...v]): Curve => v.map((q, i) => [lerp(a, b, i / (v.length - 1)) / 100, q / 4]))
  const curves = measured ?? textbook(tones)
  const t0 = curves[0][0][0]
  const t1 = curves[curves.length - 1][curves[curves.length - 1].length - 1][0]
  // A short word keeps to the middle of the path; a sentence takes nearly all of it.
  const pad = Math.max((t1 - t0) * 0.14, 0.2)
  const x = (t: number) => (t - t0 + pad) / (t1 - t0 + 2 * pad)
  const all = curves.flat().map((q) => q[1])
  const lo = Math.min(...all)
  const hi = Math.max(...all)
  // Small movements are drawn larger, so a dip reads as a dip.
  const mid = (lo + hi) / 2
  const stretch = clamp(7 / (hi - lo || 1), 1, 2.6)
  const y = (st: number) => -clamp((mid + (st - mid) * stretch + 3.5) / 13.5) * height

  const first = y(curves[0][0][1])
  const points: [number, number][] = [[0, first * 0.55], [x(t0) * 0.6, first * 0.9]]
  for (const c of curves) for (const [t, st] of c) points.push([x(t), y(st)])
  const last = points[points.length - 1][1]
  points.push([lerp(x(t1), 1, 0.4), last * 0.85], [1, last * 0.55])
  let ridge = ridgeOf((at) => {
    let i = 0
    while (i < points.length - 2 && at > points[i + 1][0]) i++
    const [xa, ya] = points[i]
    const [xb, yb] = points[i + 1]
    const u = clamp((at - xa) / (xb - xa || 1))
    return lerp(ya, yb, u * u * (3 - 2 * u))
  })
  for (let k = 0; k < 3; k++) ridge = ridge.map((v, i) => (ridge[Math.max(0, i - 1)] + 2 * v + ridge[Math.min(POINTS - 1, i + 1)]) / 4)
  const perSyllable = curves.length === tones.length
  return { ridge, x, marks: curves.map((c, i) => ({ a: x(c[0][0]), b: x(c[c.length - 1][0]), tone: perSyllable ? tones[i] : -1 })) }
}

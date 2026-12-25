import { clamp, lerp } from './math'

export type Rgb = [number, number, number]
interface Palette {
  top: Rgb; mid: Rgb; horizon: Rgb
  /** Karst peaks, far and near. */
  far: Rgb; near: Rgb
  /** The mountain of words, its side away from the sun, and the front hill. */
  body: Rgb; shade: Rgb; hill: Rgb; line: Rgb
  sun: Rgb; cloud: Rgb
}

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as Rgb
const palette = (top: string, mid: string, horizon: string, far: string, near: string, body: string, shade: string, hill: string, line: string, sun: string, cloud: string): Palette => ({
  top: hex(top), mid: hex(mid), horizon: hex(horizon), far: hex(far), near: hex(near), body: hex(body),
  shade: hex(shade), hill: hex(hill), line: hex(line), sun: hex(sun), cloud: hex(cloud),
})

/** The day, from night (0) through a red dawn to full morning (1). */
const DAY: [number, Palette][] = [
  [0, palette('#0c2036', '#17405a', '#3d7382', '#28566a', '#1b4256', '#163a4b', '#0f2c3b', '#0a1f2b', '#1d4354', '#ff9a5c', '#2f5f72')],
  [0.12, palette('#12304a', '#7a4a5c', '#d9785e', '#8a5560', '#4d3f52', '#17414f', '#0f313e', '#0b2530', '#1f4b59', '#ff8a5c', '#8f5a66')],
  [0.35, palette('#b8303f', '#f9744f', '#ffcd74', '#ee7f5a', '#b04a4c', '#17555f', '#0f414b', '#0c323b', '#1f5864', '#ffe06b', '#ffa27d')],
  [0.62, palette('#d9532f', '#ff9d4f', '#ffe59a', '#fbb06a', '#d17a45', '#17695f', '#0f5149', '#0c423c', '#1c6a5c', '#fff0a0', '#ffcf98')],
  [1, palette('#1fa2dc', '#9ce0f2', '#fbf4cf', '#a6dcbd', '#69c096', '#198660', '#116c4c', '#0d5a3d', '#1f8058', '#ffd83d', '#ffffff')],
]

/** Moments of the day the screens use. */
export const NIGHT = 0
export const DAWN = 0.35
export const MORNING = 1
/** A session goes from just before dawn to a sky that is still dark enough to read white text on. */
export const session = (progress: number) => lerp(0.3, 0.5, clamp(progress))

export const mix = (a: Rgb, b: Rgb, t: number) => a.map((v, i) => Math.round(lerp(v, b[i], t))) as Rgb
export const css = (c: Rgb, alpha = 1) => `rgba(${c[0]},${c[1]},${c[2]},${alpha})`

export function skyAt(p: number): Palette {
  let i = 0
  while (i < DAY.length - 2 && p > DAY[i + 1][0]) i++
  const [pa, a] = DAY[i]
  const [pb, b] = DAY[i + 1]
  const t = clamp((p - pa) / (pb - pa))
  return Object.fromEntries((Object.keys(a) as (keyof Palette)[]).map((k) => [k, mix(a[k], b[k], t)])) as unknown as Palette
}

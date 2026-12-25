import { WORDS } from '../data'
import { cardKey, level, type AppState } from '../store'

export interface Stone {
  id: string; hanzi: string
  /** Learned: its place is lit. The rest of HSK 1 waits as a faint outline above. */
  learned: boolean
  /** How well it's known, 0-4 (the average of hearing, saying and reading): stronger words are brighter. */
  strength: number
  x: number; y: number; w: number
}
interface Row { y: number; l: number; r: number }

const CHAR = 34
const PAD = 15
const ROW = 46
/** The mountain's middle; everything on it is in its own units, up is negative. */
export const MIDDLE = 640

const strength = (s: AppState, id: string) =>
  Math.round((['listen', 'speak', 'read'] as const).reduce((a, k) => a + level(s.cards[cardKey(id, k)]), 0) / 3)

/**
 * A mountain made of the HSK 1 words, in the order you learn them, along a path that zigzags up from
 * the left foot. The flag on top is the last word. Its shape is the same whatever you know.
 */
export class Mountain {
  readonly stones: Stone[]
  readonly rows: Row[] = []
  readonly height: number
  readonly learned: number
  readonly top: { x: number; y: number }

  constructor(state: AppState) {
    const byId = new Map(WORDS.map((w) => [w.id, w]))
    const known = new Set(state.introduced)
    const mine = state.introduced.flatMap((id) => byId.get(id) ?? [])
    this.learned = mine.length
    const stones = [...mine, ...WORDS.filter((w) => !known.has(w.id))].map((w, i): Stone => ({
      id: w.id, hanzi: w.hanzi, learned: i < mine.length, strength: i < mine.length ? strength(state, w.id) : 0,
      x: 0, y: 0, w: [...w.hanzi].length * CHAR + PAD,
    }))
    this.stones = stones

    // A karst peak: steep sides, round top. The fewest rows that hold every word.
    const width = (r: number, n: number) => 1130 * (1 - 0.84 * (r / (n - 1)) ** 2.1)
    const total = stones.reduce((a, w) => a + w.w, 0)
    let n = 12
    for (; n < 70; n++) {
      let room = 0
      for (let r = 0; r < n; r++) room += width(r, n) - 30
      if (room >= total) break
    }
    let i = 0
    for (let r = 0; i < stones.length; r++) {
      const w = r < n ? width(r, n) : 110
      const row: Stone[] = []
      let sum = 0
      while (i < stones.length && (sum + stones[i].w <= w || row.length === 0)) { sum += stones[i].w; row.push(stones[i++]) }
      const cx = MIDDLE + 26 * Math.sin(r * 0.24)
      const gap = Math.min(16, Math.max(0, (w - sum) / Math.max(1, row.length - 1)))
      let x = cx - (sum + gap * (row.length - 1)) / 2
      for (const s of r % 2 ? [...row].reverse() : row) {
        s.x = x + (s.w - PAD) / 2
        s.y = -r * ROW - 24
        x += s.w + gap
      }
      this.rows.push({ y: -r * ROW, l: cx - w / 2 - 34 - 9 * Math.sin(r * 1.3), r: cx + w / 2 + 34 + 9 * Math.sin(r * 1.1 + 2) })
    }
    this.height = this.rows.length * ROW
    const last = this.rows[this.rows.length - 1]
    this.top = { x: (last.l + last.r) / 2, y: -this.height - 34 }
  }

  /** Traces its outline; the foot runs far below, so no sky shows under it when zoomed in. */
  outline(c: CanvasRenderingContext2D) {
    const R = this.rows
    const z = R[R.length - 1]
    const y = R[R.length - 2]
    const { top } = this
    c.beginPath()
    c.moveTo(R[0].l - 700, 1700)
    c.lineTo(R[0].l - 60, 60)
    c.lineTo(R[0].l, R[0].y - 23)
    for (let i = 1; i < R.length; i++) c.quadraticCurveTo(R[i - 1].l, R[i - 1].y - 23, (R[i - 1].l + R[i].l) / 2, (R[i - 1].y + R[i].y) / 2 - 23)
    c.bezierCurveTo(z.l, z.y - 40, z.l + 20, top.y, top.x, top.y)
    c.bezierCurveTo(z.r - 20, top.y, z.r, z.y - 40, (z.r + y.r) / 2, (z.y + y.y) / 2 - 23)
    for (let i = R.length - 2; i > 0; i--) c.quadraticCurveTo(R[i].r, R[i].y - 23, (R[i - 1].r + R[i].r) / 2, (R[i - 1].y + R[i].y) / 2 - 23)
    c.lineTo(R[0].r, R[0].y - 23)
    c.lineTo(R[0].r + 60, 60)
    c.lineTo(R[0].r + 700, 1700)
    c.closePath()
  }
}

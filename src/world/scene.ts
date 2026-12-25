import type { Sound } from '../audio'
import { note, fanfare } from '../sfx'
import type { Mood } from './Chick'
import { calm, clamp, easeBack, easeInOut, easeOut, lerp, linear, wait, type Ease } from './math'
import { MIDDLE, type Mountain, type Stone } from './mountain'
import { POINTS, melodyOf, ridgeOf, type Melody } from './pitch'
import { DAWN, MORNING, NIGHT, css, mix, session, skyAt } from './sky'

/** Tone colours on the dark hill (index.css has the ones for text); -1 is a whole sentence. */
export const TONE_LINE: Record<number, string> = { [-1]: '#ffd83d', 0: '#d9d4c7', 1: '#ff7a6e', 2: '#ffb02e', 3: '#5fd07f', 4: '#6fabff' }

const HOME_HILL = ridgeOf((x) => -34 * Math.sin(x * 2.3 + 0.25) - 7 * Math.sin(x * 7))
const REST = ridgeOf((x) => -12 * Math.sin(x * 3.1) - 4 * Math.sin(x * 9))
/** The chick's height; a path leaves room for him on top of its highest note. */
export const BIRD = 58
/** Where the chick waits on the path (0-1 across). */
const PERCH = 0.15
/** How bright a word is on the mountain, by strength. */
const GLOW = [0.4, 0.48, 0.62, 0.84, 1]
const CLUCKS = ['咯咯！', '你好！', '加油！']

/** Things that move from one value to another. Starting one again replaces the move it was making. */
type Channel = 'sky' | 'ground' | 'low' | 'mountain' | 'camX' | 'camY' | 'zoom' | 'rays' | 'birdSize' | 'ridge' | 'sweep'
interface Move { t0: number; ms: number; ease: Ease; step: (t: number) => void }

type Perch =
  | { on: 'path'; x: number }
  /** On the mountain, in its units. */
  | { on: 'mountain'; x: number; y: number }
  /** Anywhere on screen, 0-1 across and px down. */
  | { on: 'screen'; x: number; y: number }

interface Running { melody: Melody; sound: Sound; from: number; t0: number }

/**
 * The world behind every screen: a sky whose hour is how far you are, the mountain of your words, and
 * a front hill that takes the melody of what you hear, with Xiǎojī running along it. One canvas the size
 * of the screen, at the top of the page; it scrolls away with it. React components say what to show
 * (`home`, `path`, `finish`); this draws it, and only when something moves.
 */
export class Scene {
  mountain: Mountain
  W = 0
  H = 0
  /** Words lit on the mountain (all of the learned ones, but for the few being added at the end of a session). */
  lit = 0
  /** Show the words still to learn as faint outlines. */
  ghosts = true
  picked: Stone | undefined
  /** Extra work each frame (the climb in the demo). */
  onFrame: ((now: number) => void) | undefined

  sky = DAWN
  ground = 0
  /** 1 on a card: the sun keeps low, under the words, and the upper sky darkens so they read well. */
  low = 0
  peak = 0
  camX = MIDDLE
  camY = 0
  zoom = 0.3
  rays = 0
  bird: Perch = { on: 'path', x: PERCH }
  birdSize = 1

  private canvas: HTMLCanvasElement | undefined
  private c: CanvasRenderingContext2D | undefined
  private dpr = 1
  private chick: HTMLElement | undefined
  private mood_: Mood = 'idle'
  private moves = new Map<Channel, Move>()
  private ridge = Float32Array.from(HOME_HILL)
  private trail: { marks: Melody['marks']; head: number } | undefined
  private running: Running | undefined
  private playing: Sound | undefined
  /** The clip whose melody the path shows; undefined while it would give an answer away. */
  private shown: string | undefined
  private view: 'home' | 'path' | 'free' = 'free'
  private frame: { top: number; ground: number } | undefined
  /** How far the melody rises above the path. */
  private rise = 84
  /** Where the words on the sky end: it stays deep down to there, and the sun and clouds keep below. */
  private words = 0
  private flight: { from: [number, number]; t0: number; ms: number; arc: number } | undefined
  private hop: { t0: number; ms: number; height: number; spin: boolean } | undefined
  pops = new Map<string, number>()
  private seeds: { x: number; y: number; vx: number; vy: number; t: number; life: number; color: string; r: number; spin: number }[] = []
  private flash = 0
  private clouds = [[0.1, 0.3, 1], [0.62, 0.02, 0.7], [0.95, 0.5, 0.85], [0.35, 0.08, 0.55]].map(([x, y, s]) => ({ x, y, s }))
  private stars = Array.from({ length: 70 }, (_, i) => [(i * 0.618) % 1, ((i * 0.377) % 1) * 0.55, 0.5 + ((i * 7) % 10) / 9])
  private at_: [number, number] = [0, 0]
  private last = 0
  private stale = true
  private painted = ''
  private hidden = false
  private timers = new Set<ReturnType<typeof setTimeout>>()
  private sayTimer: ReturnType<typeof setTimeout> | undefined
  private clucks = 0

  constructor(mountain: Mountain) {
    this.mountain = mountain
    this.lit = mountain.learned
  }

  /** Starts drawing on the canvas, with the chick's element on top of it. Returns how to stop. */
  mount(canvas: HTMLCanvasElement, chick: HTMLElement) {
    this.canvas = canvas
    this.chick = chick
    this.c = canvas.getContext('2d')!
    const ro = new ResizeObserver(() => this.resize())
    ro.observe(canvas)
    this.resize()
    // The words on the mountain are drawn with it, so draw again once it's there.
    document.fonts.load('600 34px Hanzi', '每天').then(() => { this.stale = true }, () => {})
    let raf = requestAnimationFrame(function loop(this: Scene, now: number) {
      this.tick(now)
      raf = requestAnimationFrame(loop.bind(this))
    }.bind(this))
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      for (const t of this.timers) clearTimeout(t)
    }
  }

  private resize() {
    const cv = this.canvas!
    const { clientWidth: w, clientHeight: h } = cv
    if (!w || !h || (w === this.W && h === this.H)) return
    this.W = w
    this.H = h
    this.dpr = Math.min(2, window.devicePixelRatio || 1)
    cv.width = w * this.dpr
    cv.height = h * this.dpr
    this.stale = true
    if (this.view === 'home' && this.frame) this.look(this.frame, 0)
  }

  /** Settings and the word bank are plain pages: no world behind them. */
  hide(hidden: boolean) {
    this.hidden = hidden
    this.stale = true
    this.painted = ''
  }

  setMountain(m: Mountain) {
    const all = this.lit >= this.mountain.learned
    this.mountain = m
    if (all) this.lit = m.learned
    this.stale = true
  }

  /* ---------- What to show ---------- */

  /** The home screen: the whole mountain between the headline and the foot, the chick on your latest word. */
  home({ top, ground, sky, rays = 0, pull }: { top: number; ground: number; sky: number; rays?: number; pull?: number }) {
    const from = this.view
    const ms = pull ?? (from === 'home' && this.frame ? 350 : this.W && from === 'path' ? 900 : 0)
    this.view = 'home'
    this.settle()
    this.ghosts = true
    this.lit = this.mountain.learned
    this.look({ top, ground }, ms)
    this.to('sky', sky, ms * 1.4)
    this.to('rays', rays, ms * 1.4)
    this.to('low', 0, ms)
    this.to('mountain', 1, ms * 0.8)
    this.shape(HOME_HILL, ms, easeInOut)
    this.to('birdSize', 0.86, ms)
    if (from !== 'home') {
      this.perch(this.onStone(this.lit - 1), ms, 60)
      this.mood(sky >= MORNING ? 'happy' : 'idle')
    } else {
      this.bird = this.onStone(this.lit - 1)
      if (this.mood_ === 'cheer') this.mood('happy')
    }
  }

  /** The home screen's text or foot changed height: fit the mountain between them again. */
  refit(frame: { top: number; ground: number }) {
    if (this.view === 'home' && (frame.top !== this.frame?.top || frame.ground !== this.frame.ground)) this.look(frame, 350)
  }

  /**
   * A card: the words are on the sky and the path runs below them at `ground`. With a clip in `key` the
   * path takes its melody; without, it lies flat (so a tone isn't given away before you answer).
   */
  path({ ground, height, key }: { ground: number; height: number; key?: string }) {
    const from = this.view
    const ms = !this.W || from === 'free' ? 0 : from === 'home' ? 800 : 380
    this.view = 'path'
    this.frame = undefined
    this.rise = height - BIRD
    this.words = ground - height
    this.to('ground', ground, ms)
    if (from !== 'path') {
      this.to('low', 1, ms)
      this.to('mountain', 0, ms * 0.8)
      this.to('rays', 0, ms)
      this.to('birdSize', 1, ms)
      this.perch({ on: 'path', x: PERCH }, ms, 70)
      this.mood('idle')
    }
    if (key === this.shown && from === 'path') return
    this.shown = key
    this.running = undefined
    this.trail = undefined
    const m = key && melodyOf(key, this.rise)
    if (!m) {
      this.shape(REST, 420, easeOut)
      if (this.bird.on === 'path' && this.bird.x !== PERCH) this.perch({ on: 'path', x: PERCH }, 420, 34)
      return
    }
    this.shape(m.ridge, 420)
    if (this.playing) return this.follow(this.playing)
    // Nothing playing: draw the tones in one sweep.
    this.trail = { marks: m.marks, head: 0 }
    const trail = this.trail
    this.after(240, () => { if (this.trail === trail && !this.running) this.move('sweep', 420, linear, (t) => { trail.head = Math.max(trail.head, t) }) })
  }

  /** The hour in a session (0-1 of it done), or at night for the quick recall. */
  hour(progress: number | 'night') {
    this.to('sky', progress === 'night' ? NIGHT + 0.03 : session(progress), 900, easeOut)
  }

  /**
   * The end of a session: back to the mountain, today's words take their places one by one with a note
   * each, then the sun comes up.
   */
  async finish({ top, ground, fresh }: { top: number; ground: number; fresh: number }, signal: AbortSignal) {
    this.view = 'home'
    this.settle()
    this.ghosts = true
    this.lit = this.mountain.learned - fresh
    this.mood('cheer')
    this.look({ top, ground }, 1200)
    this.to('low', 0, 1200)
    this.to('mountain', 1, 700)
    this.to('birdSize', 0.86, 1200)
    this.shape(HOME_HILL, 1100, easeInOut)
    this.perch(this.onStone(this.lit - 1), 1200, 90)
    await wait(calm() ? 0 : 1250, signal)
    for (let i = 0; i < fresh; i++) {
      const s = this.mountain.stones[this.lit++]
      this.pops.set(s.id, performance.now())
      note(i, { gain: 0.08 })
      const [x, y] = this.toScreen(s.x, s.y)
      this.scatter(x, y, 7)
      this.perch({ on: 'mountain', x: s.x, y: s.y - 16 }, 250, 24)
      await wait(calm() ? 0 : 270, signal)
    }
    fanfare()
    this.say('好！', 0)
    this.flash = 1
    this.to('sky', MORNING, 1700, easeOut)
    this.to('rays', 1, 1700, easeOut)
    for (let i = 0; i < 3; i++) this.after(i * 160, () => this.scatter(this.W * (0.2 + 0.3 * i), this.H * 0.36, 18))
  }

  /** In front of the screen's own drawings (the demo's market). */
  front(on: boolean) { this.chick?.parentElement?.classList.toggle('fore', on) }

  /** Out of sight, while he's still in the egg. */
  veil(on: boolean) { if (this.chick) this.chick.style.visibility = on ? 'hidden' : '' }

  /** Free of any screen: the demo moves everything itself. */
  free() {
    this.view = 'free'
    this.frame = undefined
    this.settle()
  }

  /** The camera that fits the mountain between `top` and the ground. */
  fit(top: number, ground: number) {
    const zoom = Math.min(this.W / 1250, (ground - 34 - top) / (this.mountain.height + 140)) // 140: the summit and its flag
    return { x: MIDDLE, y: -(ground - 34 - this.H / 2) / zoom, zoom }
  }

  private look(frame: { top: number; ground: number }, ms: number) {
    this.frame = frame
    this.words = frame.top
    if (!this.W) return void (this.ground = frame.ground) // not on screen yet: resize() frames it
    const cam = this.fit(frame.top, frame.ground)
    this.to('ground', frame.ground, ms)
    // From a card the mountain rises into view rather than zooming in.
    if (this.peak < 0.05) { this.camX = cam.x; this.zoom = cam.zoom; this.camY = cam.y - (ms ? 500 : 0) }
    this.to('camX', cam.x, ms)
    this.to('camY', cam.y, ms)
    this.to('zoom', cam.zoom, ms)
  }

  private settle() {
    this.shown = undefined
    this.running = undefined
    this.trail = undefined
    this.picked = undefined
    this.onFrame = undefined
    this.hush()
  }

  /* ---------- Moving ---------- */

  to(ch: Exclude<Channel, 'ridge' | 'sweep'>, value: number, ms = 600, ease: Ease = easeInOut) {
    const key = ({ mountain: 'peak' } as Record<string, 'peak'>)[ch] ?? (ch as Exclude<typeof ch, 'mountain'>)
    const from = this[key]
    if (from === value) return void this.moves.delete(ch)
    this.move(ch, ms, ease, (t) => { this[key] = t >= 1 ? value : lerp(from, value, t) })
  }

  shape(ridge: Float32Array, ms = 420, ease: Ease = easeBack) {
    const from = Float32Array.from(this.ridge)
    this.move('ridge', ms, ease, (t) => { for (let i = 0; i < POINTS; i++) this.ridge[i] = lerp(from[i], ridge[i], t) })
  }
  /** The path at rest, or the hill in front of the mountain. */
  flat(hill: 'rest' | 'home' | 'level' = 'rest', ms = 420) {
    this.shape({ rest: REST, home: HOME_HILL, level: new Float32Array(POINTS) }[hill], ms, easeInOut)
  }

  private move(ch: Channel, ms: number, ease: Ease, step: (t: number) => void) {
    this.stale = true
    if (ms <= 0 || calm()) { this.moves.delete(ch); step(1); return }
    this.moves.set(ch, { t0: performance.now(), ms, ease, step })
  }

  private after(ms: number, run: () => void) {
    const t = setTimeout(() => { this.timers.delete(t); run() }, calm() ? 0 : ms)
    this.timers.add(t)
  }

  /* ---------- The chick ---------- */

  mood(m: Mood) {
    if (m === this.mood_) return
    this.mood_ = m
    this.chick?.querySelector('.chick')?.setAttribute('class', `chick ${m}`)
  }

  say(text: string, ms = 1500) {
    const s = this.chick?.querySelector<HTMLElement>('.bird-say')
    if (!s) return
    s.textContent = text
    s.classList.remove('on')
    void s.offsetWidth // restart its transition
    s.classList.add('on')
    clearTimeout(this.sayTimer)
    if (ms) this.sayTimer = setTimeout(() => this.hush(), ms)
  }
  hush() { this.chick?.querySelector('.bird-say')?.classList.remove('on') }

  /** Tapped: he hops and says something. */
  cluck() {
    this.say(CLUCKS[this.clucks++ % CLUCKS.length])
    this.jump(38)
    note(5 + (this.clucks % 5), { gain: 0.06, length: 0.25 })
  }

  jump(height: number, spin = false, ms = 620) {
    if (!calm()) this.hop = { t0: performance.now(), ms, height, spin }
  }

  /** Flies to a new place in an arc. */
  perch(to: Perch, ms = 420, arc = 40) {
    const from = this.at_
    this.bird = to
    this.stale = true
    this.flight = ms > 0 && !calm() && from[0] ? { from, t0: performance.now(), ms, arc } : undefined
  }
  onStone(i: number): Perch {
    const s = this.mountain.stones[Math.max(0, i)]
    return { on: 'mountain', x: s.x, y: s.y - 16 }
  }
  /** Where he is on screen, in px. */
  get birdAt() { return this.at_ }

  /* ---------- Answers ---------- */

  /** Right: the `run`th in a row. The next note, the sun flares, he jumps; every fifth in a row he somersaults. */
  right(run: number, streak: boolean) {
    note((run - 1) % 8)
    if (streak) { note(5, { at: 0.12 }); note(7, { at: 0.24 }) }
    this.flash = 1
    this.mood('cheer')
    this.jump(streak ? 120 : 56, streak, streak ? 900 : 620)
    // Once the next card's path is in place.
    this.after(150, () => this.scatter(this.at_[0], this.at_[1] - 40, streak ? 26 : 12))
    this.after(streak ? 900 : 700, () => { if (this.mood_ === 'cheer' && this.view === 'path') this.mood('idle') })
  }
  /** Missed: never red, never a shake. 没关系, it doesn't matter. */
  wrong() { this.say('没关系！', 1300) }

  scatter(x: number, y: number, n = 14, colors = ['#ffd83d', '#ff7a5c', '#fff3c4']) {
    if (calm()) return
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.6
      const v = 170 + Math.random() * 260
      this.seeds.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 0.8 + Math.random() * 0.5, color: colors[i % colors.length], r: 3 + Math.random() * 4, spin: Math.random() * 6 })
    }
  }
  flare() { this.flash = 1 }

  /* ---------- Sound ---------- */

  /** A clip started or stopped (audio.ts). On a path that shows melodies he runs it; elsewhere he sings along. */
  heard(sound: Sound | undefined) {
    this.playing = sound
    this.stale = true
    if (sound && this.shown) return this.follow(sound)
    if (sound) {
      if (this.mood_ === 'idle' || this.mood_ === 'happy') this.mood('sing')
      return
    }
    if (this.running && this.trail) this.trail.head = 1
    this.running = undefined
    if (this.mood_ === 'sing' || this.mood_ === 'run') this.mood(this.view === 'home' && this.sky >= MORNING ? 'happy' : 'idle')
  }

  private follow(sound: Sound) {
    const melody = melodyOf(sound.key, this.rise)
    if (!melody) return this.mood('sing')
    this.shape(melody.ridge, 260)
    this.trail = { marks: melody.marks, head: 0 }
    this.running = { melody, sound, from: this.bird.on === 'path' ? this.bird.x : PERCH, t0: performance.now() }
    this.mood('run')
  }

  private run(now: number) {
    const { melody: m, sound, from, t0 } = this.running!
    const first = m.marks[0].a
    const x = clamp(m.x(sound.time()), first - 0.02, m.marks[m.marks.length - 1].b + 0.03)
    const u = clamp((now - t0) / 260)
    this.trail!.head = u < 1 ? Math.min(x, lerp(first, x, u)) : x
    this.bird = { on: 'path', x: clamp(lerp(from, x, easeOut(u)), 0.05, 0.95) }
    return u < 1 && Math.abs(from - x) > 0.1 ? Math.sin(u * Math.PI) * 22 : calm() ? 0 : Math.abs(Math.sin(now / 53)) * 6
  }

  /* ---------- Finding a word ---------- */

  toScreen(x: number, y: number): [number, number] {
    return [(x - this.camX) * this.zoom + this.W / 2, (y - this.camY) * this.zoom + this.H / 2]
  }

  /** The learned word nearest to a tap, if one is close. */
  stoneAt(x: number, y: number) {
    let best: Stone | undefined
    let nearest = 34
    for (const s of this.mountain.stones.slice(0, this.lit)) {
      const [a, b] = this.toScreen(s.x, s.y)
      const d = Math.hypot((a - x) / (1 + (s.w * this.zoom) / 60), b - y)
      if (d < nearest) { nearest = d; best = s }
    }
    return best
  }

  pick(s: Stone | undefined) {
    this.picked = s
    this.stale = true
    if (!s) return
    this.hush()
    this.perch({ on: 'mountain', x: s.x, y: s.y - 14 }, 420, 50)
  }

  /* ---------- Drawing ---------- */

  private tick(now: number) {
    if (!this.W || this.hidden) return
    for (const [ch, m] of this.moves) {
      const t = clamp((now - m.t0) / m.ms)
      m.step(m.ease(t))
      if (t >= 1) this.moves.delete(ch)
    }
    this.onFrame?.(now)
    const lively = this.stale || this.moves.size || this.seeds.length || this.running || this.flight || this.hop || this.pops.size || this.flash > 0 || this.onFrame
    // Between moves only clouds, stars and the flag drift: a few frames a second are enough, and kind to the battery.
    const every = lively ? 0 : calm() ? Infinity : this.rays > 0.01 ? 30 : this.peak > 0.01 ? 48 : 95
    if (now - this.last < every || window.scrollY > this.H) return
    this.stale = false
    this.draw(now)
  }

  private draw(now: number) {
    const { W, H } = this
    const c = this.c!
    const dt = Math.min(0.05, (now - this.last) / 1000)
    this.last = now
    const k = skyAt(this.sky)
    // Deeper behind the words on a card, so white reads well on it.
    k.top = mix(k.top, [70, 12, 44], this.low * 0.2)
    this.paint(css(k.top), css(k.hill))
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)

    // On a card the sky stays deep behind the words and brightens only just above the path.
    const g = c.createLinearGradient(0, 0, 0, Math.min(H, this.ground + 30))
    const words = clamp(this.words / (this.ground + 30), 0, 0.85)
    g.addColorStop(0, css(k.top))
    g.addColorStop(words, css(mix(k.top, k.mid, lerp(0.07, 0.16, this.low))))
    g.addColorStop(lerp(words, 1, 0.55), css(k.mid))
    g.addColorStop(1, css(k.horizon))
    c.fillStyle = g
    c.fillRect(0, 0, W, H)

    const dark = clamp(1 - this.sky * 2.4)
    if (dark > 0) {
      for (const [x, y, r] of this.stars) {
        c.fillStyle = `rgba(255,250,230,${dark * (0.45 + 0.4 * Math.sin((now / 1000) * r * 2 + x * 40))})`
        c.beginPath(); c.arc(x * W, y * H, r, 0, 7); c.fill()
      }
    }
    if (this.sky > 0.06) this.sun(c, css(k.sun), k.sun, now, dt)
    else this.moon(c, css(k.top))
    for (const q of this.clouds) {
      if (!calm()) q.x = (q.x + dt * 0.006 * q.s) % 1.3
      const x = (q.x - 0.15) * W
      const s = 34 * q.s
      const y = lerp(this.words + 50, this.ground - 60, q.y)
      if (y > this.ground - 20) continue
      c.fillStyle = css(mix(k.cloud, k.mid, this.low * 0.5), 0.78)
      c.beginPath()
      c.arc(x, y, s * 0.62, Math.PI, 0)
      c.arc(x + s * 1.15, y - s * 0.12, s * 0.92, Math.PI, 0)
      c.arc(x + s * 2.35, y, s * 0.55, Math.PI, 0)
      c.closePath(); c.fill()
    }
    // On a card the peaks keep to the band above the path, off the words.
    const scale = lerp(Math.min(H, (this.ground - this.words) * 1.5), 330, this.low)
    for (const [x, w, h] of [[0.02, 0.5, 0.33], [0.3, 0.36, 0.24], [0.98, 0.56, 0.38], [0.72, 0.4, 0.22]]) this.karst(c, x, w, h * scale, css(k.far))
    for (const [x, w, h] of [[-0.02, 0.44, 0.2], [0.2, 0.3, 0.13], [1.04, 0.44, 0.23], [0.84, 0.34, 0.15]]) this.karst(c, x, w, h * scale, css(k.near))
    if (this.peak > 0.01) this.drawMountain(c, css(k.body), css(k.shade), now)
    this.hill(c, css(k.hill), (a) => css(k.line, a))

    this.seeds = this.seeds.filter((b) => (b.t += dt) < b.life)
    for (const b of this.seeds) {
      b.vy += 520 * dt
      b.x += b.vx * dt
      b.y += b.vy * dt
      c.save()
      c.globalAlpha = clamp((b.life - b.t) * 3)
      c.translate(b.x, b.y)
      c.rotate(b.spin + b.t * 7)
      c.fillStyle = b.color
      c.beginPath(); c.ellipse(0, 0, b.r * 1.5, b.r * 0.72, 0, 0, 7); c.fill()
      c.restore()
    }
    this.placeBird(now)
  }

  /** The page around the canvas takes its colours: the hill below, the sky in the status bar. */
  private paint(top: string, hill: string) {
    if (this.painted === top + hill) return
    this.painted = top + hill
    const root = document.documentElement
    root.style.setProperty('--sky-top', top)
    root.style.setProperty('--hill', hill)
    root.toggleAttribute('data-day', this.sky > 0.74)
    document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((m) => { m.content = top })
  }

  private sun(c: CanvasRenderingContext2D, fill: string, rgb: [number, number, number], now: number, dt: number) {
    const { W, H } = this
    const R = Math.min(W, 420) * 0.135
    // On a card it climbs with the session but never reaches the words.
    const high = Math.max(this.words + R + 10, lerp(H * 0.74, H * 0.2, easeOut(clamp((this.sky - 0.1) / 0.9))))
    const sx = W * lerp(0.73, 0.8, this.low)
    const sy = lerp(high, Math.max(this.words + R + 6, this.ground - lerp(-6, 96, clamp((this.sky - 0.3) / 0.2))), this.low)
    if (this.rays > 0.01) {
      c.save()
      c.translate(sx, sy)
      c.rotate(calm() ? 0 : (now / 1000) * 0.07)
      const L = H * 1.05
      const g = c.createRadialGradient(0, 0, R, 0, 0, L)
      g.addColorStop(0, `rgba(255,246,196,${0.62 * this.rays})`)
      g.addColorStop(1, 'rgba(255,246,196,0)')
      c.fillStyle = g
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2
        c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a - 0.105) * L, Math.sin(a - 0.105) * L); c.lineTo(Math.cos(a + 0.105) * L, Math.sin(a + 0.105) * L); c.fill()
      }
      c.restore()
    }
    const reach = R * lerp(4.6, 3.1, this.low)
    const glow = c.createRadialGradient(sx, sy, R * 0.6, sx, sy, reach)
    glow.addColorStop(0, css(rgb, 0.55))
    glow.addColorStop(0.4, css(rgb, 0.17))
    glow.addColorStop(1, css(rgb, 0))
    c.fillStyle = glow
    c.beginPath(); c.arc(sx, sy, reach, 0, 7); c.fill()
    c.fillStyle = fill
    c.beginPath(); c.arc(sx, sy, R * (1 + this.flash * 0.22), 0, 7); c.fill()
    c.fillStyle = 'rgba(255,255,255,.28)'
    c.beginPath(); c.arc(sx - R * 0.22, sy - R * 0.24, R * 0.62, 0, 7); c.fill()
    if (this.flash > 0) {
      c.strokeStyle = `rgba(255,244,196,${this.flash})`
      c.lineWidth = 5 * this.flash
      c.beginPath(); c.arc(sx, sy, R * (1.2 + (1 - this.flash) * 2.6), 0, 7); c.stroke()
      this.flash = calm() ? 0 : Math.max(0, this.flash - dt * 1.7)
    }
  }

  private moon(c: CanvasRenderingContext2D, sky: string) {
    const x = this.W * 0.82
    const y = this.ground - 104
    const glow = c.createRadialGradient(x, y, 8, x, y, 90)
    glow.addColorStop(0, 'rgba(255,246,214,.34)')
    glow.addColorStop(1, 'rgba(255,246,214,0)')
    c.fillStyle = glow
    c.beginPath(); c.arc(x, y, 90, 0, 7); c.fill()
    c.fillStyle = '#fff3cf'
    c.beginPath(); c.arc(x, y, 21, 0, 7); c.fill()
    c.fillStyle = sky
    c.beginPath(); c.arc(x + 10, y - 6, 18, 0, 7); c.fill()
  }

  private karst(c: CanvasRenderingContext2D, x: number, w: number, h: number, color: string) {
    x *= this.W
    w *= this.W
    const y = this.ground + 60 + this.camY * this.zoom * 0.06 * this.peak
    c.fillStyle = color
    c.beginPath()
    c.moveTo(x - w / 2, y)
    c.bezierCurveTo(x - w * 0.36, y - h * 0.5, x - w * 0.3, y - h, x - w * 0.02, y - h)
    c.bezierCurveTo(x + w * 0.27, y - h, x + w * 0.29, y - h * 0.52, x + w / 2, y)
    c.fill()
  }

  private drawMountain(c: CanvasRenderingContext2D, body: string, shade: string, now: number) {
    const { W, H, mountain, zoom, camX, camY } = this
    const T = mountain.top
    c.save()
    c.globalAlpha = this.peak
    c.translate(W / 2 - camX * zoom, H / 2 - camY * zoom)
    c.scale(zoom, zoom)
    mountain.outline(c)
    c.fillStyle = body
    c.fill()
    // The side away from the sun.
    c.save()
    c.clip()
    c.fillStyle = shade
    c.beginPath()
    c.moveTo(T.x + 8, T.y - 20)
    for (let i = 0; i <= 60; i++) { const t = i / 60; c.lineTo(T.x - 4 - 240 * t + 34 * Math.sin(t * 15) * (0.3 + t) + 14 * Math.sin(t * 37) * t, T.y * (1 - t)) }
    c.lineTo(-900, 1700); c.lineTo(-900, T.y - 40)
    c.fill()
    c.restore()

    const top = camY - H / 2 / zoom - 60
    const bottom = camY + H / 2 / zoom + 60
    c.strokeStyle = 'rgba(255,255,255,.09)'
    c.lineWidth = 3
    for (const r of mountain.rows) {
      if (r.y < top || r.y > bottom) continue
      c.beginPath(); c.moveTo(r.l + 14, r.y); c.quadraticCurveTo((r.l + r.r) / 2, r.y + 7, r.r - 10, r.y); c.stroke()
    }
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = '600 34px Hanzi, "Noto Serif SC", serif'
    mountain.stones.forEach((s, i) => {
      if (s.y < top || s.y > bottom) return
      if (i >= this.lit) {
        if (this.ghosts) { c.fillStyle = 'rgba(255,255,255,.13)'; c.fillText(s.hanzi, s.x, s.y) }
        return
      }
      let size = 1
      let color = s.strength === 4 ? '#ffe89a' : '#fff6da'
      let alpha = GLOW[s.strength]
      const born = this.pops.get(s.id)
      if (born !== undefined) {
        const u = clamp((now - born) / 420)
        if (now - born > 1200) this.pops.delete(s.id)
        size = u < 1 ? easeBack(u) : 1
        alpha = lerp(1, alpha, clamp((now - born - 300) / 900))
        if (u < 0.6) color = '#ffffff'
      }
      if (this.picked === s) { alpha = 1; color = '#ffd83d'; size = 1.12 }
      c.globalAlpha = this.peak * alpha
      c.fillStyle = color
      if (size === 1) c.fillText(s.hanzi, s.x, s.y)
      else { c.save(); c.translate(s.x, s.y); c.scale(size, size); c.fillText(s.hanzi, 0, 0); c.restore() }
      c.globalAlpha = this.peak
    })
    // The flag: the end of HSK 1.
    if (T.y > top) {
      const f = calm() ? 0 : Math.sin(now / 260) * 5
      c.strokeStyle = '#fff6da'
      c.lineWidth = 5
      c.lineCap = 'round'
      c.beginPath(); c.moveTo(T.x, T.y + 6); c.lineTo(T.x, T.y - 86); c.stroke()
      c.fillStyle = '#ff5a47'
      c.beginPath(); c.moveTo(T.x, T.y - 86); c.quadraticCurveTo(T.x + 34, T.y - 92 + f, T.x + 70, T.y - 78 + f); c.quadraticCurveTo(T.x + 40, T.y - 64 + f, T.x, T.y - 46); c.fill()
    }
    c.restore()
  }

  /** Height of the path at x (0-1), in px down the screen. */
  private pathY(x: number) {
    const f = clamp(x) * (POINTS - 1)
    const i = Math.min(POINTS - 2, Math.floor(f))
    return this.ground + lerp(this.ridge[i], this.ridge[i + 1], f - i)
  }

  private hill(c: CanvasRenderingContext2D, fill: string, line: (alpha: number) => string) {
    const { W, H } = this
    const along = (depth: number, down: number) => {
      c.beginPath()
      for (let i = 0; i < POINTS; i++) {
        const x = (i / (POINTS - 1)) * W
        const y = this.ground + this.ridge[i] * depth + down
        if (i) c.lineTo(x, y)
        else c.moveTo(x, y)
      }
    }
    c.fillStyle = fill
    along(1, 0)
    c.lineTo(W, H + 2); c.lineTo(0, H + 2)
    c.fill()
    c.lineCap = 'round'
    c.lineJoin = 'round'
    c.lineWidth = 2.5
    for (const [depth, down, alpha] of [[0.72, 30, 0.8], [0.48, 66, 0.5], [0.28, 108, 0.3], [0.14, 158, 0.16]]) { c.strokeStyle = line(alpha); along(depth, down); c.stroke() }
    c.strokeStyle = line(1)
    c.lineWidth = 5
    along(1, 0)
    c.stroke()
    for (const m of this.trail?.marks ?? []) {
      const to = Math.min(m.b, this.trail!.head)
      if (to <= m.a) continue
      c.strokeStyle = TONE_LINE[m.tone]
      c.lineWidth = 11
      c.beginPath()
      c.moveTo(m.a * W, this.pathY(m.a))
      for (let x = m.a; x < to; x += 0.006) c.lineTo(x * W, this.pathY(x))
      c.lineTo(to * W, this.pathY(to))
      c.stroke()
    }
  }

  private placeBird(now: number) {
    let lift = this.running ? this.run(now) : 0
    const b = this.bird
    let [x, y] = b.on === 'path' ? [b.x * this.W, this.pathY(b.x)] : b.on === 'mountain' ? this.toScreen(b.x, b.y) : [b.x * this.W, b.y]
    let turn = b.on === 'path' ? clamp(Math.atan((this.pathY(b.x + 0.03) - this.pathY(b.x - 0.03)) / (0.06 * this.W)) * 38, -26, 26) : 0
    if (this.flight) {
      const { from, t0, ms, arc } = this.flight
      const u = clamp((now - t0) / ms)
      const e = easeInOut(u)
      x = lerp(from[0], x, e)
      y = lerp(from[1], y, e) - Math.sin(u * Math.PI) * arc
      turn *= u
      if (u >= 1) this.flight = undefined
    }
    this.at_ = [x, y]
    if (this.hop) {
      const u = clamp((now - this.hop.t0) / this.hop.ms)
      lift += Math.sin(u * Math.PI) * this.hop.height
      if (this.hop.spin) turn += easeInOut(u) * 360
      if (u >= 1) this.hop = undefined
    }
    if (this.chick) this.chick.style.transform = `translate(${x.toFixed(1)}px, ${(y - lift).toFixed(1)}px) rotate(${turn.toFixed(1)}deg) scale(${this.birdSize.toFixed(3)})`
  }
}

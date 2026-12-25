import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import { listenToSound, play } from '../audio'
import { WORD_BY_ID } from '../data'
import { Pinyin } from '../Pinyin'
import { applyTheme, type Theme } from '../theme'
import { Chick } from './Chick'
import { useWorld } from './context'
import type { Mountain, Stone } from './mountain'
import { loadPitch } from './pitch'
import type { Scene } from './scene'

/** The sky, the mountain, the hill and Xiǎojī, behind every screen but the plain ones (Settings, Word bank). */
export function World({ scene, mountain, plain, theme }: { scene: Scene; mountain: Mountain; plain: boolean; theme?: Theme }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const bird = useRef<HTMLDivElement>(null)
  useEffect(() => scene.mount(canvas.current!, bird.current!), [scene])
  useEffect(() => {
    loadPitch()
    listenToSound((sound) => scene.heard(sound))
    return () => listenToSound(() => {})
  }, [scene])
  useEffect(() => scene.setMountain(mountain), [scene, mountain])
  useLayoutEffect(() => {
    scene.hide(plain)
    document.documentElement.toggleAttribute('data-world', !plain)
    applyTheme(theme)
  }, [scene, plain, theme])
  return (
    <>
      <canvas ref={canvas} className="sky" aria-hidden="true" />
      <div className="air" aria-hidden="true">
        <div ref={bird} className="bird">
          <span className="bird-say hz" lang="zh-CN" />
          <Chick />
        </div>
      </div>
    </>
  )
}

/** Where an element's top is on the page, whatever animation is moving it right now. */
function topOf(el: HTMLElement) {
  let y = 0
  for (let e: HTMLElement | null = el; e; e = e.offsetParent as HTMLElement | null) y += e.offsetTop
  return y
}

/** Runs `place` now and whenever the page around the element changes size. */
function onLayout(el: HTMLElement, place: () => void) {
  place()
  const ro = new ResizeObserver(place)
  ro.observe(el)
  for (let e: Element | null = el.parentElement; e && e !== document.body; e = e.parentElement) {
    ro.observe(e)
    for (const child of e.children) if (child !== el) ro.observe(child)
  }
  return () => ro.disconnect()
}

/** He hops if you tap him. */
const tapBird = (scene: Scene) => (e: MouseEvent) => {
  const [x, y] = scene.birdAt
  if (Math.hypot(e.pageX - x, e.pageY - y + 26) < 40) scene.cluck()
}

/**
 * The path Xiǎojī walks on, between the words (on the sky) and what's below them (on the hill). With
 * `k`, a clip's key, it takes that clip's melody, and he runs along whatever plays. Leave `k` out while
 * the question is open: the path stays flat, so a tone isn't given away.
 */
export function Path({ k, low }: { k?: string; low?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const scene = useWorld()
  useLayoutEffect(() => {
    const el = ref.current!
    let last = ''
    return onLayout(el, () => {
      const height = el.offsetHeight
      const ground = topOf(el) + height
      if (last === (last = `${ground} ${height}`)) return
      scene.path({ ground, height, key: k })
    })
  }, [scene, k])
  return <div ref={ref} className={`path ${low ? 'low' : ''}`} onClick={tapBird(scene)} aria-hidden="true" />
}

/**
 * Room for the mountain between the words above it and the hill's foot below. Tap a word on it to hear
 * it. With `finish`, the end of a session: that many new words take their places, then the sun comes up.
 */
export function MountainView({ sky, rays = 0, finish, pull, note }: {
  sky: number; rays?: number; finish?: number
  /** Pull back to the whole mountain over this many ms (the demo, after the climb). */
  pull?: number
  /** A line under a tapped word's meaning. */
  note?: (id: string) => string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const scene = useWorld()
  const [picked, setPicked] = useState<{ stone: Stone; x: number; y: number }>()

  useLayoutEffect(() => {
    const el = ref.current!
    const frame = () => { const top = topOf(el); return { top, ground: top + el.offsetHeight } }
    const abort = new AbortController()
    if (finish === undefined) scene.home({ ...frame(), sky, rays, pull })
    else scene.finish({ ...frame(), fresh: finish }, abort.signal).catch(() => {})
    const stop = onLayout(el, () => scene.refit(frame()))
    return () => { abort.abort(); stop() }
  }, [scene, sky, rays, finish, pull])

  const tap = (e: MouseEvent) => {
    const stone = scene.stoneAt(e.pageX, e.pageY)
    if (!stone) {
      setPicked(undefined)
      scene.pick(undefined)
      return tapBird(scene)(e)
    }
    const [x, y] = scene.toScreen(stone.x, stone.y)
    setPicked({ stone, x: x / scene.W, y: y - topOf(ref.current!) })
    scene.pick(stone)
    play(stone.id, stone.hanzi)
  }

  return (
    <div ref={ref} className="mountain-view" onClick={tap} aria-hidden="true">
      {picked && <StoneCard {...picked} note={note?.(picked.stone.id)} />}
    </div>
  )
}

/** The word you tapped, above it. */
function StoneCard({ stone, x, y, note }: { stone: Stone; x: number; y: number; note?: string }) {
  const w = WORD_BY_ID.get(stone.id)!
  return (
    <div key={stone.id} className="stone-card" style={{ '--x': x, '--y': `${y}px` } as CSSProperties}>
      <span className="hz" lang="zh-CN">{w.hanzi}</span>
      <span className="stone-text">
        <Pinyin text={w.pinyin} />
        <span>{w.en}</span>
        {note && <small>{note}</small>}
      </span>
    </div>
  )
}

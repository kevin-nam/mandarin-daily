import { Fragment, useEffect, useMemo, useState, type ReactNode } from 'react'
import { lineKey, play, stop } from './audio'
import { DIALOGUES, PHRASES, WORDS, type Word } from './data'
import { Egg, Stall, type DuckMood } from './DemoArt'
import { Icon } from './icons'
import { Pinyin, ToneContour } from './Pinyin'
import { fanfare, note, thud } from './sfx'
import { appDate, cardKey, itemsByDay, startOfDay, type AppState } from './store'
import { climb } from './world/climb'
import { useWorld } from './world/context'
import { calm, sequence, wait } from './world/math'
import type { Scene } from './world/scene'
import { MORNING } from './world/sky'
import { MountainView, Path } from './world/World'

/**
 * "Show a friend": two minutes, hands on, for someone who knows no Chinese. They hatch Xiǎojī, read a
 * character, hear a tone, learn one phrase and haggle with it at a market, then watch him climb through
 * every word the owner knows. It reads the owner's progress and never writes it, so nothing they tap
 * changes a schedule.
 */
export default function Demo({ state, onExit }: { state: AppState; onExit: () => void }) {
  const scene = useWorld()
  const [facts] = useState(() => factsOf(state))
  const [view, setView] = useState<{ n: number; node: ReactNode }>()
  useEffect(() => {
    const abort = new AbortController()
    let n = 0
    const show = (node: ReactNode, same = false) => setView({ n: same ? n : ++n, node })
    sequence(abort.signal, async () => {
      while (await run({ scene, show, facts, signal: abort.signal }) === 'again') { /* once more */ }
      onExit()
    })
    return () => {
      abort.abort(new Error('demo closed'))
      stop()
      scene.veil(false)
      scene.front(false)
    }
    // Once per opening: progress can't change while it runs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, facts])
  return (
    <div className="demo world">
      <Fragment key={view?.n}>{view?.node}</Fragment>
      <button className="icon-btn demo-close" onClick={onExit} aria-label="Close the demo"><Icon name="close" /></button>
    </div>
  )
}

/* ---------------- The owner's numbers ---------------- */

interface Facts { words: number; days: number; minutes: number; dayOf: Map<string, number>; note: (id: string) => string }

function factsOf(s: AppState): Facts {
  const byDay = itemsByDay(s)
  const keys = Object.keys(byDay).sort()
  const at = (key: string) => { const [y, m, d] = key.split('-').map(Number); return +new Date(y, m - 1, d) }
  const first = keys.length ? at(keys[0]) : +appDate()
  const day = (t: number) => Math.round((t - first) / 86400000) + 1
  const dayOf = new Map(keys.flatMap((k) => byDay[k].map((id) => [id, day(at(k))] as const)))
  const minutes = keys.map((k) => s.history[k].minutes).filter(Boolean)
  return {
    words: s.introduced.filter((id) => WORDS.some((w) => w.id === id)).length,
    days: day(+appDate()),
    minutes: minutes.length ? Math.round(minutes.reduce((a, b) => a + b, 0) / minutes.length) : 0,
    dayOf,
    note: (id) => {
      const due = (['listen', 'speak', 'read'] as const).flatMap((k) => s.cards[cardKey(id, k)] ?? []).map((c) => +new Date(c.due))
      const days = due.length ? Math.round((Math.min(...due) - +startOfDay()) / 86400000) : 0
      const back = days > 1 ? `Comes back in ${days} days, just before it would fade.` : days === 1 ? 'Up for review tomorrow.' : 'Up for review now.'
      return `Learned on day ${dayOf.get(id) ?? 1}. ${back}`
    },
  }
}

/* ---------------- The script ---------------- */

interface Stage { scene: Scene; facts: Facts; signal: AbortSignal; show: (node: ReactNode, same?: boolean) => void }

const word = (hanzi: string) => WORDS.find((w) => w.hanzi === hanzi)!
const PARTS = 5

/** Shows a view and waits for one of its buttons. */
const tapped = <T,>({ show, signal }: Stage, view: (tap: (v: T) => void) => ReactNode, same = false) => new Promise<T>((resolve, reject) => {
  signal.addEventListener('abort', () => reject(signal.reason), { once: true })
  show(view(resolve), same)
})

/** Plays a clip to its end, at the demo's own speed. */
const say = async ({ signal }: Stage, key: string, text: string, rate = 1) => {
  signal.throwIfAborted()
  await play(key, text, { rate })
  signal.throwIfAborted()
}

async function run(s: Stage): Promise<'again' | 'done'> {
  const { scene, signal, show, facts } = s

  /* The owner's screen, before handing the phone over */
  scene.veil(true)
  scene.to('sky', 0.09, 900)
  await tapped<void>(s, (tap) => (
    <>
      <div className="demo-head on-sky first">
        <h2>Hand someone your phone</h2>
        <p>In two minutes they’ll read a character, hear a tone and haggle at a market in Chinese{facts.words > 9 ? ', then climb through every word you know' : ''}.</p>
      </div>
      <div className="demo-mid"><Egg cracks={0} /></div>
      <Path />
      <div className="dock">
        <p className="dock-note">Nothing they tap changes your progress.</p>
        <button className="btn primary wide start" onClick={() => tap()}>Hand it over</button>
      </div>
    </>
  ))

  /* 1. The egg */
  const egg = (cracks: number, knock?: () => void) => (
    <>
      <Parts n={1} />
      <div className="demo-head on-sky">{cracks < 3 && <><h2>There’s someone in here</h2><p>Tap the egg</p></>}</div>
      <div className="demo-mid"><Egg cracks={cracks} onKnock={knock} /></div>
      <Path />
      <div className="dock ghost-dock" />
    </>
  )
  let began = 0
  for (let k = 0; k < 3; k++) {
    await tapped<void>(s, (tap) => egg(k, () => tap()), k > 0)
    if (!began) began = Date.now()
    thud(0.22 + k * 0.05)
    note(k, { gain: 0.08 })
  }
  const shell = document.querySelector('.egg')!.getBoundingClientRect()
  const [ex, ey] = [shell.left + shell.width / 2, shell.top + shell.height * 0.75]
  show(egg(3), true)
  scene.scatter(ex, ey - 30, 26, ['#fff3da', '#ffd83d', '#ff7a5c'])
  scene.perch({ on: 'screen', x: ex / scene.W, y: ey }, 0)
  scene.birdSize = 1.2
  scene.mood('cheer')
  await wait(60, signal)
  scene.veil(false)
  scene.to('sky', 0.34, 1500)
  scene.to('birdSize', 1.5, 900)
  scene.perch({ on: 'path', x: 0.5 }, calm() ? 0 : 900, 150)
  await wait(calm() ? 200 : 950, signal)
  const hello = word('你')
  const helloView = (dock: ReactNode) => (
    <>
      <Parts n={1} />
      <div className="demo-word on-sky"><Hanzi zh="你好" /><Pinyin text="nǐ hǎo" /><p>Hello. Literally, “you good”.</p></div>
      <Path k={`${hello.id}s`} />
      {dock}
    </>
  )
  show(helloView(<div className="dock ghost-dock" />))
  await wait(350, signal)
  await say(s, `${hello.id}s`, '你好！')
  await tapped<void>(s, (tap) => helloView(<Next onClick={tap}>Say it back to him, then tap</Next>), true)
  scene.right(1, false)
  await wait(450, signal)

  /* 2. Reading */
  scene.to('birdSize', 1.1, 600)
  const tiles = (['二', '三', '一'] as const).map((zh) => ({ w: word(zh), en: { 一: 'one', 二: 'two', 三: 'three' }[zh] }))
  const tileView = (opened: string[], pick?: (id: string) => void, dock: ReactNode = <div className="dock ghost-dock" />) => {
    const right = opened.includes('three')
    return (
      <>
        <Parts n={2} />
        <div className="demo-head on-sky">
          <h2>{right ? 'Yes. One, two, three' : 'You can already read some'}</h2>
          <p>{right ? 'That’s your first Chinese, read without a lesson.' : opened.length ? 'Count the lines' : 'Which one is three?'}</p>
        </div>
        <div className="demo-mid">
          <div className="tiles3">
            {tiles.map(({ w, en }) => (
              <button key={w.id} className={`tile ${en === 'three' && right ? 'yes' : opened.includes(en) && !right ? 'no' : ''}`} onClick={() => pick?.(w.id)}>
                <span className="hz" lang="zh-CN">{w.hanzi}</span>
                <small>{right || opened.includes(en) ? en : ' '}</small>
              </button>
            ))}
          </div>
        </div>
        <Path />
        {dock}
      </>
    )
  }
  const opened: string[] = []
  while (!opened.includes('three')) {
    const id = await tapped<string>(s, (tap) => tileView([...opened], tap), opened.length > 0)
    const t = tiles.find((x) => x.w.id === id)!
    opened.push(t.en)
    play(id, t.w.hanzi, { rate: 1 })
  }
  scene.right(2, false)
  await tapped<void>(s, (tap) => tileView([...opened], undefined, <Next onClick={tap}>Next</Next>), true)

  /* 3. Melody */
  const buy = word('买')
  const sell = word('卖')
  const heard = (w: Word, head: ReactNode, dock: ReactNode = <div className="dock ghost-dock" />, melody = true) => (
    <>
      <Parts n={3} />
      <div className="demo-head on-sky">{head}</div>
      <div className="demo-word on-sky" key={w.id}><Hanzi zh={w.hanzi} /><Pinyin text={w.pinyin} /><p>to {w === buy ? 'buy' : 'sell'}</p></div>
      <Path k={melody ? w.id : undefined} />
      {dock}
    </>
  )
  const lesson = <><h2>Same sound, opposite meaning</h2><p>Only the melody changes. Watch him run it.</p></>
  for (const w of [buy, sell]) {
    show(heard(w, lesson), w === sell)
    await wait(500, signal)
    await say(s, w.id, w.hanzi, 0.75)
    await wait(300, signal)
    await say(s, w.id, w.hanzi)
    await wait(700, signal)
  }
  const ask = Math.random() < 0.5 ? buy : sell
  const hear = () => { play(ask.id, ask.hanzi, { rate: 0.85 }) }
  setTimeout(() => { if (!signal.aborted) hear() }, 500)
  const said = await tapped<Word>(s, (tap) => (
    <>
      <Parts n={3} />
      <div className="demo-head on-sky"><h2>Your turn. Buy or sell?</h2><p>Listen to the melody</p></div>
      <div className="demo-mid on-sky">
        <button className="play hero round" onClick={hear} aria-label="Hear it again"><Icon name="play" size={34} /></button>
      </div>
      <Path />
      <div className="dock pair">
        {[buy, sell].map((w) => (
          <button key={w.id} className="btn wide start" onClick={() => tap(w)}><ToneContour tone={w === buy ? 3 : 4} />{w === buy ? 'Buy' : 'Sell'}</button>
        ))}
      </div>
    </>
  ))
  const ok = said === ask
  const verdict = ok
    ? <><h2>You heard a tone</h2><p>That’s the hard part of Chinese, and you just did it.</p></>
    : <><h2>It was {ask === buy ? 'buy' : 'sell'}. Good try</h2><p>Hearing these takes weeks. See the shape?</p></>
  show(heard(ask, verdict))
  if (ok) scene.right(3, false)
  scene.to('sky', 0.44, 900)
  await wait(500, signal)
  await say(s, ask.id, ask.hanzi)
  await tapped<void>(s, (tap) => heard(ask, verdict, <Next onClick={tap}>Next</Next>), true)

  /* 4. The phrase */
  const dear = PHRASES.find((p) => p.hanzi.startsWith('太贵了'))!
  const phrase = (head: string, dock: ReactNode) => (
    <>
      <Parts n={4} />
      <div className="demo-head on-sky"><h2>{head}</h2></div>
      <div className="demo-word on-sky"><Hanzi zh="太贵了" /><Pinyin text="tài guì le" /><p>“Too expensive!”</p></div>
      <Path k={dear.id} />
      {dock}
    </>
  )
  const need = 'The one phrase you need at any market'
  show(phrase(need, <div className="dock ghost-dock" />))
  await wait(600, signal)
  await say(s, dear.id, dear.hanzi, 0.8)
  await wait(250, signal)
  await say(s, dear.id, dear.hanzi)
  await tapped<void>(s, (tap) => phrase(need, <Next key="1" onClick={tap}>I said it out loud</Next>), true)
  note(2)
  scene.mood('cheer')
  scene.say('再说一遍！', 1800)
  await tapped<void>(s, (tap) => phrase('Now like you mean it', <Next key="2" onClick={tap}>Louder! I really said it</Next>), true)
  scene.right(5, true)
  await wait(900, signal)

  /* 5. The market */
  const lines = DIALOGUES.find((d) => d.title === 'Buying apples')!
  const market = (bubble: ReactNode, duck: DuckMood = 'calm', dock: ReactNode = <div className="dock ghost-dock" />, { sold = false, shaken = false } = {}) => (
    <>
      <Parts n={5} />
      <div className="talk" aria-live="polite">{bubble}</div>
      <div className="market"><Stall duck={duck} sold={sold} shaken={shaken} /></div>
      {dock}
    </>
  )
  show(market(null))
  scene.free()
  scene.flat('level', 400)
  scene.to('ground', scene.H - 200, 400)
  scene.front(true)
  scene.mood('idle')
  scene.to('birdSize', 1.8, 800)
  scene.perch({ on: 'screen', x: 0.2, y: scene.H - 104 }, 800, 60)
  await wait(calm() ? 0 : 850, signal)
  const line = async (i: number, en: string, know = '', opts: { sold?: boolean; shaken?: boolean } = {}) => {
    const l = lines.lines[i]
    const duck = l.s === 'B'
    show(market(<Says who={duck ? 'duck' : 'me'} zh={l.zh} en={en} know={know} />, duck ? 'quack' : opts.shaken ? 'shock' : 'calm', undefined, opts), true)
    await say(s, lineKey(lines.id, i), l.zh)
    await wait(650, signal)
  }
  await line(0, 'How much are the apples?')
  await line(1, 'Three kuai each. You can read that sign now.', '一三')
  scene.mood('hop')
  await tapped<void>(s, (tap) => market(
    <div className="says cue"><p>Three kuai for one apple? Tell him it’s too expensive!</p></div>, 'calm',
    <Next onClick={tap}><span className="hz" lang="zh-CN">太贵了！</span><small>tài guì le. Say it, then tap</small></Next>,
  ), true)
  await line(2, 'Too expensive!', '太贵了', { shaken: true })
  await line(3, 'It isn’t! They’re delicious!', '贵好')
  await line(4, 'All right, I’ll take two.', '好')
  await line(5, 'Six kuai. Thank you!', '', { sold: true })
  const secs = Math.round((Date.now() - began) / 1000)
  const took = secs < 60 ? `${secs} seconds` : `${Math.floor(secs / 60)} min ${secs % 60} s`
  fanfare()
  scene.mood('cheer')
  await tapped<void>(s, (tap) => market(
    <div className="says cue won"><p>You just haggled in Chinese.</p><p>{took} after cracking an egg.</p></div>, 'happy',
    <Next onClick={tap}>Now see how far this goes</Next>, { sold: true },
  ), true)
  scene.front(false)

  /* 6. Every word the owner knows, night to morning */
  const some = facts.words > 0
  if (some) {
    const count = (n: number) => {
      const id = scene.mountain.stones[Math.max(0, n - 1)].id
      show(<div className="climb-count num"><b>{n}</b><span>{n === 1 ? 'word' : 'words'}</span><em>Day {facts.dayOf.get(id) ?? 1}</em></div>, n > 0)
    }
    count(0)
    await climb(scene, count, signal)
  }
  fanfare()
  scene.flare()
  scene.say('我在这儿！', 2800)
  return tapped<'again' | 'done'>(s, (tap) => (
    <>
      <div className="demo-head on-sky summit">
        <h2>{some ? `${facts.words} ${facts.words === 1 ? 'word' : 'words'} in ${facts.days} ${facts.days === 1 ? 'day' : 'days'}` : `The mountain: ${WORDS.length} words`}</h2>
        <p>{facts.minutes > 0 && `About ${facts.minutes} minutes a day. `}{some && 'Tap any word to hear it. '}The flag is the end of HSK 1.</p>
      </div>
      <MountainView sky={MORNING} rays={1} pull={some ? 2200 : 900} note={facts.note} />
      <div className="dock pair">
        <button className="btn wide" onClick={() => tap('again')}>Play again</button>
        <button className="btn primary wide" onClick={() => tap('done')}>Give it back</button>
      </div>
    </>
  ))
}

/* ---------------- Pieces ---------------- */

function Parts({ n }: { n: number }) {
  return (
    <div className="parts" role="img" aria-label={`Part ${n} of ${PARTS}`}>
      {Array.from({ length: PARTS }, (_, i) => <i key={i} className={i + 1 < n ? 'past' : i + 1 === n ? 'now' : ''} />)}
    </div>
  )
}

function Next({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return <div className="dock"><button className="btn primary wide start pop" onClick={() => onClick()}>{children}</button></div>
}

/** Characters dropping into place one by one. */
function Hanzi({ zh }: { zh: string }) {
  return <div className="hz demo-hanzi" lang="zh-CN">{[...zh].map((c, i) => <span key={i} style={{ animationDelay: `${i * 90}ms` }}>{c}</span>)}</div>
}

/** A line at the market; `know`: characters they've met, marked. */
function Says({ who, zh, en, know }: { who: 'me' | 'duck'; zh: string; en: string; know: string }) {
  const chars = useMemo(() => [...zh], [zh])
  return (
    <div key={zh} className={`says ${who}`}>
      <p className="hz" lang="zh-CN">{chars.map((c, i) => (know.includes(c) ? <mark key={i}>{c}</mark> : c))}</p>
      <p>{en}</p>
    </div>
  )
}

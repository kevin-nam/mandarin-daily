import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { play } from './audio'
import { WORD_BY_ID, glossClash, learnedChars, phraseReading, shortGloss, target, type GlossToken, type Stage, type Word } from './data'
import { Icon } from './icons'
import { Pinyin } from './Pinyin'
import { Structure } from './Structure'
import type { BurstState } from './burst'
import type { PauseReason } from './pause'

/** Play a clip. With a label it's a pill ("Word", "Sentence"); `slow` plays at 70% with the slow icon. */
export function PlayButton({ k, text, label, slow, autoPlay, size }: {
  k: string; text: string; label?: string; slow?: boolean; autoPlay?: boolean; size?: 'hero'
}) {
  const [busy, setBusy] = useState(false)
  const go = async () => {
    setBusy(true)
    await play(k, text, { slow })
    setBusy(false)
  }
  useEffect(() => {
    if (autoPlay) go()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [k, autoPlay])
  const name = slow ? 'Slow' : label
  return (
    <button
      className={`play ${busy ? 'busy' : ''} ${size === 'hero' ? 'hero' : ''} ${name ? '' : 'round'}`}
      onClick={go}
      aria-label={`${slow ? 'Play slowly' : 'Play'}: ${text}`}
    >
      <Icon name={slow ? 'slow' : 'play'} size={size === 'hero' ? 34 : 18} />
      {name && <span>{name}</span>}
    </button>
  )
}

// Whether the sentence structure is open on answers where it matters (per device; open until you close it).
const STRUCTURE_KEY = 'mandarin-daily:structure'
function structurePref() {
  try { return localStorage.getItem(STRUCTURE_KEY) !== '0' } catch { return true }
}

/**
 * A word or phrase, answered: the word, then `aids` (what helps with this card: look-alikes, how the
 * characters are built), then its sentence.
 * `fresh`: words in the sentence you haven't learned yet, glossed under it.
 * `structure`: the colour-coded sentence breakdown. 'open': always, with the word-order line
 * (lessons). 'toggle': open unless you've closed it, remembered (cards that test the sentence).
 * 'closed': starts closed (cards where the sentence is only context).
 */
export function WordFace({ w, showSentence = true, fresh = [], structure = 'toggle', aids }: {
  w: Word; showSentence?: boolean; fresh?: Word[]; structure?: 'open' | 'toggle' | 'closed'; aids?: ReactNode
}) {
  const [shown, setShown] = useState(() => structure === 'toggle' && structurePref())
  const toggle = () => {
    setShown(!shown)
    if (structure === 'toggle') try { localStorage.setItem(STRUCTURE_KEY, shown ? '0' : '1') } catch { /* storage unavailable */ }
  }
  const open = structure === 'open' || shown
  return (
    <div className={`word-face ${w.kind}`}>
      <div className="hz face-hanzi" lang="zh-CN">{w.hanzi}</div>
      <Pinyin text={w.pinyin} className="face-pinyin" />
      <div className="face-meaning">{w.en}</div>
      <div className="play-row">
        <PlayButton k={w.id} text={w.hanzi} label={w.kind === 'word' ? 'Word' : 'Phrase'} />
        <PlayButton k={w.id} text={w.hanzi} slow />
      </div>
      {aids}
      {showSentence && (
        <div className="sentence-panel">
          <div className="hz sentence-zh" lang="zh-CN">{w.sentence.zh}</div>
          <Pinyin text={w.sentence.py} className="sentence-py" />
          <div className="sentence-en">{w.sentence.en}</div>
          {fresh.length > 0 && <FreshWords words={fresh} />}
          {/* Phrases have no structure breakdown: every word with its pinyin and English instead. */}
          <PhraseWords w={w} />
          <div className="play-row">
            <PlayButton k={`${w.id}s`} text={w.sentence.zh} label={w.kind === 'word' ? 'Sentence' : 'Example'} />
            <PlayButton k={`${w.id}s`} text={w.sentence.zh} slow />
          </div>
          {w.structure && structure !== 'open' && (
            <button className={`disclosure ${shown ? 'open' : ''}`} onClick={toggle} aria-expanded={shown}>
              Sentence structure <Icon name="chevron" size={16} />
            </button>
          )}
          {w.structure && open && <Structure w={w} order={structure === 'open'} />}
        </div>
      )}
    </div>
  )
}

const han = (s: string) => [...s].filter((c) => /\p{Script=Han}/u.test(c)).join('')
/** Whether the example contains the phrase (then one breakdown covers both). */
const sameChars = (phrase: string, sentence: string) => han(sentence).includes(han(phrase))

/**
 * The characters to read on a read card. A phrase shows pinyin over each character you haven't learned
 * in a word (预 yù 订 dìng in 我有预订), and only those: 1.17 let them be "learned as part of the
 * phrase", but on day 33 phrase read cards were missed 17 of 42 times, many on exactly those.
 */
export function ReadPrompt({ w, introduced }: { w: Word; introduced: string[] }) {
  const parts = phraseReading(w, learnedChars(introduced))
  return (
    <div className={`hz prompt-hanzi ${w.kind}`} lang="zh-CN">
      {parts.map((p, i) => (p.py ? <ruby key={i}>{p.zh}<rt>{p.py}</rt></ruby> : <span key={i}>{p.zh}</span>))}
    </div>
  )
}

/** A phrase word by word: its example, and the phrase itself if the example doesn't contain it. */
export function PhraseWords({ w }: { w: Word }) {
  return (
    <>
      {w.gloss && !sameChars(w.hanzi, w.sentence.zh) && <WordByWord tokens={w.gloss} />}
      {w.sentence.gloss && <WordByWord tokens={w.sentence.gloss} />}
    </>
  )
}

/** What a gloss token reads as: hanzi, pinyin, a short English. */
function glossOf(t: GlossToken) {
  if ('id' in t) {
    const w = WORD_BY_ID.get(t.id)!
    return { zh: w.hanzi, py: w.pinyin, en: shortGloss(w), id: t.id }
  }
  return { ...t, id: undefined }
}

/**
 * A phrase or line word by word: each word, its pinyin and its English, so 用 帮 一下 aren't a mystery.
 * `hide`: words not to repeat (in dialogues, the ones you've learned).
 */
export function WordByWord({ tokens, hide }: { tokens: GlossToken[]; hide?: (zh: string, id?: string) => boolean }) {
  const words = tokens.map(glossOf).filter((g) => !hide?.(g.zh, g.id))
  if (!words.length) return null
  return (
    <div className="word-by-word" aria-label="Word by word">
      {words.map((g, i) => (
        <span key={i} className="wbw">
          <span className="hz" lang="zh-CN">{g.zh}</span>
          <Pinyin text={g.py} />
          <small>{g.en}</small>
        </span>
      ))}
    </div>
  )
}

/** Words in a sentence you haven't learned yet: shown so nothing in it is a mystery, not to learn now. */
export function FreshWords({ words }: { words: Word[] }) {
  return (
    <p className="fresh">
      <span className="fresh-label">Not learned yet</span>
      {words.map((x) => (
        <span key={x.id} className="fresh-word">
          <span className="hz" lang="zh-CN">{x.hanzi}</span> <Pinyin text={x.pinyin} /> {shortGloss(x)}
        </span>
      ))}
    </p>
  )
}

/**
 * What to say from memory. At the word stage it's the word alone (with the sentence's English as
 * context when another word means the same); at the sentence stage, the sentence built around it.
 */
export function SpeakPrompt({ w, stage }: { w: Word; stage: Stage }) {
  const t = target(w, stage)
  if (t.word) {
    return (
      <div className="speak-prompt">
        <p className="prompt-kind">Say the word</p>
        <div className="prompt-en">{w.en}</div>
        {glossClash(w) && <p className="prompt-key">as in “{w.sentence.en}”</p>}
      </div>
    )
  }
  return (
    <div className="speak-prompt">
      <p className="prompt-kind">{w.kind === 'word' ? 'Say this sentence' : 'Say this phrase'}</p>
      <div className="prompt-en">{t.en}</div>
      {w.kind === 'word' && <p className="prompt-key">Use the word for <b>{w.en}</b></p>}
    </div>
  )
}

/** The Chinese answer, with the practised word underlined inside its sentence. */
export function SpokenAnswer({ w, stage }: { w: Word; stage: Stage }) {
  const t = target(w, stage)
  const at = w.kind === 'word' && !t.word ? t.zh.indexOf(w.hanzi) : -1
  return (
    <div className="hz answer-zh" lang="zh-CN">
      {at < 0 ? t.zh : (
        <>{t.zh.slice(0, at)}<mark className="key">{w.hanzi}</mark>{t.zh.slice(at + w.hanzi.length)}</>
      )}
    </div>
  )
}

/** Recent answers as a row of marks: ink for right, an outline for wrong, blank for not yet. */
export function Tally({ recent, of }: { recent: number[]; of: number }) {
  return (
    <div className="tally" aria-hidden="true">
      {Array.from({ length: of }, (_, k) => <i key={k} className={recent[k] === undefined ? '' : recent[k] ? 'hit' : 'miss'} />)}
    </div>
  )
}

export function StepHeader({ title, hint, right }: { title: string; hint?: string; right?: ReactNode }) {
  return (
    <div className="step-header">
      <div>
        <h2>{title}</h2>
        {hint && <p className="hint">{hint}</p>}
      </div>
      {right && <div className="step-count">{right}</div>}
    </div>
  )
}

/**
 * Seconds left to answer, drawn as a ring that drains smoothly (one CSS animation over the
 * whole countdown, frozen while paused). Give it a fresh `key` for each new countdown.
 */
export function Countdown({ value, total, small, paused }: { value: number; total: number; small?: boolean; paused?: boolean }) {
  const r = small ? 15 : 34
  const size = (r + 4) * 2
  // Where the ring starts, fixed at mount: the animation carries it from there to empty.
  const [start] = useState(() => ({ from: 1 - Math.max(0, value) / total, secs: Math.max(0, value) }))
  return (
    <div className={`countdown ${small ? 'small' : ''} ${value > 0 && value <= 3 ? 'last' : ''}`} role="timer" aria-label={`${Math.max(0, value)} seconds`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle className="track" cx={size / 2} cy={size / 2} r={r} />
        <circle className="left" cx={size / 2} cy={size / 2} r={r} pathLength={1} strokeDasharray={1}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ '--from': start.from, '--secs': `${start.secs}s`, animationPlayState: paused ? 'paused' : 'running' } as CSSProperties} />
      </svg>
      <span key={value} className="num">{value > 0 ? value : ''}</span>
    </div>
  )
}

/**
 * Feedback that rises from the buttons: a check drawn in an ink dot with a ring of ink spreading
 * out (right), a quiet "back soon" (missed), or the dot with a label (a streak, an item done).
 */
export function Burst({ n, kind, label }: BurstState) {
  if (n === 0) return null
  return (
    <div key={n} className={`burst ${kind}`} aria-hidden="true">
      {kind === 'again' ? (
        <span className="burst-note"><Icon name="refresh" size={16} />Back in a moment</span>
      ) : (
        <>
          <span className="burst-ring" />
          <span className="burst-dot">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path pathLength={1} d="M5 12.5l4.5 4.5L19 7" />
            </svg>
          </span>
          {label && <span className="burst-label">{label}</span>}
        </>
      )}
    </div>
  )
}

/** Covers the screen while paused; what's underneath stays where you left it. */
export function PauseScreen({ why, time, onResume, onEnd, endLabel }: {
  why: PauseReason; time?: string; onResume: () => void; onEnd: () => void; endLabel: string
}) {
  const note = {
    tap: 'Take your time. Everything stays where you left it.',
    away: 'No taps for a couple of minutes, so it paused. The time you were away doesn’t count.',
    left: 'You left the app, so it paused.',
  }[why]
  return (
    <div className="paused" role="dialog" aria-modal="true" aria-labelledby="paused-title">
      <div className="paused-body">
        <div className="paused-mark" aria-hidden="true"><Icon name="pause" size={30} /></div>
        <h2 id="paused-title">Paused</h2>
        <p className="body">{note}</p>
        {time && <p className="paused-time num">{time}</p>}
      </div>
      <div className="dock">
        <button className="btn primary wide" onClick={onResume} autoFocus>Resume</button>
        <button className="btn ghost wide" onClick={onEnd}>{endLabel}</button>
      </div>
    </div>
  )
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

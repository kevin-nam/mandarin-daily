import { createEmptyCard, fsrs, Rating, State, type Card, type Grade } from 'ts-fsrs'
import { DIALOGUES, PHRASES, WORD_BY_ID, WORDS, type Dialogue, type Stage, type Word } from './data'
import { looksLike } from './lookalike'
import type { Theme } from './theme'

/** `sentence` (read the example sentence, characters only) unlocks once a word's `read` card is Good. */
export type CardKind = 'listen' | 'speak' | 'read' | 'sentence'
/** Cards every item gets when introduced. */
export const KINDS: CardKind[] = ['listen', 'speak', 'read']

export interface AppState {
  version: 1
  cards: Record<string, Card> // key: `${wordId}:${kind}`
  introduced: string[] // word ids, in order introduced
  history: Record<string, DayLog> // by YYYY-MM-DD
  settings: {
    newPerDay: number
    phrasesPerDay: number
    sessionMinutes: number
    audioSpeed: number
    /** Light, dark, or follow the phone (default). */
    theme?: Theme
    /** Notes when you get something right (on unless false). */
    sounds?: boolean
    /** ISO date: don't suggest a faster audio speed before this. */
    speedNudgeAfter?: string
  }
  lastBackup?: string
  /** Items missed in a quick recall: their speak card comes first in the next review. */
  flagged?: Record<string, true>
  /** Tone drill answers per syllable: how often each tone was played, and what you picked when wrong ('3>2'). */
  tones?: {
    seen: Record<string, number>; missed: Record<string, number>; byVoice?: Record<string, [number, number]>
    /** Syllables of two-syllable words, counted apart from single ones (1.37): same shape, same decay. */
    pairs?: { seen: Record<string, number>; missed: Record<string, number> }
    /** Two-syllable step (PAIR_STEPS index) and the last words at it (1 both syllables right, 0 not). */
    pairStep?: { level: number; recent: number[] }
  }
  /** Dialogues you've finished: id → the day you last did it (YYYY-MM-DD). */
  dialogues?: Record<string, string>
  /** Tone ladder: the current level (TONE_LEVELS index) and the last answers at it (1 right, 0 wrong). */
  toneLadder?: { level: number; recent: number[] }
  /**
   * Every graded review: [time (ms), card key, rating 1-4, ms from card shown to answer revealed].
   * Kept so the scheduler can later be fitted to this learner (FSRS needs the review history).
   */
  reviewLog?: [number, string, number, number?][]
  /** Tone drill voices: how many are in use (in TONE_VOICE_ORDER), and the last answers per syllable. */
  toneVoices?: { n: number; recent: number[]; rule?: number }
}

// `newPhrases` and `known` were added later, so older days don't have them.
export interface DayLog {
  reviews: number; newWords: number; newPhrases?: number; known?: number; minutes: number; listened?: number
  /** When the session was finished (ISO), and how many items the quick recall covered. */
  finishedAt?: string; recalled?: number
  /** Items the Speak drill covered today, so another round (Extra practice) picks different ones. */
  drilled?: string[]
  /** The end-of-session reading check of today's new words (1.35): items asked, and missed on the first try. */
  readback?: { n: number; missed: number }
  /** The two-tone warm-up before the tone drill (1.36): which pair ('2-3'), trials and right answers. */
  tonePair?: { pair: string; n: number; right: number }
}

const KEY = 'mandarin-daily:v1'
/**
 * FSRS parameters fitted to this learner, one set per card kind (1.35). Fitted with
 * `scripts/fit-fsrs.py` from the 2026-12-13 backup: 502 cards whose whole history is in the review
 * log (~1,300 reviews, 808 predictions). Against the defaults, on reviews held out by time, prediction
 * error fell for every kind (log loss: listen 0.381 → 0.368, speak 0.342 → 0.324, read 0.580 → 0.578,
 * sentence 0.289 → 0.273; calibration error read 0.091 → 0.057). What changed most is the first
 * interval: a new character read Good was remembered 3 days later only 83% of the time, so read cards
 * now start at ~1 day; spoken words rated Good were remembered 92 of 93 times 3–9 days later. First
 * stabilities are capped at 10 days, past the longest gap the data has seen (the fit wanted 26 for
 * speaking). They replace 1.17's hand-set 85% target for listening, which stood in for this fit:
 * listening now aims for 90% like reading (newer words' listen cards were missed 21% of the time).
 * Speaking single words keeps 85%, now as a time choice (later speak reviews are missed ~9%; 90% there
 * would add ~2 reviews a day). Refit with a newer backup as the log grows.
 */
const FITTED_W: Record<CardKind, number[]> = {
  listen: [0.1174, 1.7244, 10, 10, 6.4122, 0.8213, 3.0237, 0.001, 1.8937, 0.1696, 0.8178, 1.5006, 0.0697, 0.3019, 1.688, 0.6103, 1.8729, 0, 0, 0, 0.1661],
  speak: [2.9444, 10, 10, 10, 6.4146, 0.8448, 3.0328, 0.001, 1.8417, 0.1632, 0.7683, 1.4764, 0.0741, 0.2638, 1.6368, 0.6072, 1.8729, 0, 0, 0, 0.1558],
  read: [0.0557, 0.3477, 1.241, 3.6689, 6.4126, 0.8284, 3.0155, 0.0319, 1.9143, 0.1927, 0.8402, 1.4697, 0.0742, 0.2481, 1.6434, 0.5896, 1.8729, 0, 0, 0, 0.1695],
  sentence: [1.2277, 7.4882, 10, 10, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666, 0.796, 1.4835, 0.0614, 0.2629, 1.6483, 0.6014, 1.8729, 0.5425, 0.0912, 0.0658, 0.1542],
}
// No same-day learning steps: the session itself (Speak drill, Again re-queue) covers same-day practice,
// so every grade schedules whole days. With steps on, graded cards came due again minutes later.
const schedulerWith = (w: number[], retention: number) => fsrs({ w, enable_fuzz: true, request_retention: retention, enable_short_term: false })
const schedulers = Object.fromEntries(
  Object.entries(FITTED_W).map(([kind, w]) => [kind, schedulerWith(w, 0.9)]),
) as Record<CardKind, ReturnType<typeof fsrs>>
const speakWordScheduler = schedulerWith(FITTED_W.speak, 0.85)
const schedulerFor = (key: string) => {
  const kind = key.split(':')[1] as CardKind
  return kind === 'speak' && key.startsWith('w') ? speakWordScheduler : schedulers[kind] ?? schedulers.speak
}

/**
 * Difficulty ceiling. Repeated misses push FSRS difficulty to its 10 maximum, where a correct answer
 * barely grows stability (11 − D is 1), so the card comes back every few days for weeks however well
 * you now know it. Day-13 backup: 24 read cards sat at 9.4–10 with stability under a day (也 们 喂 很 呢
 * 请 吗 叫). Simulated from 也's state, six Goods in a row give intervals of 3,3,3,4,6,8 days at 10 and
 * 3,5,11,23,45,85 at 8; a miss still drops it back.
 */
const MAX_DIFFICULTY = 8

/**
 * The app's day starts at 4 am, not midnight (as in Anki): a session at 00:30, or one that runs past
 * midnight, belongs to the evening it started in. With midnight, a session done "at midnight exactly"
 * counted for the next day (broken streak, a second batch of new words, words due minutes later).
 */
export const DAY_START_HOUR = 4

/** A calendar date as YYYY-MM-DD (no shift: for dates that are already days, like a week's columns). */
export const dateKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** Local midnight of the app day `d` falls in, plus `days`: at 1 am on the 20th, the 19th. */
export function appDate(d = new Date(), days = 0) {
  const s = new Date(+d - DAY_START_HOUR * 3600000)
  return new Date(s.getFullYear(), s.getMonth(), s.getDate() + days)
}

/** The app day as YYYY-MM-DD: the key for history. */
export const today = (d = new Date()) => dateKey(appDate(d))

/** When the app day `days` from `d`'s starts (4 am). */
export function startOfDay(d = new Date(), days = 0) {
  const a = appDate(d, days)
  return new Date(a.getFullYear(), a.getMonth(), a.getDate(), DAY_START_HOUR)
}

function emptyState(): AppState {
  return { version: 1, cards: {}, introduced: [], history: {}, settings: { newPerDay: 5, phrasesPerDay: 2, sessionMinutes: 30, audioSpeed: 0.85 } }
}

/**
 * Dialogues the old fixed unlock counts (words, phrases) had opened. Finished dialogues weren't recorded
 * before 1.16, so for someone already practising, these count as seen long ago: new ones come first.
 */
const OLD_UNLOCK: Record<string, [number, number]> = { d11: [0, 2], d12: [0, 5], d13: [0, 7], d1: [30, 0], d14: [0, 13], d2: [40, 0], d15: [0, 19], d16: [0, 23], d17: [0, 27], d3: [75, 0], d4: [100, 0] }

function mergeDays(a: DayLog, b: DayLog): DayLog {
  const add = (x?: number, y?: number) => (x === undefined && y === undefined ? undefined : (x ?? 0) + (y ?? 0))
  const out: DayLog = {
    reviews: a.reviews + b.reviews, newWords: a.newWords + b.newWords, minutes: a.minutes + b.minutes,
    newPhrases: add(a.newPhrases, b.newPhrases), known: add(a.known, b.known), listened: add(a.listened, b.listened),
    recalled: add(a.recalled, b.recalled), finishedAt: a.finishedAt ?? b.finishedAt,
  }
  for (const k of Object.keys(out) as (keyof DayLog)[]) if (out[k] === undefined) delete out[k]
  return out
}

function revive(s: AppState): AppState {
  s.settings = { ...emptyState().settings, ...s.settings }
  if (!s.dialogues && Object.keys(s.history).length) {
    const words = s.introduced.filter((id) => id.startsWith('w')).length
    const phrases = s.introduced.filter((id) => id.startsWith('p')).length
    s.dialogues = Object.fromEntries(
      Object.entries(OLD_UNLOCK).filter(([, [w, p]]) => words >= w && phrases >= p).map(([id]) => [id, '2000-01-01']),
    )
  }
  // Phrases learned before 1.17 got a read card even when it tested characters never taught. Ones you
  // haven't got Good at go back to waiting for their words (recreated, fresh, by introduce()).
  for (const p of PHRASES) {
    const k = cardKey(p.id, 'read')
    if (s.cards[k] && !phraseReadable(s, p.id) && s.cards[k].stability < 7) delete s.cards[k]
  }
  // Voices added under the pooled rule (1.20) start over under the newest-voice rule.
  // Voices added under an earlier, looser rule start over under the current one (1.29: back to one).
  if (s.toneVoices && s.toneVoices.rule !== 3) s.toneVoices = { n: 1, recent: [], rule: 3 }
  // Before the 4 am day start (1.21), a session finished between midnight and 4 am was logged under the
  // new date. It belongs to the evening before: merged into that day if it has a log (a session that
  // started before midnight was split across both), else moved there. In order, so a chain shifts back:
  // the learner's 18th split over the 18th/19th, then their 19th session logged as the 20th.
  for (const k of Object.keys(s.history).sort()) {
    const cur = s.history[k]
    const f = cur.finishedAt
    if (!f || dateKey(new Date(f)) !== k || new Date(f).getHours() >= DAY_START_HOUR) continue
    const [y, m, d] = k.split('-').map(Number)
    const prev = dateKey(new Date(y, m - 1, d - 1))
    s.history[prev] = s.history[prev] ? mergeDays(s.history[prev], cur) : cur
    delete s.history[k]
  }
  for (const c of Object.values(s.cards)) {
    c.due = new Date(c.due)
    if (c.last_review) c.last_review = new Date(c.last_review)
  }
  // Before 1.23 a card missed and then got right minutes later in the same session was graded twice,
  // and the second grade pushed it out 2–3 days. Bring back any still waiting: due the day after the miss.
  const lastTwo = new Map<string, [number, string, number, number?][]>()
  for (const e of s.reviewLog ?? []) lastTwo.set(e[1], [...(lastTwo.get(e[1]) ?? []), e].slice(-2))
  for (const [k, [a, b]] of lastTwo) {
    const c = s.cards[k]
    if (!c || !b || a[2] !== Rating.Again || b[2] === Rating.Again || b[0] - a[0] > 6 * 3600000) continue
    const back = startOfDay(new Date(a[0]), 1)
    if (c.due > back) c.due = back
  }
  for (const c of Object.values(s.cards)) {
    // Cards graded before learning steps were turned off (1.1): move "due in minutes" to the next day.
    if (c.last_review && c.due < startOfDay(c.last_review, 1)) c.due = startOfDay(c.last_review, 1)
  }
  return s
}

export function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return revive({ ...emptyState(), ...JSON.parse(raw) })
  } catch {
    /* storage unavailable or corrupt */
  }
  return emptyState()
}

export function save(s: AppState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch {
    alert('Could not save progress — export a backup.')
  }
}

export function cardKey(wordId: string, kind: CardKind) {
  return `${wordId}:${kind}`
}

export function parseKey(key: string) {
  const [wordId, kind] = key.split(':')
  return { wordId, kind: kind as CardKind }
}

/**
 * Introduce a word: create its three cards, first due tomorrow. Today's
 * lesson and Speak drill already cover it; the first real review comes after a night's sleep.
 */
export function introduce(s: AppState, wordId: string, now = new Date()) {
  if (s.introduced.includes(wordId)) return
  s.introduced.push(wordId)
  for (const k of KINDS) {
    if (k === 'read' && !phraseReadable(s, wordId)) continue // waits for the words inside it
    s.cards[cardKey(wordId, k)] = { ...createEmptyCard(now), due: startOfDay(now, 1) }
  }
  // A new word may be the last one a phrase was waiting for.
  for (const p of PHRASES) {
    if (s.introduced.includes(p.id) && !s.cards[cardKey(p.id, 'read')] && phraseReadable(s, p.id)) {
      s.cards[cardKey(p.id, 'read')] = { ...createEmptyCard(now), due: startOfDay(now, 1) }
    }
  }
}

/**
 * A phrase is read (characters only) once you know the HSK 1 words in it, so reading it means reading,
 * not recognising a shape full of characters never taught (懂 慢 意思). Words are always readable.
 */
export function phraseReadable(s: AppState, id: string) {
  const words = WORD_BY_ID.get(id)?.words
  return !words || words.every((w) => s.introduced.includes(w))
}

/**
 * The card as FSRS should see it at `now`: days since the last review counted in app days (4 am to
 * 4 am, local), not UTC dates. ts-fsrs counts elapsed days by UTC calendar date, and the learner's
 * evening sessions fall around UTC midnight (19:00 in New York), so a day's gap could count as 0 days
 * (no stability gain, as if reviewed twice the same day) or 2 (too much). 44 gaps in the day-20 log:
 * all counted one day too many. Moving last_review to the same clock time `n` app days back makes
 * ts-fsrs count exactly `n`.
 */
function asSeenAt(c: Card, now: Date): Card {
  if (!c.last_review || c.reps === 0) return c
  const days = Math.round((+appDate(now) - +appDate(c.last_review)) / 86400000)
  return { ...c, last_review: new Date(+now - Math.max(0, days) * 86400000) }
}

export function grade(s: AppState, key: string, rating: Grade, now = new Date(), thinkMs?: number) {
  const prev = asSeenAt(s.cards[key], now)
  ;(s.reviewLog ??= []).push(thinkMs === undefined ? [+now, key, rating] : [+now, key, rating, Math.round(thinkMs)])
  const card = schedulerFor(key)
    .next({ ...prev, difficulty: Math.min(prev.difficulty, MAX_DIFFICULTY) }, now, rating).card
  card.difficulty = Math.min(card.difficulty, MAX_DIFFICULTY)
  s.cards[key] = card
  if (key.endsWith(':speak') && s.flagged) delete s.flagged[parseKey(key).wordId]
  // Reading a word on its own reliably unlocks reading its whole sentence, characters only.
  const { wordId, kind } = parseKey(key)
  const sentence = cardKey(wordId, 'sentence')
  if (kind === 'read' && WORD_BY_ID.get(wordId)?.kind === 'word' && level(s.cards[key]) >= 3 && !s.cards[sentence]) {
    s.cards[sentence] = { ...createEmptyCard(now), due: startOfDay(now, 1) }
  }
}

/** Items with a card reviewed since `since`. */
function reviewedSince(s: AppState, since: Date) {
  return new Set(Object.entries(s.cards).filter(([, c]) => c.last_review && c.last_review >= since).map(([k]) => parseKey(k).wordId))
}

/**
 * Which of an item's due cards goes today (lowest first): a never-reviewed read card, a speak card
 * flagged in the quick recall, other never-reviewed cards (sentence, speaking, listening), then
 * the one you're most likely to have forgotten. Before 1.23 the most overdue went first, ties in card
 * order, so a new word's listen card came first, then speak, and its read card only on the third day:
 * first read reviews were missed 21 of 36 times (listen 1, speak 1).
 */
const NEW_ORDER: CardKind[] = ['read', 'sentence', 'speak', 'listen']
function siblingRank(s: AppState, key: string, now: Date) {
  const { wordId, kind } = parseKey(key)
  const r = recallChance(s.cards[key], now, key)
  // A new word missed in the quick recall still reads first (its first read review is the one most
  // often missed); its flagged speak card goes the next day, still first in the queue.
  if (r === null && kind === 'read') return -20
  if (kind === 'speak' && s.flagged?.[wordId]) return -10
  return r === null ? -5 + NEW_ORDER.indexOf(kind) * 0.1 : r
}

/**
 * Keys of cards due today, most overdue first. Cards for items removed from the content are skipped.
 * - Due any time today counts: due times carry the hour of the last review, so cards used to turn
 *   due during the day, after the session ("Continue session" instead of done).
 * - One card per item a day (siblings wait, as Anki buries them): 也's listen card shows its meaning
 *   and character, so its read card right after tests nothing. Which sibling goes: siblingRank. A held
 *   back card's recall chance keeps falling, so siblings take turns.
 */
export function dueKeys(s: AppState, now = new Date(), siblingGapHours?: number) {
  // With a gap (Clear reviews), a held-back card is free once its item's last review is that long ago.
  const since = siblingGapHours === undefined ? startOfDay(now) : new Date(Math.max(+startOfDay(now), +now - siblingGapHours * 3600000))
  const done = reviewedSince(s, since)
  const cutoff = startOfDay(now, 1)
  const due = Object.entries(s.cards)
    .filter(([k, c]) => c.due < cutoff && WORD_BY_ID.has(parseKey(k).wordId) && !done.has(parseKey(k).wordId))
    .sort((a, b) => siblingRank(s, a[0], now) - siblingRank(s, b[0], now))
  const picked = new Set<string>()
  return due.filter(([k]) => !picked.has(parseKey(k).wordId) && !!picked.add(parseKey(k).wordId))
    .sort((a, b) => +a[1].due - +b[1].due)
    .map(([k]) => k)
}

/**
 * Clear reviews takes cards held back today (one card per word a day) once SIBLING_GAP_HOURS have
 * passed since another card of the word: right after seeing a word, its other cards are answered from
 * short-term memory (easy, and FSRS then spaces them too far), but that fades over hours. Day 21: 39
 * cards held back, 46 more expected the next day, building up faster than sessions cleared them.
 */
export const SIBLING_GAP_HOURS = 3

/** Cards held back today that aren't free yet, and when the first of them will be. */
export function heldBack(s: AppState, now = new Date()) {
  const free = new Set(dueKeys(s, now, SIBLING_GAP_HOURS).map((k) => parseKey(k).wordId))
  const last = new Map<string, number>()
  for (const [k, c] of Object.entries(s.cards)) {
    if (!c.last_review || c.last_review < startOfDay(now)) continue
    const id = parseKey(k).wordId
    last.set(id, Math.max(last.get(id) ?? 0, +c.last_review))
  }
  const cutoff = startOfDay(now, 1)
  const waiting = Object.entries(s.cards).filter(([k, c]) => {
    const id = parseKey(k).wordId
    return c.due < cutoff && last.has(id) && !free.has(id) && WORD_BY_ID.has(id)
  })
  const items = new Set(waiting.map(([k]) => parseKey(k).wordId))
  const at = Math.min(...[...items].map((id) => last.get(id)! + SIBLING_GAP_HOURS * 3600000))
  return { items: items.size, at: items.size && at < +cutoff ? new Date(at) : undefined }
}

/** Mark an item you already understand: its listen card jumps ahead, speak and read still get tested. */
export function markKnown(s: AppState, wordId: string, now = new Date()) {
  introduce(s, wordId, now)
  grade(s, cardKey(wordId, 'listen'), Rating.Easy, now)
}

/** Of the next unseen words in teaching order, how far ahead the picker may look. */
const PICK_WINDOW = 8
/**
 * At most this many new words from one topic (unit) a day. Words of one meaning group learned together
 * interfere (Tinkham 1993, Waring 1997): day 26, a week's reading misses were mostly the family words
 * taught in one batch (爸爸 妈妈 弟弟 妹妹 儿子 孩子 老师), and next came 昨天 今年 去年 明年.
 * The rest of the day's words come from the next topic, so two topics run side by side.
 */
const PER_UNIT = 2
/** Words in a new word's sentence you may not know yet (glossed in the lesson), as in the build. */
const MAX_UNKNOWN = 1

/**
 * Next unseen words and phrases, skipping ids in `exclude`. Words follow the teaching order, but
 * each pick is the earliest of the next few whose sentence has the fewest words you haven't learned
 * (counting today's earlier picks as learned), so a new word arrives in a sentence you can follow,
 * whatever you've marked as known along the way. A word that looks like one already picked today
 * (他 and 也) counts as one more unknown, so look-alikes land on different days.
 */
export function nextNewItems(s: AppState, words: number, phrases: number, exclude: string[] = []) {
  const known = new Set([...s.introduced, ...exclude])
  const pool = WORDS.filter((w) => !known.has(w.id))
  const picked: Word[] = []
  const unknown = (w: Word) => w.parts.filter((p) => !known.has(p)).length + (picked.some((x) => looksLike(x, w)) ? 1 : 0)
  // Words of a topic picked today, counting any already learned today.
  const perUnit = new Map<string, number>()
  for (const id of [...introducedToday(s), ...exclude]) {
    const w = WORD_BY_ID.get(id)
    if (w?.kind === 'word') perUnit.set(w.unit, (perUnit.get(w.unit) ?? 0) + 1)
  }
  const roomIn = (w: Word) => (perUnit.get(w.unit) ?? 0) < PER_UNIT
  while (picked.length < words && pool.length) {
    // The earliest of the next few with the fewest unknowns, from a topic with room today...
    let best = -1
    for (let i = 0; i < Math.min(PICK_WINDOW, pool.length); i++) {
      if (roomIn(pool[i]) && (best < 0 || unknown(pool[i]) < unknown(pool[best]))) best = i
    }
    // ...else the first word further on from a topic with room whose sentence you can still follow...
    if (best < 0 || unknown(pool[best]) > MAX_UNKNOWN) {
      const further = pool.findIndex((w, i) => i >= PICK_WINDOW && roomIn(w) && unknown(w) <= MAX_UNKNOWN)
      if (further >= 0 && (best < 0 || unknown(pool[further]) < unknown(pool[best]))) best = further
    }
    // ...else as before, topic or not, if that gives a sentence you can follow better.
    if (best < 0 || unknown(pool[best]) > MAX_UNKNOWN) {
      let plain = 0
      for (let i = 1; i < Math.min(PICK_WINDOW, pool.length) && unknown(pool[plain]) > 0; i++) {
        if (unknown(pool[i]) < unknown(pool[plain])) plain = i
      }
      if (best < 0 || unknown(pool[plain]) < unknown(pool[best])) best = plain
    }
    const [w] = pool.splice(best, 1)
    picked.push(w)
    known.add(w.id)
    perUnit.set(w.unit, (perUnit.get(w.unit) ?? 0) + 1)
  }
  return [...picked, ...PHRASES.filter((p) => !known.has(p.id)).slice(0, phrases)]
}

/** Words in an item's sentence you haven't learned yet (the lesson glosses them). */
export function untaughtIn(s: AppState, w: Word) {
  return w.parts.filter((p) => !s.introduced.includes(p)).map((p) => WORD_BY_ID.get(p)).filter((x): x is Word => !!x)
}

/**
 * Say the word on its own until its speak card is Good (a week's stability), then its sentence.
 * Learning a word and building a sentence around it are two jobs; doing both at once was too much.
 */
export function speakStage(s: AppState, wordId: string): Stage {
  return level(s.cards[cardKey(wordId, 'speak')]) >= 3 ? 'sentence' : 'word'
}

/** Lowest chance of recall first: never-reviewed cards, then the ones you're most likely to have forgotten. */
export function byRisk(s: AppState, keys: string[], now = new Date()) {
  const risk = (k: string) => recallChance(s.cards[k], now, k) ?? 0
  return [...keys].sort((a, b) => risk(a) - risk(b))
}

/**
 * New words and phrases allowed right now. Cut back when reviews are carried over
 * from earlier days (missed days, or more than the review cap): reviewing beats adding.
 */
/**
 * Reviews carried over from earlier days. Only reviewed cards count: a never-reviewed card waiting a
 * day isn't a sign of falling behind. Nor is a sibling held back because another card of its item was
 * reviewed since yesterday.
 */
export function carriedOver(s: AppState, now = new Date()) {
  const recent = reviewedSince(s, startOfDay(now, -1))
  return Object.entries(s.cards).filter(
    ([k, c]) => c.reps > 0 && c.due < startOfDay(now) && WORD_BY_ID.has(parseKey(k).wordId) && !recent.has(parseKey(k).wordId),
  ).length
}

export function newQuota(s: AppState, now = new Date()) {
  const behind = carriedOver(s, now)
  const scale = behind > 30 ? 0 : behind > 10 ? 0.5 : 1
  return {
    words: Math.ceil(Math.max(0, s.settings.newPerDay - newDoneToday(s)) * scale),
    phrases: Math.ceil(Math.max(0, s.settings.phrasesPerDay - phrasesDoneToday(s)) * scale),
    paused: scale < 1,
  }
}

export function newDoneToday(s: AppState) {
  return s.history[today()]?.newWords ?? 0
}

export function phrasesDoneToday(s: AppState) {
  return s.history[today()]?.newPhrases ?? 0
}

export function wordsLearned(s: AppState) {
  return s.introduced.filter((id) => id.startsWith('w')).length
}

export function phrasesLearned(s: AppState) {
  return s.introduced.filter((id) => id.startsWith('p')).length
}

export function logDay(s: AppState, patch: Partial<DayLog>) {
  const d = (s.history[today()] ??= { reviews: 0, newWords: 0, minutes: 0 })
  d.reviews += patch.reviews ?? 0
  d.newWords += patch.newWords ?? 0
  d.newPhrases = (d.newPhrases ?? 0) + (patch.newPhrases ?? 0)
  d.known = (d.known ?? 0) + (patch.known ?? 0)
  d.minutes += patch.minutes ?? 0
  if (patch.listened) d.listened = (d.listened ?? 0) + patch.listened
  if (patch.recalled) d.recalled = (d.recalled ?? 0) + patch.recalled
  if (patch.tonePair) {
    const t = (d.tonePair ??= { pair: patch.tonePair.pair, n: 0, right: 0 })
    t.pair = patch.tonePair.pair
    t.n += patch.tonePair.n
    t.right += patch.tonePair.right
  }
  if (patch.readback) {
    const r = (d.readback ??= { n: 0, missed: 0 })
    r.n += patch.readback.n
    r.missed += patch.readback.missed
  }
  if (patch.finishedAt && !d.finishedAt) d.finishedAt = patch.finishedAt // the first finish; extra practice doesn't move it
}

/** Items introduced today: their cards are new, first due tomorrow, not yet reviewed. */
export function introducedToday(s: AppState, now = new Date()) {
  const tomorrow = +startOfDay(now, 1)
  return s.introduced.filter((id) => {
    const c = s.cards[cardKey(id, 'speak')]
    return c && c.reps === 0 && +c.due === tomorrow && WORD_BY_ID.has(id)
  })
}

/** Items missed (Again) in today's reviews, from the review log: read and sentence cards, and the rest. */
export function missedToday(s: AppState, now = new Date()) {
  const from = +startOfDay(now)
  const reads = new Set<string>()
  const says = new Set<string>()
  for (const [t, key, r] of s.reviewLog ?? []) {
    if (t < from || r !== Rating.Again) continue
    const { wordId, kind } = parseKey(key)
    ;(kind === 'read' || kind === 'sentence' ? reads : says).add(wordId)
  }
  return { reads: [...reads], says: [...says] }
}

export function recordDrilled(s: AppState, ids: string[]) {
  const d = (s.history[today()] ??= { reviews: 0, newWords: 0, minutes: 0 })
  d.drilled = [...new Set([...(d.drilled ?? []), ...ids])]
}

/** Old answers fade: past this many per tone, all counts are halved so recent sessions weigh most. */
const TONE_WINDOW = 60

type ToneCounts = { seen: Record<string, number>; missed: Record<string, number> }

function countTones(t: ToneCounts, heard: number[], picked: number[]) {
  heard.forEach((h, i) => {
    t.seen[h] = (t.seen[h] ?? 0) + 1
    if (picked[i] !== h) t.missed[`${h}>${picked[i]}`] = (t.missed[`${h}>${picked[i]}`] ?? 0) + 1
    if (t.seen[h] > TONE_WINDOW) {
      for (const k in t.seen) t.seen[k] /= 2
      for (const k in t.missed) t.missed[k] /= 2
    }
  })
}

/** Single syllables (ladder and the drill's one-syllable items). Two-syllable words: recordPairTones. */
export function recordTones(s: AppState, heard: number[], picked: number[]) {
  countTones((s.tones ??= { seen: {}, missed: {} }), heard, picked)
}

/** Error rate per tone (index 1-4), starting from an even 25% guess until there are answers. */
export function toneErrors(s: AppState, which: 'single' | 'pair' = 'single') {
  const t = which === 'pair' ? s.tones?.pairs : s.tones
  const err = [0, 0, 0, 0, 0]
  for (let h = 1; h <= 4; h++) {
    let miss = 0
    for (let p = 1; p <= 4; p++) miss += t?.missed[`${h}>${p}`] ?? 0
    err[h] = (miss + 1) / ((t?.seen[h] ?? 0) + 4)
  }
  return err
}

/**
 * Two-syllable words, eased in by tone (1.37). The learner: "it becomes way harder when it is two
 * syllables". Before, every combination came at once (93 words, 15 combinations) as soon as single
 * tones passed the ladder, and how many came depended on single-tone accuracy only. Now they start
 * with 1st and 4th (high level, falling: the most distinct, 41 words), add 3rd, then 2nd, the pair
 * most mixed up (2nd heard as 3rd was the top single-tone mix-up in the 2026-12-13 backup). Buttons
 * offer only the step's tones, as the ladder does. 15 of the last 20 words right (both syllables)
 * moves you up.
 */
export const PAIR_STEPS = [[1, 4], [1, 3, 4], [1, 2, 3, 4]]
export const PAIR_WINDOW = 20
export const PAIR_PASS = 0.75

export const pairLevel = (s: AppState) => Math.min(s.tones?.pairStep?.level ?? 0, PAIR_STEPS.length - 1)

/** "1st and 4th", "1st, 3rd and 4th", "all four tones". */
export function pairStepName(level: number) {
  const tones = PAIR_STEPS[Math.min(level, PAIR_STEPS.length - 1)]
  if (tones.length === 4) return 'all four tones'
  const names = tones.map((t) => TONE_NAMES[t - 1])
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
}

/** The two-syllable step after one word, and whether it moved you up. */
export function pairStepAfter(step: { level: number; recent: number[] } | undefined, ok: boolean) {
  const l = step ?? { level: 0, recent: [] }
  if (l.level >= PAIR_STEPS.length - 1) return { step: l, up: false }
  const recent = [...l.recent, ok ? 1 : 0].slice(-PAIR_WINDOW)
  const up = recent.length >= PAIR_WINDOW && recent.reduce((a, b) => a + b, 0) / PAIR_WINDOW >= PAIR_PASS
  return { step: up ? { level: l.level + 1, recent: [] } : { level: l.level, recent }, up }
}

export function recordPairTones(s: AppState, heard: number[], picked: number[]) {
  const t = (s.tones ??= { seen: {}, missed: {} })
  countTones((t.pairs ??= { seen: {}, missed: {} }), heard, picked)
  t.pairStep = pairStepAfter(t.pairStep, heard.every((h, i) => picked[i] === h)).step
}

/** Share of two-syllable syllables right lately, or undefined before 20 of them. */
export function pairAccuracy(s: AppState) {
  const p = s.tones?.pairs
  const seen = Object.values(p?.seen ?? {}).reduce((a, b) => a + b, 0)
  if (!p || seen < 20) return undefined
  return 1 - Object.values(p.missed).reduce((a, b) => a + b, 0) / seen
}

/** The tone you miss most and what you most often hear it as, once there's enough to say. */
export function toneFocus(s: AppState): { tone: number; as: number } | undefined {
  const seen = Object.values(s.tones?.seen ?? {}).reduce((a, b) => a + b, 0)
  if (seen < 20) return undefined
  const err = toneErrors(s)
  const tone = [1, 2, 3, 4].reduce((a, b) => (err[b] > err[a] ? b : a))
  if (err[tone] < 0.15) return undefined
  const as = [1, 2, 3, 4].filter((p) => p !== tone)
    .reduce((a, b) => ((s.tones!.missed[`${tone}>${b}`] ?? 0) > (s.tones!.missed[`${tone}>${a}`] ?? 0) ? b : a))
  return { tone, as }
}

/**
 * The two tones you mix up most, for the warm-up before the tone drill (1.36): each pair scored by
 * how often you hear one as the other, relative to how often each is played (missed a>b / seen a +
 * missed b>a / seen b), from the same decayed counts as toneErrors. 2026-12-13 backup: 2nd/3rd 36%
 * (mostly 2nd heard as 3rd), 1st/4th 29%. Undefined until there are answers enough, or when no pair
 * is mixed up more than 15% of the time.
 */
export function confusedPair(s: AppState): [number, number] | undefined {
  const t = s.tones
  if (!t || Object.values(t.seen).reduce((a, b) => a + b, 0) < 40) return undefined
  const rate = (a: number, b: number) => (t.missed[`${a}>${b}`] ?? 0) / Math.max(1, t.seen[a] ?? 0)
  let best: [number, number] | undefined
  let top = 0.15
  for (let a = 1; a <= 4; a++) for (let b = a + 1; b <= 4; b++) {
    const r = rate(a, b) + rate(b, a)
    if (r > top) { top = r; best = [a, b] }
  }
  return best
}

/** How much of a dialogue you know: the share of its characters covered by words and phrases you've learned. */
export function dialogueCoverage(d: Dialogue, known: Set<string>) {
  return d.cover.filter((ids) => ids.some((id) => known.has(id))).length / d.cover.length
}

/**
 * A dialogue opens once you know this much of it. Lower than for reading on your own: you hear it
 * first, and the English is there (behind a toggle while reading along, under each line after).
 */
export const DIALOGUE_OPEN = 0.7

/**
 * Today's dialogue: one you haven't done yet if any is open (the one you know most of first), else
 * the one you did longest ago, so none comes back until the others have had their turn. With none open
 * yet (day 1), the one you know most of.
 */
export function pickDialogue(s: AppState) {
  const known = new Set(s.introduced)
  const scored = DIALOGUES.map((d) => ({ d, c: dialogueCoverage(d, known) })).sort((a, b) => b.c - a.c)
  const open = scored.filter((x) => x.c >= DIALOGUE_OPEN)
  if (open.length === 0) return scored[0].d
  const done = s.dialogues ?? {}
  const fresh = open.find((x) => !done[x.d.id])
  if (fresh) return fresh.d
  return open.reduce((a, b) => (done[b.d.id] < done[a.d.id] ? b : a)).d
}

export function recordDialogue(s: AppState, id: string) {
  ;(s.dialogues ??= {})[id] = today()
}

/**
 * Tone ladder. Picking 1 of 4 tones stayed near chance (39% right after 8 days; 25% is guessing),
 * so tones are learned two at a time, most distinct pairs first, then all four, then two-syllable
 * words (level TONE_LEVELS.length: the mixed drill). Identification with feedback and many trials
 * is how tone perception training works.
 */
export const TONE_LEVELS = [[1, 3], [2, 4], [1, 4], [2, 3], [1, 2], [3, 4], [1, 2, 3, 4]]
/** Move up after this share right over the last LADDER_WINDOW answers at a level. */
export const LADDER_WINDOW = 20
export const LADDER_PASS = 0.8

export const TONE_NAMES = ['1st', '2nd', '3rd', '4th']
/** What a ladder level drills: "1st vs 3rd", "all four tones", or past the ladder, two-syllable words. */
export function ladderName(level: number) {
  if (level >= TONE_LEVELS.length) return 'two-syllable words'
  return TONE_LEVELS[level].length > 2 ? 'all four tones' : TONE_LEVELS[level].map((t) => TONE_NAMES[t - 1]).join(' vs ')
}
/** Answers at the current level (the last LADDER_WINDOW), 1 right, 0 wrong. */
export function ladderRecent(s: AppState) {
  return s.toneLadder?.level === toneLevel(s) ? s.toneLadder.recent : []
}

export function toneLevel(s: AppState) {
  return Math.min(s.toneLadder?.level ?? 0, TONE_LEVELS.length)
}

/** The ladder after one answer, and whether it moved you up a level. */
export function ladderStep(ladder: AppState['toneLadder'], ok: boolean) {
  const l = ladder ?? { level: 0, recent: [] }
  if (l.level >= TONE_LEVELS.length) return { ladder: l, up: false }
  const recent = [...l.recent, ok ? 1 : 0].slice(-LADDER_WINDOW)
  const up = recent.length >= LADDER_WINDOW && recent.reduce((a, b) => a + b, 0) / LADDER_WINDOW >= LADDER_PASS
  return { ladder: up ? { level: l.level + 1, recent: [] } : { level: l.level, recent }, up }
}

export function recordLadder(s: AppState, ok: boolean) {
  s.toneLadder = ladderStep(s.toneLadder, ok).ladder
}

/**
 * Tone drill voices, clearest first: measured from the clips' pitch, Xiaoxiao's tones match the
 * textbook shapes 96% of the time, Xiaoyi's are squashed (71%), the two male voices less clear still.
 * Many voices help tones carry over to new speakers, but learners who find tones hard do better
 * starting with one clear voice (Perrachione et al. 2011). So the drill starts with one and adds the
 * next once you get VOICE_PASS of your last VOICE_WINDOW syllables right, and drops the newest again
 * if you get under VOICE_DROP of it. 1.29: was 75% of 20 with no way back; day 26, a second voice
 * came in on a lucky run at ~61% with the first and then went 43%, pulling the drill down.
 */
export const TONE_VOICE_ORDER = [0, 1, 2, 3]
export const VOICE_WINDOW = 30
export const VOICE_PASS = 0.8
export const VOICE_DROP = 0.5
export const toneVoicesInUse = (s: AppState) => TONE_VOICE_ORDER.slice(0, s.toneVoices?.n ?? 1)

/**
 * Record mixed-drill syllables (1 right, 0 wrong). Only the newest voice's count: with all voices
 * pooled, ~67% accuracy passed 75% windows by chance and all four voices were in within ~100
 * syllables (day 20). Adds the next voice when the newest passes; returns true if it did.
 */
export function recordVoiceAnswers(s: AppState, voice: number, results: number[]) {
  const v = (s.toneVoices ??= { n: 1, recent: [], rule: 3 })
  if (voice !== TONE_VOICE_ORDER[v.n - 1]) return false
  v.recent = [...v.recent, ...results].slice(-VOICE_WINDOW)
  if (v.recent.length < VOICE_WINDOW) return false
  const share = v.recent.reduce((a, b) => a + b, 0) / VOICE_WINDOW
  if (v.n < TONE_VOICE_ORDER.length && share >= VOICE_PASS) {
    v.n++
    v.recent = []
    return true
  }
  if (v.n > 1 && share < VOICE_DROP) {
    v.n--
    v.recent = []
  }
  return false
}

/** Per voice: syllables heard and missed in the tone drills, to see which voices are hard. */
export function recordVoiceTones(s: AppState, voice: number, heard: number[], picked: number[]) {
  const t = (s.tones ??= { seen: {}, missed: {} })
  const by = (t.byVoice ??= {})
  const c = (by[voice] ??= [0, 0])
  heard.forEach((h, i) => { c[0]++; if (picked[i] !== h) c[1]++ })
}

/** Share of single tones right lately (from the decayed per-tone error rates). */
export const toneAccuracy = (s: AppState) => { const e = toneErrors(s); return 1 - (e[1] + e[2] + e[3] + e[4]) / 4 }

/** How often you've missed reading an item. */
export const readLapses = (s: AppState, id: string) => s.cards[cardKey(id, 'read')]?.lapses ?? 0

/** Read cards missed this often that still aren't Good: they come back in every Speak drill. */
const TRICKY_LAPSES = 4
export function trickyReads(s: AppState) {
  const lapses = (id: string) => s.cards[cardKey(id, 'read')]?.lapses ?? 0
  return s.introduced
    .filter((id) => lapses(id) >= TRICKY_LAPSES && level(s.cards[cardKey(id, 'read')]) < 3 && WORD_BY_ID.has(id))
    .sort((a, b) => lapses(b) - lapses(a)) // most missed first
}

/** Older items with the weakest speaking memory (lowest stability, under a week). */
export function weakestItems(s: AppState, n: number, exclude: string[] = []) {
  return s.introduced
    .filter((id) => !exclude.includes(id) && WORD_BY_ID.has(id))
    .map((id) => ({ id, c: s.cards[cardKey(id, 'speak')] }))
    .filter(({ c }) => c && c.reps > 0 && c.stability < 7)
    .sort((a, b) => a.c.stability - b.c.stability)
    .slice(0, n)
    .map(({ id }) => id)
}

/**
 * A miss in the quick recall: the item's speak card comes first in the next review, and no later
 * than tomorrow. The recall itself is never graded, so it can't inflate the schedule.
 */
export function flagMissed(s: AppState, id: string, now = new Date()) {
  ;(s.flagged ??= {})[id] = true
  const c = s.cards[cardKey(id, 'speak')]
  if (c && +c.due > +startOfDay(now, 1)) c.due = startOfDay(now, 1)
}

/** Items in the order they were introduced, placed on their day from the day log's new + known counts. */
export function itemsByDay(s: AppState): Record<string, string[]> {
  const keys = Object.keys(s.history).sort()
  const counts = keys.map((k) => s.history[k].newWords + (s.history[k].newPhrases ?? 0) + (s.history[k].known ?? 0))
  // Anything the log can't place (older data) counts as the first day.
  if (keys.length) counts[0] += Math.max(0, s.introduced.length - counts.reduce((a, b) => a + b, 0))
  let i = 0
  return Object.fromEntries(keys.map((k, j) => [k, s.introduced.slice(i, (i += counts[j]))]))
}

export function streak(s: AppState) {
  let n = 0
  const d = new Date()
  if (!s.history[today(d)]) d.setDate(d.getDate() - 1) // today not done yet doesn't break streak
  while (s.history[today(d)]) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}

/** Longest run of consecutive practice days. */
export function bestStreak(s: AppState) {
  let best = 0
  let run = 0
  let prev: Date | undefined
  for (const k of Object.keys(s.history).sort()) {
    const d = new Date(`${k}T12:00:00`)
    run = prev && Math.round((+d - +prev) / 86400000) === 1 ? run + 1 : 1
    best = Math.max(best, run)
    prev = d
  }
  return best
}

/** How well a card is known, from FSRS stability (roughly: days until recall drops to 90%). */
export const LEVELS = ['Not tested', 'Learning', 'Getting there', 'Good', 'Strong'] as const
export type Level = 0 | 1 | 2 | 3 | 4

export function level(c: Card | undefined): Level {
  if (!c || c.reps === 0) return 0
  if (c.state === State.Learning || c.state === State.Relearning || c.stability < 2) return 1
  if (c.stability < 7) return 2
  if (c.stability < 30) return 3
  return 4
}

/**
 * A faster audio speed (next 5% step) once listening is solid: at least 20 listen
 * cards reviewed and 70% of them Good or Strong. Null if no suggestion right now.
 */
export function speedSuggestion(s: AppState, now = new Date()) {
  const speed = s.settings.audioSpeed
  if (speed >= 1 || (s.settings.speedNudgeAfter && now < new Date(s.settings.speedNudgeAfter))) return null
  const tested = s.introduced.map((id) => s.cards[cardKey(id, 'listen')]).filter((c) => c && c.reps > 0)
  // Hardly ever missed over many reviews (day 13: 2 of 180): small steps waste weeks, go to normal speed.
  // Checked first: with 5 new words a day, many listen cards are always too young to count as Good.
  const reps = tested.reduce((a, c) => a + c.reps, 0)
  if (reps >= 100 && tested.reduce((a, c) => a + c.lapses, 0) / reps < 0.03) return 1
  if (tested.length < 20 || tested.filter((c) => level(c) >= 3).length / tested.length < 0.7) return null
  return Math.min(1, Math.round((speed + 0.05) * 100) / 100)
}

/** Estimated chance you'd recall it right now, 0–1 (null if never reviewed). */
export function recallChance(c: Card | undefined, now = new Date(), key = ':speak') {
  if (!c || c.reps === 0) return null
  return schedulerFor(key).get_retrievability(asSeenAt(c, now), now, false)
}

/** Resolves true once the backup was handed off (share sheet completed or download started), false if cancelled. */
export async function exportState(s: AppState): Promise<boolean> {
  const blob = new Blob([JSON.stringify(s)], { type: 'application/json' })
  const file = new File([blob], `mandarin-backup-${today()}.json`, { type: 'application/json' })
  // iOS: share sheet lets you "Save to Files"
  if (navigator.canShare?.({ files: [file] })) {
    return navigator.share({ files: [file] }).then(() => true, () => false)
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = file.name
  a.click()
  return true
}

export async function importState(file: File): Promise<AppState> {
  const parsed = JSON.parse(await file.text())
  if (parsed?.version !== 1 || typeof parsed.cards !== 'object') throw new Error('Not a valid backup file')
  return revive({ ...emptyState(), ...parsed })
}

export { Rating }

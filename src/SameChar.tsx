import { WORD_BY_ID, shortGloss, type Word } from './data'
import { cardKey, level, type AppState } from './store'
import { Pinyin } from './Pinyin'

const isHan = (c: string) => /\p{Script=Han}/u.test(c)
const MAX = 3

/**
 * Words you've studied that share a character with this one, the best-read first: 子 in 孩子 links
 * to 儿子, 天 in 昨天 to 今天. A new character gets something you already read to hang on to, instead
 * of standing alone (1.35: a new word's first read review was missed
 * about half the time in the 2026-12-13 backup).
 */
function sameCharWords(w: Word, state: AppState): Word[] {
  const chars = new Set([...w.hanzi].filter(isHan))
  if (chars.size === 0) return []
  const readLevel = (x: Word) => level(state.cards[cardKey(x.id, 'read')])
  return state.introduced
    .filter((id) => id !== w.id)
    .map((id) => WORD_BY_ID.get(id))
    .filter((x): x is Word => !!x && x.kind === 'word' && [...x.hanzi].some((c) => chars.has(c)))
    .sort((a, b) => readLevel(b) - readLevel(a))
    .slice(0, MAX)
}

export function SameChar({ w, state }: { w: Word; state: AppState }) {
  const words = sameCharWords(w, state)
  if (words.length === 0) return null
  const chars = new Set([...w.hanzi])
  return (
    <section className="lookalikes samechar">
      <h3>Same character in</h3>
      <ul>
        {words.map((x) => (
          <li key={x.id}>
            <span className="hz lk-char" lang="zh-CN">
              {[...x.hanzi].map((c, i) => (chars.has(c) ? <b key={i}>{c}</b> : <span key={i} className="other">{c}</span>))}
            </span>
            <span className="lk-text"><span><Pinyin text={x.pinyin} /> · {shortGloss(x)}</span></span>
          </li>
        ))}
      </ul>
    </section>
  )
}

import { syllables } from './syllables'

/**
 * Pinyin coloured by tone (1 red, 2 orange, 3 green, 4 blue, neutral grey: the Pleco convention),
 * so each syllable's tone is seen as well as heard.
 */
export function Pinyin({ text, className = '' }: { text: string; className?: string }) {
  return (
    <span className={`py ${className}`}>
      {syllables(text).map((p, i) => (p.t === null ? p.s : <span key={i} className={`t${p.t}`}>{p.s}</span>))}
    </span>
  )
}

/** The pitch shape of a tone on a 5-level scale (Chao numbers): 55, 35, 214, 51. */
const CONTOURS = ['M3 6 H29', 'M3 16 L29 5', 'M3 12 Q11 22 17 21 T29 9', 'M3 5 L29 21']

/**
 * The half third tone (21): a 3rd tone before another syllable stays low and doesn't rise (好吃 hǎochī).
 * Only a 3rd at the end of a word, or alone, dips and comes back up (1.37).
 */
const LOW_THIRD = 'M3 16 Q14 22 29 21'

export function ToneContour({ tone, low = false }: { tone: number; low?: boolean }) {
  return (
    <svg className={`contour t${tone}`} width="32" height="26" viewBox="0 0 32 26" aria-hidden="true">
      <path d={low && tone === 3 ? LOW_THIRD : CONTOURS[tone - 1]} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

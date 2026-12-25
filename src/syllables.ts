/** Pinyin split into syllables, each with its tone (1-4, 0 neutral). */
const MARKS: Record<string, number> = {}
for (const [tone, vowels] of [[1, 'āēīōūǖ'], [2, 'áéíóúǘ'], [3, 'ǎěǐǒǔǚ'], [4, 'àèìòùǜ']] as const)
  for (const v of vowels) { MARKS[v] = tone; MARKS[v.toUpperCase()] = tone }

const V = 'aeiouüvāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ'
// initial? + vowels + (ng | n | r) when not starting the next syllable
const SYLLABLE = new RegExp(`(?:zh|ch|sh|[bpmfdtnlgkhjqxzcsryw])?[${V}]+(?:ng(?![${V}])|n(?![${V}])|r(?![${V}]))?`, 'giu')

const toneOf = (syllable: string) => {
  for (const c of syllable.normalize('NFC')) if (MARKS[c]) return MARKS[c]
  return 0
}

/** The text in order: syllables with their tone, and whatever is between them with `t: null`. */
export function syllables(text: string) {
  const parts: { s: string; t: number | null }[] = []
  let last = 0
  for (const m of text.matchAll(SYLLABLE)) {
    if (m.index > last) parts.push({ s: text.slice(last, m.index), t: null })
    parts.push({ s: m[0], t: toneOf(m[0]) })
    last = m.index + m[0].length
  }
  if (last < text.length) parts.push({ s: text.slice(last), t: null })
  return parts
}

export const tonesOf = (text: string) => syllables(text).flatMap((p) => (p.t === null ? [] : [p.t]))

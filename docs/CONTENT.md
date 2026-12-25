# Editing content

How to write words, phrases and dialogues. For the commands to run afterwards, see the [README](../README.md#change-the-words-phrases-or-dialogues).

## File formats

| File | Format |
|---|---|
| `words1-3.tsv` | `id\|hanzi\|pinyin\|english\|sentence\|sentence pinyin\|sentence english` |
| `phrases.tsv` | `id\|phrase\|pinyin\|english\|example\|example pinyin\|example english` |
| `glosses.tsv` | English for words outside HSK 1. The build fails if one is missing. |
| `structure.tsv` | Corrections to a sentence's parts (see below) |
| `dialogues.json` | `id`, `title`, and `lines` with `s` (speaker A or B), `zh`, `py`, `en`. `you` is the speaker you play (default B). Number new ids yourself, from d32. |

## Rules

- Never change or reuse an id.
- Every word needs its own example sentence.
- Word sentences use only HSK 1 words, with at most one not taught yet. The build lists any that break this.
- Write what people really say. Textbook Chinese is fine (你好吗); odd Chinese isn't (我有朋友 on its own → 我有很多朋友).
- The English should match what the sentence means: 他很好 is "He's well", not "He's very nice".
- Use simplified characters and mainland pinyin, with the tone changes for 一 and 不 written in (yí ge, bú shì).
- Keep dialogue lines short, because you have to say them.

## Teaching order

Words are taught roughly in file order. The build moves a word back by up to 8 places so the words in its sentence come first.

## Sentence parts

The build labels each word's role. To fix a wrong one, add `id|` and one letter per word to `structure.tsv`:

A talking to · S subject · W when · L where · H how · V verb · O object · T to · P particle · X set phrase

## Checks

```bash
node scripts/build-data.mjs --order       # teaching order
node scripts/build-data.mjs --structure   # sentence parts
node scripts/build-data.mjs --dialogues   # dialogue characters outside HSK 1
```

## Audio

- Keep clips as they are made: 24 kHz, 48 kbps mono MP3 with no headers. The planned audio-only mode joins them end to end.
- Behind a proxy, point `certifi.where` at the proxy's certificates, because edge-tts ignores the usual settings.

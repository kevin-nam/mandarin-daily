# Mandarin Daily (每天)

A personal, offline-first PWA for daily Mandarin listening and speaking practice, aimed at **new HSK 1 (2026, 294 words)** plus 58 travel and conversation phrases. Built for iPhone: no microphone, no backend, no database, no paid APIs.

**Version 1.38** · see [Changelog](#changelog) · ideas not built yet: [BACKLOG.md](BACKLOG.md)

## Who it's for

One learner, and every design decision follows from this profile:

| | |
|---|---|
| Background | Heritage exposure: heard Mandarin growing up, knows very basic words, below HSK 1. Understanding is ahead of speaking. |
| Goal | Conversation, travel, daily life. Not exams. |
| Where | Phone in hand (commute, breaks). Can **whisper or mouth** words, rarely speak aloud. |
| Microphone | **No.** No recording, no speech recognition. |
| Characters | Wants to **read** properly. Does **not** want handwriting/character-writing practice. |
| Partner | None: the app is the main practice. |
| Feedback so far | Day ~8: timed Speak cards were too short for longer sentences; unclear whether to grade the word or the whole sentence; some new words came in sentences full of other new words (85 of 294 sentences had 2–4 untaught words, because common words like 了 和 这 有 在 were taught last) — hence 1.11. ~25 min sessions feel right. Day 2 data: no Again ratings; reading (characters) is the weak skill (8 of 15 Hard), speaking mostly Good; ~9 s per review card. Most HSK 1 words are new. Normal-speed audio was too fast (hence 85% default). 4 s to answer was too short (hence 5–12 s scaled to length). Willing to do 30–40 min/day if it's more effective (hence 1.2's ~30 min + optional 8 min listening). |

So: speaking (productive recall) gets priority; prompts never demand speaking out loud; known words can be skipped fast; phrases and dialogues target real situations; role-play stands in for a partner.

## Daily session (~30 min + optional 8 min listening)

| Step | Time | What you do | Why |
|---|---|---|---|
| Review | ≤18 min | Due cards, mixed: **listen** (audio → meaning), **speak** (English → say it), **read** (character → pinyin/meaning), and **sentence** (whole example sentence in characters only; unlocks per word once its read card is Good). Most-at-risk cards first, speak cards prioritised (2 speak : 1 other). Read and sentence cards show **how each character is built** (meaning part + sound part, or its parts and a hint), marking parts from characters you've studied. **Speak cards ask for the word alone until that card is Good** (a week's stability), then for its sentence. Rate Again (missed it: couldn't produce it, or the wrong word/meaning) / Hard (got it, slowly, with effort, or a tone slightly off) / Good (got it) / Easy (instantly). **A word's cards grade the word only**: in a sentence, only the underlined word counts, the rest is practice (a note above the buttons says so on each card). Sentence (reading) cards grade the whole sentence. | Retrieval practice + FSRS spaced repetition; productive recall builds speaking |
| New words | ~5 min | 5 words (each inside a sentence made of words you already know, at most one exception, glossed as "Not learned yet") + 2 phrases. Hear it first: **I know it** → confirm → skipped ahead (listen card marked Easy, speak/read still tested, doesn't use up the daily quota). **New to me** → shadow the word ×2 then its sentence ×2 (slow → normal; phrases ×4), with the character breakdown. | Skip what you already understand (heritage learners); pretesting; context + production effect |
| Speak | ≤6 min | English prompt → say it (whisper/mouth is fine) → hear the answer twice. Today's new words are asked as words (5 s); older words whose speak card is Good are asked as sentences (3 s + 1 s per character, up to 15). **More time** adds 5 s. Counts if you said the word, even if the rest of the sentence slipped. Missed items come back sooner; items retire after 3 hits. | Prompted recall with expanding intervals |
| Tones | ≤5 min | Past the ladder, first a **warm-up on the pair you mix up most** (1.36): 8 single syllables, two buttons (now 2nd vs 3rd), a right answer moves on, a miss plays what you heard beside what you picked. The pair is the one with the highest mix-up rate both ways, from the drill's counts, so it changes as you improve; none under 15%. Kept out of the four-way stats (two choices flatter them); each day's tally is in history (`tonePair`). Then the **tone ladder**: 30 quick single-syllable trials, two tones at a time (1–3, 2–4, 1–4, 2–3, 1–2, 3–4), then all four; 80% right over the last 20 moves you up. A right answer moves on by itself; a miss plays what you heard, then the tone you picked (same syllable where one exists: 买 mǎi / 卖 mài), with both contours. Past the ladder: 15 items, 4-way, two-syllable words added as single tones get easier (3 under 60% right, 6 under 75%, else 9). **Two-syllable words are eased in** (1.37; the learner: "it becomes way harder when it is two syllables"): tracked apart from single tones, they start with 1st and 4th only, then add 3rd, then 2nd (15 of the last 20 words right moves up; buttons offer only the step's tones), their number also capped by two-syllable accuracy, and a 3rd tone on the first syllable is drawn low and flat and labelled *3rd (low)*: before another syllable it doesn't rise (好吃 hǎochī), which the full-dip icon used to promise. Home's *Working on* shows the step. Voices are added one at a time, clearest first (see below). | Identification training with immediate feedback and many trials; 2-way contrasts first because 4-way stayed near chance |
| Dialogue | ~4 min | Listen with no text → listen while reading the Chinese (English hidden behind a toggle: with it beside each line the eye reads the English; L2 captions beat L1 ones for listening and vocabulary, Montero Perez et al. 2014) → shadow line by line → **role-play**: the app plays the other speaker, you say your line from the English before the model plays (switch sides any time). 31 dialogues. One opens once you know 70% of its characters (from the words and phrases you've actually learned, whatever the order; lower than for reading alone since you hear it and the English is there). Each day: one you haven't done yet (the one you know most of first), else the one you did longest ago, so none repeats until the others have had a turn; labelled *New dialogue* or *Last time Nov 3*. On day 1, the one you know most of. Before 1.16 the newest unlocked one came up ~2 days in 3 and nothing was recorded (the learner: "the conversations are always the same"); dialogues the old counts had opened are marked as seen for existing users. | Comprehensible input; task-based practice |
| Read again | ~1 min | Today's new words once more, characters only (字 → meaning, 4 s to try): Knew it / Missed it; a miss comes back once at the end. Answers show **Same character in** (words you've studied that share a character, best-read first: 这里 → 这 这些 这儿) and how it's built. Ungraded; first tries are logged per day (`readback`). | A new word's first read review the next day was missed about half the time (2026-12-13 backup); the drill's reads come minutes after the lesson, this one ~10 minutes later, after tones and the dialogue. Spaced retrieval |
| Listening | ~8 min, optional | A link to one beginner video in slow Mandarin (Comprehensible Chinese, Mandarin Click, BlaBla Chinese, Peppa Pig in Mandarin, Growing Up with Chinese; rotates daily, YouTube searches so links don't rot). Now or later in the day; also on the home screen once done. Needs internet. | Comprehensible input; a second, separate block beats a longer first one |

Tones come before the dialogue (1.15): the weakest skill goes before the step a cut-short session can most do without. Read again comes last (1.35) so it's as far from the lesson as the session allows.

**Xiǎojī the chick** (1.38) is the app's mascot (`src/Mascot.tsx`, inline SVG, same colours in light and dark): on the home screen next to today's headline, bobbing and blinking (happy-eyed once the session's done); tap him and he hops and says 咯咯！ 你好！ or 加油！. On the end screen he hops with his wings flapping and says 好！ (he replaced the 好 seal there). Motion stops under reduced motion.

The end screen sums the session up in a panel: reviews and how many were missed, the tone ladder (your last 20, or "Up to 2nd vs 4th" when you moved up), and characters you missed reading today ("Back tomorrow"). Then it suggests one learned phrase to **use today** (on someone, or to yourself when the moment comes up): task-based practice outside the app.

At 5 new words/day you cover all of HSK 1 in about 9 weeks, faster if you mark words you already know. Phrases take about a month at 2/day.

## How the app paces you

- **Once a day.** The app's day starts at **4 am** (1.21, as in Anki): a session at 00:30, or one running past midnight, counts for the evening before. With midnight it counted for the next day (the learner's session at midnight broke the streak; it would also have given a second batch of new words). On load, a day whose session finished between midnight and 4 am moves to the day before, merged with it if that day has a log (1.21.1: 1.21 only moved it when the day before was empty, which missed the learner's case, a session split over the 18th/19th followed by one logged as the 20th). New words reset at 4 am. New cards' first review is the *next* day (after sleep). Every grade schedules whole days (FSRS same-day learning steps are off: the session's own repetition covers same-day practice). After a session the home screen says **Done for today**; "Practice anyway" is there but same-day re-practice adds little.
- **One card per word a day** (1.19). When several of an item's cards are due, one is reviewed and the others wait for the next day (most overdue first, so they take turns), as Anki buries siblings: a listen card shows the meaning and the character, so the read card right after it tested nothing (the learner: "makes it too easy"). Cards due any time today count from the morning, so nothing turns due after the session; finishing the session ends the day, and reviews left past the 12-minute cap are in Extra practice. Before, a card reviewed at 8 pm came due at 8 pm, so finishing earlier left the home screen on *Continue session* instead of the quick recall. Siblings held back don't count as falling behind.
- **Missing a day** costs only the streak. Reviews wait; the 18-min cap keeps sessions the same length; leftovers roll over (most at risk first). If reviewed cards are carried over from earlier days, new words are halved (>10 behind) or paused (>30 behind) until you catch up.
- **Audio speed** starts at 85% (Settings: 70–100%; 🐢 slow = 70% of it). Once ≥20 listen cards are reviewed and 70% are Good or better, the home screen suggests the next 5% step; "Not now" or changing it yourself pauses that for a week. If listen cards are almost never missed (under 3% over 100+ reviews) it suggests 100% straight away instead (1.18; day 13: 2 misses in 180).
- **Working on** (home, 1.15): what the app is adapting to, visible between sessions: the tone ladder step with its tally of your last 20, and the characters you mix up (read card missed 4+ times, not yet Good) as chips shaded by reading strength. Hidden before the first word, and once the ladder is done and nothing is tricky.
- **Word bank** (home screen): every studied item with a strength per skill — 👂 listening, 🗣 speaking, 字 reading, 句 sentences — from FSRS stability: Not tested · Learning (<2 d or relearning) · Getting there (<7 d) · Good (<30 d) · Strong. Search by 字, English, or pinyin without tone marks. Tap an item for its sentence with the sentence structure, how it's built, its look-alikes, and each skill's recall chance and next review.
- **Words before sentences.** A word and the sentence built around it are two jobs, and doing both at once was too much (day ~8). So speaking a word starts with the word alone (English → 你), and moves to its sentence once the speak card reaches Good; particles (吗 呢 的 了 吧 们…) mean nothing alone, so they're always in their sentence. Listen cards keep the sentence (one word alone is ambiguous: 他/她/它 are all tā), but every sentence is now made of words you know, so the only new thing in it is the word being taught. When the English gloss is shared (想 / 要 "to want"), the word prompt adds the sentence's English as context.
- **Sentence parts.** Under each word's sentence the sentence is split into labelled blocks in the basic order Subject → When → Where → How → Verb → Object, plus Talking to, To (whom), Set phrase, and particles named by what they do (Yes/no question, And…?, Suggestion, Done / change). Each word has its English underneath; the word being taught is underlined. The learner asked for colour-coded structure. Only the skeleton is coloured (subject violet, verb plum, object teal), since pinyin already uses red/orange/green/blue for tones and hue must keep meaning one thing per screen; every block also has a text label, so colour is never the only cue. The verb block says *Is* (是, or a number/noun predicate like 我二十岁), *Describes* (adjective predicate: 很好) or *Verb*. Roles come from `scripts/structure.mjs` (word classes + position), corrected per sentence in `content/structure.tsv`. Words only; phrase examples have no breakdown. Where it shows: always in lessons, with the word-order line; open on review answers where the sentence is what was tested (listen, sentence, speaking at the sentence stage), unless you close the *Sentence structure* disclosure (remembered per device); closed, one tap away, where the sentence is only context (read cards, speaking a word alone).
- **Which new words come next.** The build orders words so each sentence uses only earlier words (see Editing content), and the app's picker re-checks against what *you* have learned (you may have skipped words with "I know it", or learned under an older order): of the next 8 unseen words, it takes the earliest whose sentence has the fewest words you haven't learned. Simulated from day 0: 245 of 294 words arrive in fully known sentences, 49 with one glossed word, none with more (before 1.11: 102 / 107 / 85 with 2–4).
- **Scheduler fitted to the learner** (1.35). FSRS parameters are fitted per card kind (listen, speak, read, sentence) to the review log with `scripts/fit-fsrs.py` (fsrs-rs, offline from a backup) and shipped in `src/store.ts` (`FITTED_W`). 2026-12-13 backup: 502 cards with their whole history in the log; prediction error fell against the defaults for every kind on reviews held out by time (read calibration error 0.091 → 0.057). Biggest change, the first interval: read cards start lower (a new character read Good was remembered 3 days later 83% of the time), speak cards higher (92 of 93 remembered 3–9 days later). First stabilities are capped at 10 days, beyond which the data has nothing. Listening now aims for 90% like reading (its 85% below is replaced); speaking single words keeps 85% as a time choice. Cards keep their current memory state: the new parameters apply from each card's next review. Refit as the log grows: see Working on it.
- **Listening is spaced further** (1.17, replaced in 1.35 by the fit above). Listen cards aimed for 85% recall instead of 90% (a second ts-fsrs scheduler for `:listen`), so they come back ~1.6× later: about a third fewer listen reviews, time that goes to reading. Why: in the day-8 backup no listen card was ever missed (0 of 88) against the ~10% the default model expects, so it underestimates this learner's listening; listen cards were ~30% of upcoming reviews. Making listening harder instead is the speed nudge's job.
- **Phrases are read once you know their words** (1.17). A phrase's reading card (characters only) is created when every HSK 1 word in the phrase is learned (`words`, from the build); characters outside HSK 1 (懂 慢 意思) are learned as part of the phrase. Before, phrase read cards asked for characters never taught, which caused 6 of the day-8 reading misses. Since 1.18 this applies to phrases learned earlier too: their read cards that weren't yet Good (under 7 days' stability) were removed and wait for their words like new ones (day 13: 7 such phrases, 14 misses). The word bank shows the lock and the words it waits for.
- **Difficulty ceiling** (1.18). FSRS difficulty is capped at 8 (of 10). Repeated misses had pushed 24 read cards to 9.4–10, where a correct answer barely grows stability, so 也 们 喂 很 呢 请 吗 叫 came back every few days with no way out. Simulated from 也's state, six Goods in a row now give intervals of 3, 5, 11, 23, 45 days instead of 3, 3, 3, 4, 6; a miss still sends it back.
- **Reading is the gap** (day 3: 10 of 23 read cards failed vs 0 speak and 0 listen; basic characters like 好 是 很 吗 呢 也). The learner doesn't recognise the characters, and finds tones very hard. So read cards ask for the meaning only (tones don't count), and words failed on a read card come back in the Speak drill as **Read** items (every third item, up to 6): 字 → 4-second try → pinyin, meaning, audio and the character breakdown; 3 hits to retire, ungraded like the rest of the drill.
- **Answer screens** (1.14 audit). Each card's answer leads with what helps for that card: a read card shows *Don't mix up* and how the characters are built right under the character, then the sentence; a lesson shows how it's built before the sentence (reading is the weak skill). Phrase answers drop the "Not learned yet" list (phrase examples are context; 5 glosses was clutter). Grammar words gloss as what they do (个 "measure word", 吗 "yes/no question"), not dictionary notes. Grade notes are one line. The listen card says up front "You'll grade the word it's built around."
- **Pinyin per character** (1.32). The pinyin on phrase read cards goes over each character you haven't learned in a word, and only those: 1.31 annotated whole words, so 不好意思 and 买单 came out fully annotated though 不 好 买 are taught (the learner: "sometimes we show over the whole phrase"). "Learned" now means in a word you've studied, not anywhere in HSK 1 (服 in 我不舒服 got pinyin only once 衣服 was learned). A word whose pinyin doesn't split one syllable per character (erhua) keeps it whole. A phrase with no taught character (往左拐, 往右拐) gets no pinyin at all (1.35.1): fully annotated, it read the answer out.
- **Pinyin over untaught characters on phrase read cards** (1.31). A phrase's read card shows pinyin over any word with a character the app never teaches (预订 yùdìng in 我有预订, 迷路 in 我迷路了; 36 of 58 phrases have at least one), so the card tests the characters you were taught and the meaning of the whole. 1.17 assumed those were "learned as part of the phrase"; on day 33 phrase read cards were missed 17 of 42 times (word read cards 45 of 147), many on exactly those characters. `phraseReading` in `src/data.ts` (from the phrase's word-by-word tokens), `ReadPrompt` in `src/ui.tsx`.
- **Day-26 changes** (1.29), from the backup (132 words, 47 phrases, 759 logged reviews):
  - *Today's new words are read in the Speak drill* (character → meaning, twice each, "New today"): a new character's first review the next day was missed 18 of 27 times, though reading was fine after that (about 0% once a gap reached 5 days). The lesson is listening and repeating; nothing asked for the character before the next day, and the quick recall (which does) went unused after day 15.
  - *At most 2 new words from one topic a day*; the rest come from the next topic, so two run side by side. A week's reading misses were mostly the family words taught in one batch (爸爸 妈妈 弟弟 妹妹 儿子 孩子 老师); words of one meaning group learned together interfere (Tinkham 1993, Waring 1997). The picker still keeps every sentence to at most one unlearned word where it can (simulated from day 0: 197 words in fully known sentences, 97 with one glossed word, none with more; was 245/49/0), and falls back to the old rule when no other topic fits.
  - *Tone voices*: the newest voice joins at 80% of its last 30 answers (was 75% of 20) and is dropped again under 50%. A second voice had come in on a lucky run at ~61% with the first and then went 43%. Back to one voice.
- **Held-back cards can be cleared after 3 hours** (1.28). One card per word a session stays (right after a word, its other cards are answered from short-term memory, which makes them easy and makes FSRS space them too far). But Clear reviews also takes a word's held-back cards once 3 hours have passed since its last review, when that boost has faded: a session in the morning, the rest in the evening. Home says when they free up ("29 more words from 2:11 PM, or tomorrow") and redraws every minute. Why: on day 21 all 39 cards still due today were held back, so Clear reviews never showed, and 46 of 110 cards due the next day would have been held back again; the held-back rule had become the main source of the pile.
- **No accidental double taps** (1.27). A button can't be clicked for 300 ms after it appears or its label changes (`src/tapGuard.ts`, one listener for the whole app), so a second tap on Show answer doesn't land on the grade that replaced it, and a second tap on a grade doesn't reveal the next card. The session timer opts out (`data-tap-free`). The answer also shows faster: its fade was 440 ms with a blur and up to 220 ms of stagger (rendering itself takes under 65 ms even on a slowed CPU), now 180 ms with no blur, which is what made it feel slow.
- **Clearing reviews** (1.26). Reviews left after the session (past its time limit) get their own button on home, "Clear N reviews · about X min": reviews only, no time limit, back home when done (the main button, or under More when the quick recall is). Extra practice no longer starts with reviews: speaking drill, tones and a dialogue. And when more than 20 reviews are carried over from earlier days, the session is a catch-up one: reviews get up to 25 minutes instead of 18, the drill 3 minutes instead of 6, tones 2 minutes (or 8 items) instead of 4 (15). Why: at 5 words + 2 phrases a day the forecast is ~90 reviews a day, about what 18 minutes holds once in-session repeats are counted, so leftovers built up; the learner wanted Extra practice to focus on clearing them.
- **Extra practice varies** (1.25). The drill records what it covered today (`drilled` in the day's log); another round skips those and takes today's remaining misses, then the weakest spoken items not drilled yet, and tricky characters not done yet. Today's misses come from the review log, so they also carry over to a resumed session. Before, every round rebuilt the same list (the learner: "it showed the same cards as the first practice"). Dialogues already rotate and tone items are random.
- **Drill and quick recall fixes** (1.24, from an audit and click-through runs on the day-20 backup):
  - *The Speak drill brings back what you missed saying or hearing in today's reviews* (before, only read misses came back). They go in among today's new items (two new, one missed) and retire after two recalls: the drill works on the first few items until they retire, so items late in the list were cut off by the 6-minute cap (the run-through reached the misses after ~20 and ~35 turns; now within ~17).
  - *A resumed session or Extra practice drills today's new items*: with no lesson that time, the drill used to fall back to random recent words.
  - *A new word's read card still comes first the next day when its speak card was flagged in the quick recall*; the flagged speak card follows the day after, still first in the queue.
  - *Quick recall order*: today's words read, then the weakest older items, then today's words said, in the same order, so each word's read and spoken turns are as far apart as possible (the read answer shows the pinyin and meaning).
- **Scheduling fixes** (1.23, from an audit against the day-20 review log):
  - *A missed card shown again in the session is practice, not a second grade* (Missed it / Got it, at most twice). Graded again, a Good minutes after Again counted as a same-day success and set the card 3 days out instead of 1 (48 of 347 reviews); Again twice counted two lapses and pushed difficulty up. On load, cards still waiting from such a double grade come back the day after the miss (27 in the day-20 backup).
  - *Elapsed days are counted in app days* (4 am to 4 am, local). ts-fsrs counts UTC calendar dates, and evening sessions in New York fall around UTC midnight, so one day's gap could count as 0 or 2 (all 44 multi-day gaps in the log counted one day too many).
  - *Which sibling goes first*: never-reviewed cards first (read, sentence, speak, listen), then the lowest recall chance. Before, ties went by card order, so a new word was heard first and its read card waited until the third day: first read reviews were missed 21 of 36 times (listen and speak 1 each).
- **Review time 12 → 18 min, Speak drill 8 → 6** (1.22). Day 20: ~67 reviews fit in 12 minutes (~11 s each) while ~66 were due a day, so leftovers built up (31 overdue paused new words). A 60-day forecast from the backup (FSRS recall odds, reading capped at 80%) gives ~85–95 reviews a day at 5 words + 2 phrases, ~16–17 minutes. Sessions were 19–26 minutes against a 30-minute budget, so the time comes from slack and 2 minutes of the Speak drill.
- **Tone drill** (1.22): only the newest voice's answers count toward adding the next one (pooled, ~67% accuracy passed 75% windows by chance and all four voices were in within ~100 syllables; reset to one voice); a missed single syllable plays beside the tone you picked, as in the ladder; items are drawn from words you've studied, so a tone goes with a meaning you know.
- **Tone voices, one at a time** (1.20). The drills start with Xiaoxiao (the normal word audio) and add Yunyang, Xiaoyi, then Yunjian, each once 75% of your last 20 syllables in the mixed drill are right. Why: the learner found some voices much harder, and a pitch analysis of the 126 single-syllable clips per voice agreed. A template classifier matched Xiaoxiao's tones to the textbook shapes 96% of the time, Xiaoyi's 71% (squashed: tone 4 falls ~4 semitones vs ~8.5), the male voices ~44–56% (less certain: the tracker read only part of their clips). Many talkers help tones generalise, but learners who find tones hard do better starting with one clear voice (Perrachione et al. 2011). Misses are now counted per voice (`tones.byVoice`).
- **Two-syllable words gradually** (1.20). Passing all four single tones led straight to 9 two-syllable words of 15, where per-syllable accuracy fell to ~57% (day 15). Now the share of two-syllable words follows single-tone accuracy.
- **Speaking words spaced further** (1.20). Speak cards for words aim for 85% recall (phrases stay at 90%): by day 15 word speak cards were missed 2.5% of the time (5 in 175) against the ~10% expected.
- **Review log** (1.20). Every graded review is kept (`reviewLog`: time, card, rating, think time before Show answer) and goes into backups, so the scheduler can later be fitted to this learner. Until then it uses FSRS's default parameters, adjusting per card but not to the learner's overall habits (Good on 87% of reviews, Easy almost never, which is fine).
- **Word by word** (1.20). Phrases (with their examples) and dialogue lines are split into words with pinyin and English; words outside HSK 1 come from `content/glosses.tsv` (用 use, 帮 help, 一下 a moment). Phrase answers and the word bank show every word; dialogue lines show the ones you haven't learned. The build fails on a character with no English.
- **Tone ladder** (1.13). The meter (1.14) shows the step ("Step 1 of 7"), what comes next, and your last 20 answers as a tally (ink right, outline wrong, blank not yet), with "16 right out of your last 20 unlocks the next step"; it used to read "Last 20: 0 right" at the start. Backup analysis on day 8: 39% right in the 4-way tone drill (25% is guessing), tone 2 wrong 78% of the time (heard as 3 or 4), 1↔4 swapped often. Four choices with ~15 items a day gave too little signal to learn from, so tones are now learned in 2-way pairs, most distinct first, with ~30 trials and a side-by-side replay after each miss. State: `toneLadder` {level, last 20 answers}; existing users start at level 1 (1st vs 3rd) and move up fast where they're already good.
- **Look-alike characters** (1.13). The same analysis: reading was 29% Again (listening 0%, speaking 4%), and the misses were look-alikes taught close together, not hard characters: 也 ×7 (inside 他 and 她), 们 ×6 (亻 like 你 他), and 吗 呢 喂 叫 (all 口 + a sound part) 16 of 46. `src/lookalike.ts` scores pairs from the character parts: one inside the other (3), or the same part first or last (2). Single strokes don't count as shared parts (百 and 十 both have 一), and containing a common radical that's also a word (口 女 日 人…) only counts when it's nearly all there is (大 → 太), so "吗 has 口 inside it" isn't offered. Candidates rank by score, then by how often you miss reading them, then by recency: for this learner 吗 → 喂 呢 叫, 也 → 她 他, 们 → 他 你. Then:
  - Read answers show **Don't mix up**: the character and up to 3 studied look-alikes, with what's shared.
  - Read items in the Speak drill are recall, not multiple choice (1.14): the character, 4 s to think of its meaning, then the answer with *Don't mix up* and how it's built; Knew it / Missed it. Each missed or tricky character brings its closest studied look-alike as a read item of its own ("Looks like 也. What does this one mean?"), a couple of items apart, retiring after 2 recalls. Why not choices (1.13 had them; the learner questioned it): recall builds stronger memories than recognition (Kang, McDermott & Roediger 2007), a 3-option list can be passed by elimination, and lures can stick (Roediger & Marsh 2005); the discrimination benefit comes from interleaving the similar items (Carvalho & Goldstone 2014), which recall keeps.
  - **Tricky characters** (read card missed 4+ times and not yet Good) come back in every Speak drill until they're Good, alongside today's missed reads (up to 6).
  - The new-word picker counts a look-alike of a word already picked today as one more unknown, so look-alikes land on different days.
- **Tone drill adapts.** Every answer is recorded per syllable (which tone played, what you picked when wrong; counts halve past 60 per tone so recent sessions weigh most). Items are drawn weighted by their hardest tone's error rate (base weight 0.1, so every tone still appears; an even 25% guess until there's data). After 20 answers, if one tone's error rate is ≥15%, the step says which tone gets extra practice and what you usually hear it as. The learner finds tones very hard; 2 vs 3 is the classic confusion.
- **Pause**: tap the timer (session) or the pause icon (quick recall). Countdowns, the role-play and the step time caps all stop; the step stays where you left it. It also pauses by itself when you leave the app, or after **2 minutes with no taps and no audio** (you're assumed away, and that quiet stretch is taken off the timer, so logged minutes and the 12-/8-min caps stay honest). The listening step doesn't auto-pause, since leaving the app is the point there. The learner asked for this: sessions sometimes get interrupted.
- **Growth chart** (home): every item is one square of ink, stacked on the day it was learned (placed from the day log's new + known counts, in introduction order), shaded by its current strength in the chosen skill (Say / Hear / Read, same ink ramp and levels as the Word bank), strongest at the base, so older days settle into solid ink while new ones sit pale on top. Shows at least 4 weeks (days to come are dots on the baseline; missed days stay as gaps); past 56 days a column is a week. Tap a column to see that day's items. Headline: total, how many are Good or better in that skill, and this week's count; footer: when HSK 1 finishes at the current new-words-per-day. Built to the dataviz skill's rules (one sequential ramp, legend, thin hairline axis, no number on every mark, keyboard-focusable columns with full aria labels).
- **Streak**: the week as seals on the home screen, and at the end of a session.
- **After the session** the home screen offers three optional extras, each saying what it does:
  - **Quick recall · 5 min**, from 3 hours after the session (ideally before bed): first today's new words **read** (character → meaning, 5 s; 1.22: the first next-day review of a new character was missed ~40% of the time, and reading comes first so the spoken answers' characters don't give it away), then today's new items, then the 4 weakest older ones (lowest speaking stability, under a week), speaking first. Never graded, so it can't inflate the schedule. A miss is flagged: its speak card is due no later than tomorrow and comes first in the next review (the flag clears when that card is graded). Older items aren't re-reviewed early because FSRS already times them; an early easy review teaches little. Research: a spaced same-day retrieval beats immediate re-practice, and retrieval before sleep followed by relearning after it helps most (Mazza et al. 2016).
  - **Easy listening · 8 min** (link out).
  - **Extra practice · about 10 min**: the session again, so any reviews still due (left over from the 18-min cap) are done and graded, then the Speak drill on recent words, a dialogue and the tone drill. New words are already used up. (What "Practice anyway" used to be; the user wanted it kept and its purpose stated. Day 3 showed it grading leftover reviews, so the wording now says so; the user chose fixing the wording over skipping reviews.)

## Research behind it

Retrieval practice and the testing effect (Roediger & Karpicke 2006) · productive vs receptive recall (Webb 2009) · production effect, incl. mouthing (MacLeod et al. 2010) · heritage learners' receptive > productive skills (Montrul 2010; Kagan & Dillon 2001) · pretesting (Richland et al. 2009) · formulaic phrases and fluency (Boers et al. 2006) · task-based practice (Ellis 2003) · multi-talker tone training (Wang et al. 1999, 2003; but a 2021 JSLHR meta-analysis finds mixed multi-talker benefits, and Dong et al. 2019 found none for tones) · repeated retrieval, 5+ retrievals beat 1–3 (Nakata 2017) · heritage learners need to connect oral language with characters (Xiao 2006) · teaching semantic/phonetic components aids character learning (small, mixed studies) · shadowing works better with text (Japanese-context review) · comprehensible input / narrow listening (Krashen 1996) · slower speech for beginners (Griffiths 1992) · spacing (Cepeda et al. 2006) · sleep consolidation (Diekelmann & Born 2010) · habit formation (Lally et al. 2010) · divided attention at encoding (Craik et al. 1996, for the backlog's grind mode).

## Design

Built against two design rule sets (Impeccable's "craft floor" and Operate-mode guidance, and taste-skill's app-screen rules), read as reference. The screens are "Operate" surfaces: a tool used daily, phone in hand, so clarity beats decoration.

- **Ink on paper, one red seal.** Neutral paper ground (`#f3f2ee`), white panels separated by a tone step (no borders or shadows at rest), black ink for text and the primary button. Vermilion (`--seal`) appears only on the wordmark, practised days and the end-of-session stamp.
- **Hue is data.** Pinyin is coloured by tone, using Pleco's convention: 1 red, 2 orange, 3 green, 4 blue, neutral grey (`src/Pinyin.tsx` splits syllables). The tone drill draws each tone's pitch contour in its colour. Word strength uses an ink ramp (not tested → strong), so it never collides with tone colours. Right/wrong in the tone drill is an ink ring ✓ / a strikethrough, not green/red.
- **Signature: the week as seals.** Home shows Monday–Sunday as seals marked 一…日 (星期一…星期日); a practised day is stamped red; finishing a session stamps today in (one authored animation). The end screen stamps 好.
- **Type.** System sans for the interface; Chinese in Noto Serif SC (a Song/Ming print face, the standard reading form), self-hosted as a ~190 KB subset of only the characters the app uses (`public/fonts/hanzi.woff2`, OFL). Tabular figures on all numbers.
- **One question per screen.** Home answers "what's today?" (headline like "58 reviews and 7 new items", the one primary action, then the week, then progress). Session steps put content in the middle and the actions in a dock at the bottom (thumb reach); rating buttons are neutral, with Again in the danger colour.
- **Icons** are one hand-drawn SVG set (`src/icons.tsx`), no emoji. Skills in the word bank are marked by their Chinese verbs: 听 listening, 说 speaking, 读 reading, 句 sentences.
- **Theme:** Settings → Appearance: System (follows the iPhone), Light or Dark. `src/theme.ts` sets `data-theme` on `<html>` before the first paint (no flash) and updates the status-bar colour; `index.css` has the dark tokens under both the system media query and `[data-theme='dark']`.
- **Checks.** All text ≥ 4.5:1 in light and dark; touch targets ≥ 44 px; `prefers-reduced-motion` turns motion off; dark mode is a full token set. Screens were verified in WebKit at 390×844 (iPhone) in both themes.
- **App icon:** 每天 in a seal frame (rendered from the same font).

### Motion

One vocabulary, from the ink-on-paper idea: things are **stamped**, **drawn** (stroke draws), and ink **spreads**. Two curves: `--ease` (fast out, soft landing) for everything, `--spring` (slight overshoot) only for getting something right.
- **Right** (review Good/Hard/Easy, Speak drill "Said it", recall "Got it", "Yes, I knew it", a right tone): an ink dot pops up just above the buttons with the check drawn in and a ring spreading out, then lifts away (`Burst`, ~0.9 s). Every 5 in a row adds a "5 in a row" label; retiring a drill item says "3 of 3".
- **Missed**: a quiet "Back in a moment" pill with a rewinding arrow. Never red, never a shake: missing is part of the method.
- **Tones**: the right answer pops and its ring draws in, ✓ springs in; a wrong pick shakes once; the score ticks.
- **Cards** slide in from the right with their parts a beat apart; **answers** bleed in from a blur; the practised word's underline is drawn in after.
- **Countdowns** drain smoothly (one CSS animation, frozen while paused); the number ticks each second.
- **Session bar** segments fill with a stroke from the left; the **done** seal stamps down, a ring of ink spreads and flecks fly out, then the stats follow in turn.
- **Home** panels arrive top to bottom; progress meters draw out; growth squares settle; the week's seal stamps.
- **Reduced motion**: all of it off, except the countdown still drains (it's information) and feedback simply fades.

## Run it

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # production build in dist/
```

### Audio

The app plays neural-voice MP3s from `public/audio/` (falls back to the phone's built-in Chinese voice for anything missing). They're committed, so a host can build without Python. To (re)generate:

```bash
pip install edge-tts
npm run audio        # only new/changed text; ~1,470 files, ~17 MB
npm run build
```

Voices: words/sentences/phrases and dialogue speaker A = Xiaoxiao, dialogue speaker B = Yunxi, tone drill extra voices = Yunyang, Xiaoyi, Yunjian (`v1-`…`v3-` files). Everything is generated at −10% rate. Clips are CBR MPEG-2 Layer III, 24 kHz, 48 kbps mono with no ID3/Xing headers — keep it that way (grind mode in the backlog relies on joining them byte-for-byte).

## Put it on your iPhone

1. Deploy `dist/` to any static host (Netlify/Vercel: build command `npm run build`, output `dist`). It deploys from `main`.
2. Open the URL in **Safari** → Share → **Add to Home Screen**.
3. Always launch from the home-screen icon (Safari can clear storage for sites you don't install).
4. Turn the silent switch off during sessions — it mutes web audio.

## Updates

A new version downloads in the background when you open the app (or bring it back to the foreground). Once downloaded, the home screen shows **✨ New version ready: tap to update**, which reloads into it. It never interrupts a session. Settings → **Check for updates** checks on demand and shows the version.

The version is in `package.json` and shown at the bottom of the home screen and in Settings. (Up to 1.0 the app updated itself silently on the second open; the first version with the button needs one last full close — swipe away — to take over.)

## Your progress

- Stored in `localStorage` on each device, tied to the site's URL. Nothing leaves the device. **Progress is per device** (phone and PC are separate; import a backup to copy it over).
- **Deploys never lose progress.** You lose it only if the URL changes (new domain/project), you delete the home-screen app, or you clear Safari's website data.
- **Back up weekly:** Settings → Export backup → Save to Files. The home screen reminds you every 7 days (only counts if the share sheet actually completed). Restore with Settings → Import backup.
- Old backups keep working: missing settings are filled with defaults on load.

## Editing content

- Words: `content/words1-3.tsv` — `id|hanzi|pinyin|english|sentence|sentence pinyin|sentence english`. File order ≈ teaching order: `npm run data` splits each sentence into words (longest match) and lets a word wait up to 8 places for the words its sentence uses. **Sentences may use only HSK 1 words** (no names, 北京, 次, 杯, 没 alone…) **and at most one word not taught yet**; the build lists every sentence that breaks this. Fix by simplifying the sentence or moving the row after the words it needs. "Unit 1 — First words" is hand-ordered so each sentence uses only the words above it. `node scripts/build-data.mjs --order` prints the order (`(+1)` marks a sentence with one untaught word). Each word gets `parts` (the other words in its sentence) for the app's gloss and picker.
- Phrases: `content/phrases.tsv` — `id|phrase|pinyin|english|example|example pinyin|example english`. The example is the phrase in use, often with the reply you'll hear.
- **No sentence a native speaker would never say.** Textbook Chinese is fine (你好吗, 我很好, 这是中国): the bar is "weird", not "not the most common way". Fix only what's odd: a bare statement nobody says on its own (我有朋友 → 我有很多朋友), written-only forms in speech (猫在椅子下 → 下边), a question and answer that don't fit (汉字怎么样？——很漂亮). Check the English matches what the sentence means (他很好 is "He's well", not "He's very nice"). 1.33 went further and rewrote textbook-but-fine sentences; 1.34 put those back.
- Audio from a cloud session: edge-tts reads certifi's CA bundle directly, so behind a TLS-terminating proxy run the script with `certifi.where` patched to the proxy's bundle.
- **Ids are permanent** — progress and audio files are keyed by them. Add new rows anywhere *without* an id; `npm run data` assigns the next free one and writes it into the file. Never change or reuse an existing id. Each word needs its own example sentence (the build checks). Simplified characters, mainland pinyin with 一/不 tone changes marked (yí ge, bú shì).
- Dialogues: `content/dialogues.json` (`id`, `title`, `lines` of `s` speaker A/B, `zh`, `py`, `en`; `you` is the speaker you play in role-play, default B). No unlock settings: `npm run data` records which words and phrases cover each character (`cover`), and a dialogue opens at 70% known. Keep lines short (role-play) and to HSK 1 words; `node scripts/build-data.mjs --dialogues` lists characters outside HSK 1 (fine inside a phrase the learner studies). New ids are d32 onward; `npm run audio` voices A and B.
- Sentence parts: `npm run data` tags every word sentence by rule (`scripts/structure.mjs`: word classes, prepositions 在/给/到 before a verb, clock times as When, numbers as the predicate when there's no verb). Where it's wrong, add a line to `content/structure.tsv`: `id|` and one role code per word (A talking to · S subject · W when · L where · H how · V verb · O object · T to · P particle · X set phrase); the build says if the word count is off. Review with `node scripts/build-data.mjs --structure`.
- Character breakdowns: `npm run chars` (after `npm run data`) rebuilds `src/data/chars.json` from Make Me a Hanzi's dictionary (downloads it, or pass a local path). Unclear radical glosses are overridden in `scripts/build-chars.mjs`.
- Listening suggestions: `src/listening.ts`.
- Chinese font subset: after adding content with new characters, run `python3 scripts/build-font.py path/to/NotoSerifSC[wght].ttf` (from google/fonts `ofl/notoserifsc`; needs `pip install fonttools brotli`). Characters missing from the subset fall back to the system font.
- Tone drill items are chosen by the build: 1–2 syllable words with a mark on every syllable, excluding multi-reading characters (只还都要和) and 3+3 pairs (pronounced 2+3).
- After editing: `npm run data` (rebuilds `src/data/*.json`), then `npm run audio`. It only generates audio for new or changed text (tracked in `scripts/audio-sources.json`) and deletes audio for removed rows.

## Structure

```
content/            source word lists, phrases, dialogues (edit these)
scripts/            build-data.mjs (ids, tones, checks), generate_audio.py (edge-tts)
src/data/           generated JSON
src/store.ts        state, FSRS scheduling (ts-fsrs), quotas, strength levels, backup
src/audio.ts        MP3 playback with device-voice fallback, speed
src/pause.ts        pause clock (active time, auto-pause when away or app hidden)
src/Session.tsx     the session steps
src/Mascot.tsx      Xiǎojī the chick (home and end screen)
src/SameChar.tsx    "Same character in" panel (studied words sharing a character)
scripts/fit-fsrs.py fits FSRS parameters to a backup's review log
src/WordBank.tsx    word bank
src/CharParts.tsx   character breakdown (meaning/sound parts)
src/lookalike.ts    look-alike characters (scores from parts); LookAlikes.tsx = "Don't mix up" panel
src/Focus.tsx       home "Working on" panel (tone step, characters you mix up)
src/Pinyin.tsx      tone-coloured pinyin, tone contours
src/Structure.tsx   colour-coded sentence parts
src/store.ts         also tone-drill stats (recordTones, toneErrors, toneFocus)
src/Growth.tsx      home growth chart (ink squares per day)
src/burst.ts        feedback burst state (Burst component in ui.tsx)
src/Week.tsx        the week as seals
src/Recall.tsx      quick recall (ungraded, flags misses)
src/icons.tsx       SVG icon set
src/theme.ts        light/dark/system theme
src/index.css       design tokens (light/dark) and all styles
src/listening.ts    easy-listening suggestions
src/updates.ts      service-worker update hook + version; UpdateUI.tsx = banner/button
src/App.tsx         home + settings
```

## Working on it

- Keep this README the record of context and decisions: update it with every change (profile, feedback, design choices, conventions).
- Bump `package.json` version for each release (minor for features, patch for fixes) and add a changelog line.
- Commit when asked; ask before pushing; push to `main` (that's what deploys).
- Refit the scheduler every month or so: `python3 -m venv .venv && .venv/bin/pip install fsrs-rs-python`, then `.venv/bin/python scripts/fit-fsrs.py backup.json` prints the parameters and how they compare with the defaults; paste them into `FITTED_W` if they do better on the held-out splits.
- Lint has 3 known warnings (only-export-components in ui.tsx, purity in App.tsx, set-state-in-effect in the Speak drill); don't add new ones.
- New features should respect the profile above: whisper-friendly, no mic, no writing practice, offline-first.

## Changelog

**1.38** (2026-12-14)
- **Xiǎojī the chick**, the app's mascot: next to today's headline on the home screen (tap him), and hopping on the end screen with a 好！.

**1.37** (2026-12-14)
- **Two-syllable tones, eased in**: tracked apart from single tones; 1st and 4th only at first, then 3rd, then 2nd (15 of your last 20 words right moves you up; the buttons offer only those tones). How many come is also capped by how two-syllable words are going. Home's *Working on* shows the step.
- **Low 3rd tone**: on a two-syllable word's first syllable, 3rd tone is drawn low and flat and labelled *3rd (low)*: before another syllable it doesn't rise. 18 of the 93 two-syllable words start with one.

**1.36** (2026-12-14)
- **Tone warm-up**: 8 two-choice trials on the tones you mix up most (2nd vs 3rd right now, 36% mixed up both ways) before the four-tone drill. Four-way accuracy was ~60% after six weeks. About a minute more per session.

**1.35.1** (2026-12-14)
- Turn left / Turn right (往左拐, 往右拐) read cards no longer show pinyin over every character, which read the answer out. A phrase with no taught character gets no pinyin; the answer still shows it.

**1.35** (2026-12-14)
- **Read again**: a last step that reads today's new words once more, ~10 minutes after the lesson (a new word's first read review the next day was missed about half the time: 21 of 39 in the week of Dec 1, 12 of 25 the week after). Ungraded; a miss comes back once.
- **Same character in**: words you've studied that share a character, on lessons, read cards, the drill's reads and Read again.
- **Scheduler fitted to you**: FSRS parameters per card kind from the review log (`scripts/fit-fsrs.py`), better predictions for every kind on held-out reviews; listening back to a 90% target (about 3 more reviews a day, all listening; newer words' listen cards were missed 21%).

**1.34** (2026-12-08)
- Put back the sentences 1.33 changed that were textbook but fine (你好吗, 你很好, 他很好, 这是中国, 我想你, the dialogues…). Kept only the fixes for things people wouldn't say: 我有很多朋友, 猫在椅子下边, 你会写汉字吗？, and corrected English (他很好 "He's well", 我很好 "I'm good", 你几岁 to a child, 他在读书 "He's studying").

**1.33** (2026-12-08)
- Rewrote sentences that were correct but not how people talk, with new audio. Words: 你人很好 (was 你很好), 是你吗？ (你好吗？), 他人很好, 她人也很好, 中国很大 (这是中国), 我有很多朋友 (我有朋友), 我想你了 (我想你), 我哥哥很忙, 我妈妈是老师, 我觉得这个很好, 我坐你边上吧, 猫在椅子下边, 我的房间是三零八 (a 4-digit phone number). Phrase examples: 你是哪国人？——我是美国人, 你周末做什么？——我一般在家看电影. Dialogues: bargaining (三十五，不能再便宜了), restaurant (这儿的饺子真好吃), on the phone (你要买什么吗？), directions (远吗？——不远，坐车十分钟), learning Chinese (你会写汉字吗？). English fixed for 我很好 ("I'm good"), 你几岁 (to a child), 他在读书 ("He's studying").

**1.32** (2026-12-06)
- Phrase reading cards show pinyin only over the individual characters you haven't learned, never over a whole word or phrase.

**1.31** (2026-12-02)
- Phrase reading cards show pinyin over characters the app doesn't teach (like 预订 in 我有预订), so they test what you've learned.

**1.30** (2026-11-26)
- Easy listening adds Peppa Pig in Mandarin and Growing Up with Chinese to the rotation.

**1.29** (2026-11-26)
- The Speak drill now has you read today's new characters too, so they stick until tomorrow's review.
- New words mix two topics a day instead of one topic at a time (so 今年, 去年 and 明年 aren't learned together).
- The tone drill goes back to one voice and adds the next only when you're consistently good with it.

**1.28** (2026-11-21)
- Clear reviews also takes cards held back during your session (a word's other cards), once 3 hours have passed. Home says when.

**1.27** (2026-11-21)
- Answers appear faster, and a quick second tap is ignored, so you can't grade a card by double-tapping Show answer.

**1.26** (2026-11-21)
- Reviews left after the session have their own button: "Clear N reviews", no time limit.
- Extra practice is now speaking, tones and a dialogue only.
- When reviews have piled up (more than 20 from earlier days), the session gives reviews up to 25 minutes and shortens speaking and tones.

**1.25** (2026-11-21)
- Extra practice a second (or third) time drills different words: the weakest ones you haven't drilled yet today.

**1.24** (2026-11-20)
- The Speak drill now brings back words you missed saying or hearing in today's reviews, early enough to fit in the drill.
- Resuming a session or doing Extra practice drills today's new words, not random older ones.
- Quick recall puts more space between reading a new word and saying it.

**1.23** (2026-11-20)
- A card you miss comes back later in the session for practice only, and always returns tomorrow. Before, getting it right a few cards later pushed it out 3 days. Cards affected by this come back now.
- A new word's reading card comes first, the day after you learn it (it used to wait until the third day).
- Days between reviews are counted in your local time; they were counted in UTC and came out a day too long.

**1.22** (2026-11-20)
- Reviews get up to 18 minutes (was 12) so they stop piling up; the Speak drill is 6 minutes.
- The quick recall starts with reading today's new characters.
- Tone drill: a miss plays what you heard beside what you picked; it uses words you've studied; voices are added only when you're good at the newest one (back to one voice for now).

**1.21.1** (2026-11-20)
- Fixed: sessions done around midnight before 1.21 now move back to the right day even when that day already had a log. Today shows as not done.

**1.21** (2026-11-20)
- The day now starts at 4 am: a session at or past midnight counts for the evening before. Your midnight session moves to the 19th.

**1.20** (2026-11-15)
- Phrases and dialogues show each word with its pinyin and English, including words outside HSK 1 (用, 帮, 一下).
- The tone drill starts with one clear voice and adds the others as you improve; two-syllable words come in gradually.
- Speaking cards for single words come back less often (you rarely miss them).
- Every review is now recorded (in backups too), so scheduling can later be tuned to you.

**1.19** (2026-11-12)
- A word's cards no longer come one after another: one a day, the others the next day.
- After finishing the session, home shows Done and the quick recall, not Continue session.

**1.18** (2026-11-12)
- Characters you've missed a lot can now get back to long gaps once you know them, instead of returning every few days for weeks.
- Older phrases' reading cards wait for the words in them, like newer phrases.
- If you almost never miss a listening card, the speed suggestion goes straight to 100%.

**1.17** (2026-11-08)
- Listening cards come back less often (you've never missed one), leaving more review time for reading.
- A new phrase's reading card waits until you know the words in it; the word bank says which.

**1.16** (2026-11-08)
- Dialogues rotate: a new one each day while there are new ones, then the one you did longest ago. They open once you know most of their words, and each says whether it's new or when you last did it.
- 12 new everyday dialogues (Are you busy?, Who is this?, What shall we eat?, Buying apples, A movie tomorrow…), 31 in all.

**1.15** (2026-11-08)
- Home shows what you're working on: your tone step with your last 20 answers, and the characters you mix up.
- The end screen sums up the session: reviews, tone progress, and characters coming back tomorrow.
- Tones now come before the dialogue. Dialogues hide the English while you read along (tap to show).
- Look-alikes are pickier (no more 百 / 十) and put the ones you actually miss first. The word bank shows sentence structure and look-alikes.

**1.14** (2026-11-08)
- Reading items in the Speak step are recall again (think, then reveal), and each tricky character brings its look-alike as its own item, so you tell them apart by remembering, not picking.
- Answers lead with what helps for that card: look-alikes and how it's built come right under a character; sentence structure opens where the sentence was tested and stays one tap away elsewhere; tidier phrase answers and grade notes.
- Tone ladder shows your step, what's next, and your last 20 answers.

**1.13** (2026-11-08)
- Tone ladder: tones two at a time (most distinct pairs first), 30 quick trials, move up at 80%; a miss plays what you heard beside what you picked.
- Look-alike characters: "Don't mix up" on reading answers; reading items in the Speak drill ask you to pick the meaning from look-alikes; characters you've missed often come back every session until solid; look-alikes aren't introduced on the same day.

**1.12** (2026-11-08)
- Sentence parts: each word's sentence is broken into labelled, colour-coded blocks (Subject, When, Where, How, Verb, Object, particles) with the English for every word. Shown in lessons; on review answers until you hide it.

**1.11** (2026-11-08)
- New words come in sentences made of words you already know (at most one other new word, shown as "Not learned yet"). Common words (这 有 在 去 想 了 和 吧 太 买…) are taught first; 77 sentences rewritten; names and non-HSK 1 words removed. The next new words are picked to fit what you've learned.
- Speaking asks for the word alone until you can say it, then its sentence. Sentences get more time (up to 15 s), and **More time** adds 5 s.
- Each card says what to grade: a word's cards grade only that word, never the rest of the sentence; a tone slightly off is Hard. Sentence reading cards grade the whole sentence.
- Shadowing a new word: the word twice, then the sentence twice.
- Fix: a hook order bug in the New words step.

**1.10** (2026-11-04)
- Motion: feedback bursts for right answers (with streaks), a gentle note for misses, smooth countdowns, card and answer transitions, tone pop/shake, the done seal's stamp and ink splash, home entrance.

**1.9** (2026-11-04)
- Growth chart on the home screen: one ink square per item on the day you learned it, darkening as it sticks; switch between Say, Hear and Read; tap a day to see its words.

**1.8** (2026-11-02)
- The tone drill focuses on the tones you miss most and says which one it's working on.

**1.7** (2026-11-02)
- Words missed on a read card come back in the Speak drill as quick reading items, with the character breakdown. Read cards ask for meaning only; tones don't count.
- Extra practice says it does any reviews still due.

**1.6** (2026-11-02)
- Pause mid-session or mid-recall: tap the timer. Auto-pauses on leaving the app or after 2 minutes with no taps or audio, and away time isn't counted. Step time caps now use active time.

**1.5** (2026-11-01)
- Light / dark / system theme choice in Settings → Appearance.

**1.4.1** (2026-11-01)
- Speaking prompts (Speak review cards, Speak drill, quick recall) say "Say this sentence" or "Say this phrase" and name the word a sentence is built around; the answer underlines that word. The learner couldn't tell whether to recall the word or the sentence.

**1.4** (2026-11-01)
- Quick recall: an optional 5-minute, ungraded speaking recall of today's new items plus the weakest older ones, best a few hours after the session; misses come first in the next review.
- "Practise anyway" is now "Extra practice", with a description of what it runs and that it doesn't change the schedule. Home groups the optional extras after the session.
- Week seals don't mark days before you started as missed.

**1.3** (2026-11-01)
- Redesign: ink-on-paper system with light/dark tokens; tone-coloured pinyin everywhere; tone drill with pitch contours; the week as red seals with a stamp on finishing; Chinese set in a self-hosted Noto Serif SC subset; SVG icons instead of emoji; actions docked at the bottom of every session step; countdown rings; word bank rows that fit phrases, 听说读句 skill marks and strength bars; settings as grouped lists; new 每天 seal app icon.

**1.2** (2026-11-01)
- Character breakdowns on read/sentence cards, new-word lessons and the word bank, from Make Me a Hanzi.
- Review cap 8 → 12 min (simulation showed reviews passing 8 min by week 3–4); Speak drill retires at 3 hits (cap 8 min).
- Optional easy-listening step; "use it today" phrase on the end screen. Default session length 30 min.

**1.1.1** (2026-11-01)
- Fix: graded cards came due again 1–10 min later (FSRS learning steps), so the home screen never said Done and the next day's new words were paused as "behind". Steps are off; affected cards move to the next day on load.
- Rating buttons say what each means (Again = missed it, Hard = got it slowly). The learner didn't know the difference between Again and Hard until day 2.

**1.1** (2026-10-31)
- Update button + version display; checks for updates on foreground.
- Role-play in dialogues; 9 early phrase-based dialogues (first unlocks on day 1).
- Tone drill: two-syllable words, 4 voices. Sentence-reading cards. Audio speed suggestion.
- Word bank with per-skill strength. Streak on the end screen; "Done for today" state.
- New cards first due the next day; at-risk reviews first; fewer new words when behind.
- "I know it" check for new items; speaking-first reviews; 58 phrases; whisper-friendly prompts.
- Audio speed setting (85% default); Speak countdown 5–12 s by length.
- Fixes: permanent content ids, audio regenerates on text change, shared sentences, ambiguous tone-drill characters, backup reminder, Speak countdown skipping.

**1.0** — HSK 1 PWA: reviews (FSRS), new words, speak drill, dialogues, tones; neural audio.

Word list source: [complete-hsk-vocabulary](https://github.com/drkameleon/complete-hsk-vocabulary) (MIT), 2026 HSK level 1. Example sentences, phrases, dialogues, pinyin and translations written for this app. Character breakdowns: [Make Me a Hanzi](https://github.com/skishore/makemeahanzi) `dictionary.txt` (LGPL-3.0, from Unihan and CJKlib); see `src/data/chars.LICENSE.txt`. Chinese typeface: [Noto Serif SC](https://github.com/google/fonts/tree/main/ofl/notoserifsc) (SIL OFL 1.1, `public/fonts/OFL.txt`).

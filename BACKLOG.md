# Ideas for later

Not built yet.

## Smaller ideas

- **After HSK 1:** HSK 2 words, built the same way.
- **More phrases:** a second set, or short sentences around common grammar words.
- **Long phrases in pieces:** build up from the end (什么意思 → 这是什么意思？).
- **Saying tones:** repeat a word while its melody is on screen. No recording.
- **Harder tone voices:** keep one in the mix even when it's difficult.
- **Automatic Easy:** grade very fast right answers as Easy, if the review log shows it's safe.
- **Check Read again:** see whether new characters are remembered better the next day since 1.35.

## Conversation practice with an AI partner
Real-life scenarios (ordering coffee, a taxi, meeting someone) played with a language model that adapts: it speaks only with words you've learned (plus at most one new one, glossed), keeps turns short, rephrases when you're stuck, corrects gently, and ends with a summary (words you missed, a better way to say what you said). Task-based practice is what the phrases and dialogues are for; this makes it two-way and unscripted.

What the model needs from the app: the words and phrases learned (hanzi, pinyin, English), the weakest ones to work in, the scenario, and the level rules. The app builds that as a prompt.

Options, simplest first:
1. **Copy a prompt into a Claude chat (start here).** A "Practice a conversation" screen: pick a scenario, the app copies a prompt with your words and opens Claude (app or claude.ai). Speaking works through the Claude app's voice mode. No API key, no cost beyond the subscription, nothing to host. Downsides: leaves the app; the summary doesn't come back on its own (could paste a short code back in to flag missed words).
2. **A claude.ai artifact page.** A small published page that talks to Claude through the artifact runtime with the learner's own account: no API key, stays one tap from the app (link), and can keep its own history of conversations. Text first; voice through the browser's speech features.
3. **In the app, calling the Claude API directly** with the learner's own API key stored on the device (browser access is allowed with an opt-in header). A small, fast model (Haiku) is enough for HSK 1–2 conversations and costs very little per conversation. Fully integrated (misses can flag cards), but the key lives in the browser: fine for personal use, not for sharing the app.
4. **The same through a tiny proxy** (e.g. a serverless function holding the key). Safer key, shareable, but something to host and pay for.
5. **On-device model** (a small Chinese-capable model running in the browser via WebGPU). Offline and free, but a ~1 GB download, slow on phones, and noticeably weaker conversation.
6. **Real-time voice models** (speech in, speech out, low latency). The most natural, but the costliest and most complex; worth it only once text conversations prove useful.

Voice: the app is no-mic by design (whisper-friendly, used in public). Typing pinyin or characters keeps that; voice input (browser speech recognition, or the Claude app's voice mode in option 1) would be opt-in.

## Grind mode (audio-only practice while gaming)
Practise hands-free while playing something that doesn't need full attention. Home-screen button opens a screen with three loops over **already-studied** items (new material learns poorly under divided attention, Craik et al. 1996):

| Loop | Audio | Grades |
|---|---|---|
| Recall | English → think/whisper → Mandarin ×2 | speak card |
| Listen | Mandarin → think → English → Mandarin | listen card |
| Shadow | Mandarin → repeat → again | none |

- **One continuous MP3 track** per batch (≈15 items, each twice), so it keeps playing with the screen locked / browser in the background, where iOS throttles timers. Clips are CBR MPEG-2 L3, 24 kHz, 48 kbps mono with no ID3/Xing headers, so they join byte-for-byte; silence = repeated empty frames (`FF F3 64 C4` + 140 zero bytes, 24 ms each). Prototyped and verified with ffmpeg: decodes cleanly, timing exact. Keep a cue timeline (item, start, answer time) for display and grading. Build the next track halfway through the current one.
- **Hands-free grading (optional)** via Media Session: next track = got it (Good), previous track = missed (Again), applied to the item whose answer most recently started; once per item per session. Works with AirPods, the lock screen, and PC keyboard media keys even while the game has focus. Ungraded items never touch the schedule.
- **Lock-screen metadata** shows the English prompt (recall) or "What does it mean?" (listen), never the answer before it plays.
- **English audio**: `en-<key>` clips (~350, ~5 MB) from `en-US-AriaNeural`; strip notes like "(you'll hear this)" and read "a / b" as "a, or b".
- **iOS playback unlock**: play a few silent frames inside the Start tap so the element may play after the async track build.
- **Per device**: progress stays per device; on a PC, import the phone's backup once to have studied words.
- **To verify on a real iPhone**: playback continues across the track-to-track switch while locked.
- Personal use only; avoid using a game's name or branding in the app.

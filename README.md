# Mandarin Daily (每天)

An iPhone app for learning Mandarin in about 30 minutes a day. It teaches the 294 words of the new HSK 1 (2026) and 58 everyday phrases.

It works offline, installs from the browser, and needs no account, server or paid service.

**Version 2.0** · [Changelog](CHANGELOG.md) · [Why it works this way](docs/DECISIONS.md) · [Ideas for later](BACKLOG.md)

## What it's good for

- Conversation, travel and daily life, not exams
- Practising anywhere: you can whisper, and there is no microphone
- Reading characters, not writing them

## A daily session

| Step | Time | What you do |
|---|---|---|
| Review | up to 18 min | Go over words that are due: hear them, say them, read them |
| New words | about 5 min | Learn 5 words and 2 phrases, or skip the ones you know |
| Speak | up to 6 min | See English, say it in Mandarin, hear the answer |
| Tones | about 5 min | Hear a word, pick its tone |
| Dialogue | about 4 min | Listen, read along, repeat, then play one of the speakers |
| Read again | about 1 min | Read today's new words once more |
| Listening | 8 min, optional | Watch a beginner video on YouTube (needs internet) |

After the session you can also do:

- **Quick recall** (5 min): today's words from memory. Best a few hours later.
- **Clear reviews**: finish any reviews left over.
- **Extra practice** (10 min): more speaking, tones and a dialogue.

**Show a friend**, on the home screen, is a two-minute demo for someone who knows no Chinese. It never changes your progress.

## How it decides what to show you

- **Reviews come back just before you'd forget them**, using a method called [FSRS](https://github.com/open-spaced-repetition/ts-fsrs). Listening, speaking and reading are tracked separately for each word.
- **You grade each card:** Again = missed it. Hard = got it slowly. Good = got it. Easy = instantly.
- **One card per word a day**, so one card doesn't give away the next.
- **New words come in sentences you can mostly read already.**
- **Your weak spots get more practice:** tones you mix up, and characters that look alike.
- **Missing a day only costs the streak.** If reviews pile up, new words slow down until you catch up.

## The design

The look is called **Sunrise**, and each part means something:

- **Sky:** how far you are through the session. The sun comes up when you finish.
- **Mountain:** every HSK 1 word. The better you know a word, the brighter it is. Tap one to hear it.
- **Path:** the melody of the word being spoken. It stays flat until you answer, so it never gives away the tone.
- **Xiǎojī the chick:** runs along the path and cheers when you're right.

## Put it on your iPhone

1. Open the site in **Safari**.
2. Tap Share → **Add to Home Screen**.
3. Always open it from that icon.
4. Turn off silent mode, or you won't hear anything.

When a new version is ready, the home screen shows an **Update** button.

## Keep your progress safe

Progress is saved only on your device and never sent anywhere. App updates don't touch it, but you will lose it if you:

- delete the app from the home screen
- clear Safari's website data
- move the site to a new address

**Back up every week:** Settings → Export backup. Use Import backup to restore it or move to another device.

## Run it on your computer

```bash
npm install
npm run dev      # opens at http://localhost:5173
npm run build    # makes the finished site in dist/
```

Pushing to `main` deploys the site.

## Change the words, phrases or dialogues

1. Edit the files in `content/`.
2. Run:

```bash
npm run data     # checks your edits and rebuilds the app's data
npm run audio    # records new or changed text (needs: pip install edge-tts)
npm run pitch    # measures the melodies (needs: ffmpeg, pip install numpy)
```

If you added a character the app didn't have before, also run `npm run chars` and rebuild the Chinese font with `scripts/build-font.py`.

**Never change or reuse an id:** progress and audio depend on them. For a new word or phrase, leave the id empty and `npm run data` fills it in.

File formats and writing rules: [docs/CONTENT.md](docs/CONTENT.md).

## Where things are

| Path | What's there |
|---|---|
| `content/` | Words, phrases and dialogues |
| `scripts/` | Tools that build the data, audio, melodies and fonts |
| `public/` | Audio, fonts and icons |
| `src/App.tsx` | Home and settings |
| `src/Session.tsx` | The daily session |
| `src/Recall.tsx` | Quick recall |
| `src/WordBank.tsx` | Word bank |
| `src/Demo.tsx` | Show a friend |
| `src/store.ts` | Saved progress and scheduling |
| `src/world/` | Sky, mountain, path and chick |
| `src/index.css` | Colours and styles |

## Working on it

- **This repo is public.** Never commit backups, study results or personal details.
- Keep this README short. Reasons go in `docs/DECISIONS.md`, releases in `CHANGELOG.md`.
- For each release, raise the version in `package.json` and at the top of this file.
- Ask before committing or pushing.
- `npm run lint` shows 3 known warnings. Don't add more.
- `scripts/fit-fsrs.py` tunes the review schedule to a backup. Paste its numbers into `FITTED_W` in `src/store.ts` only if they beat the defaults.

## Credits

- Word list: [complete-hsk-vocabulary](https://github.com/drkameleon/complete-hsk-vocabulary) (MIT)
- Character breakdowns: [Make Me a Hanzi](https://github.com/skishore/makemeahanzi) (LGPL-3.0, see `src/data/chars.LICENSE.txt`)
- Fonts: [Gabarito](https://github.com/google/fonts/tree/main/ofl/gabarito) and [Noto Serif SC](https://github.com/google/fonts/tree/main/ofl/notoserifsc) (SIL OFL 1.1, licences in `public/fonts/`)

Sentences, phrases, dialogues and translations were written for this app.

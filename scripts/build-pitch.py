"""Measure the pitch of every word, phrase and sentence clip, as public/pitch.json.

The Sunrise screens draw a clip's melody as a hill (src/world/pitch.ts). Run after `npm run audio`:
    npm run pitch
Needs: ffmpeg, pip install numpy

Only the female voices (Xiaoxiao, and Xiaoyi for v2-): the male ones (v1-, v3-) are creaky, so the pitch is
found in too few of their clips. The app draws the textbook tone shapes for those.

Format: {key: [segment, ...]}, one segment per syllable for items of up to 4 syllables, so each can take
its tone's colour; longer ones are a single segment (a syllable split wrongly would colour the rest of the
sentence wrongly). A segment is [start, end, v, v, ...]: times in 1/100 s, then evenly spaced pitch values
in quarter semitones (relative to 200 Hz).
"""
import json, re, subprocess
from multiprocessing import Pool
from pathlib import Path
import numpy as np

SR, HOP = 16000, 160
V = 'aeiouüvāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ'
SYLLABLE = re.compile(f'(?:zh|ch|sh|[bpmfdtnlgkhjqxzcsryw])?[{V}]+(?:ng(?![{V}])|n(?![{V}])|r(?![{V}]))?', re.I)
MAX_SPLIT = 4


def pcm(path):
    raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', path, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(float) / 32768


def yin(x, fmin=75, fmax=420, win=640):
    """Pitch (Hz, nan where unvoiced) and loudness every 10 ms."""
    lo, hi = SR // fmax, SR // fmin
    f0, rms = [], []
    for i in range(0, len(x) - win - hi, HOP):
        f = x[i:i + win + hi]
        a = f[:win]
        e = np.sqrt((a ** 2).mean())
        rms.append(e)
        if e < 0.012:
            f0.append(np.nan)
            continue
        sq = np.concatenate([[0], np.cumsum(f ** 2)])
        d = np.maximum((a ** 2).sum() + (sq[win:win + hi] - sq[:hi]) - 2 * np.correlate(f[:win + hi - 1], a, 'valid')[:hi], 0)
        cm = np.ones(hi)
        cm[1:] = d[1:] * np.arange(1, hi) / np.maximum(np.cumsum(d[1:]), 1e-12)
        dips = [t for t in range(lo, hi - 1) if cm[t] < 0.25 and cm[t] <= cm[t - 1] and cm[t] <= cm[t + 1]]
        f0.append(SR / dips[0] if dips else np.nan)
    return np.array(f0), np.array(rms)


def split(segs, rms, n):
    """Voiced runs as exactly n syllables: join the closest, or cut where it's quietest (牛奶 is one run)."""
    segs = [list(s) for s in segs]
    while len(segs) > n:
        # A stray scrap joins its neighbour first, then the runs with the smallest gap between them.
        i = min(range(len(segs) - 1), key=lambda i: (segs[i + 1][0] - segs[i][1]) + min(segs[i][1] - segs[i][0], segs[i + 1][1] - segs[i + 1][0]))
        segs[i:i + 2] = [[segs[i][0], segs[i + 1][1]]]
    soft = np.convolve(rms, np.ones(5) / 5, 'same')
    while len(segs) < n:
        i = max(range(len(segs)), key=lambda i: segs[i][1] - segs[i][0])
        a, b = segs[i]
        m = (b - a) * 0.28
        lo, hi = int(a + m), int(b - m) + 1
        if hi - lo < 2:
            return None
        c = lo + int(np.argmin(soft[lo:hi]))
        segs[i:i + 1] = [[a, c], [c + 1, b]]
    return segs


def measure(job):
    key, syllables = job
    f0, rms = yin(pcm(f'public/audio/{key}.mp3'))
    if not np.isfinite(f0).any():
        return key, None
    st = 12 * np.log2(f0 / 200)
    st[np.abs(st - np.nanmedian(st)) > 11] = np.nan  # octave errors
    idx = np.where(~np.isnan(st))[0]
    if len(idx) < 6:
        return key, None
    runs, cur = [], [idx[0], idx[0]]
    for a, b in zip(idx, idx[1:]):
        if b - a > 4:
            runs.append(cur)
            cur = [b, b]
        cur[1] = b
    runs = [r for r in runs + [cur] if r[1] - r[0] >= 3]
    if not runs:
        return key, None
    st = np.interp(np.arange(len(st)), idx, st[idx])  # small gaps
    st = np.array([np.median(st[max(0, i - 2):i + 3]) for i in range(len(st))])
    segs = split(runs, rms, syllables if syllables <= MAX_SPLIT else 1) or split(runs, rms, 1)
    out = []
    for a, b in segs:
        # The first and last frames of a syllable can catch its consonant: drop them if they jump.
        while b - a > 8 and abs(st[a] - st[a + 2]) > 2.5:
            a += 1
        while b - a > 8 and abs(st[b] - st[b - 2]) > 2.5:
            b -= 1
        n = max(4, min(60, (b - a) // 3))
        out.append([int(a), int(b)] + [int(round(v * 4)) for v in np.interp(np.linspace(a, b, n), np.arange(len(st)), st)])
    return key, out


if __name__ == '__main__':
    have = set(json.loads(Path('public/audio/manifest.json').read_text()))
    count = lambda py: len(SYLLABLE.findall(py))
    jobs = {}
    for w in json.loads(Path('src/data/words.json').read_text('utf8')) + json.loads(Path('src/data/phrases.json').read_text('utf8')):
        for k in [w['id']] + [f'v{v}-{w["id"]}' for v in (2,)]:
            jobs[k] = count(w['pinyin'])
        jobs[f'{w["id"]}s'] = count(w['sentence']['py'])
    with Pool() as pool:
        out = dict(pool.map(measure, sorted((k, n) for k, n in jobs.items() if k in have), chunksize=16))
    missing = [k for k, v in out.items() if not v]
    out = {k: v for k, v in out.items() if v}
    path = Path('public/pitch.json')
    path.write_text(json.dumps(out, separators=(',', ':')))
    print(f'{path}: {len(out)} clips, {path.stat().st_size // 1024} KB; no pitch found in {missing or "none"}')

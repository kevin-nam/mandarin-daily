"""Fit FSRS parameters to a backup's review log, one set per card kind, and print them for src/store.ts.

    python3 -m venv .venv && .venv/bin/pip install fsrs-rs-python
    .venv/bin/python scripts/fit-fsrs.py path/to/mandarin-backup.json

Uses only cards whose whole history is in the review log (items introduced on or after the log's
first day), since FSRS needs a card's first rating. Days follow the app's (4 am local, this machine's
time zone). First stabilities (w0-w3) are capped at CAP days: beyond the longest gap the data has
seen, a fitted value is a guess. Prints log loss and calibration error (RMSE over bins) for the
default parameters, the fit, and the capped fit, on all reviews and on reviews held out by time.
"""
import collections
import datetime as dt
import json
import sys

import fsrs_rs_python as F

CAP = 10.0
KINDS = ['listen', 'speak', 'read', 'sentence']


def app_day(ms):
    return (dt.datetime.fromtimestamp(ms / 1000) - dt.timedelta(hours=4)).date()


def histories(backup):
    log, history = backup['reviewLog'], backup['history']
    intro, i = {}, 0
    for day in sorted(history):
        h = history[day]
        n = h.get('newWords', 0) + h.get('newPhrases', 0) + h.get('known', 0)
        for item in backup['introduced'][i:i + n]:
            intro[item] = day
        i += n
    start = app_day(min(x[0] for x in log)).isoformat()
    seqs = collections.defaultdict(list)
    for x in sorted(log):
        seqs[x[1]].append((app_day(x[0]), x[2]))
    out = {}
    for key, reviews in seqs.items():
        if intro.get(key.split(':')[0], '0') < start:
            continue
        r, last = [], None
        for day, grade in reviews:
            if day == last:  # one grade a day: the app schedules whole days
                continue
            r.append((grade, 0 if last is None else (day - last).days))
            last = day
        out[key] = r
    return out


def items(seqs, keys):
    return [F.FSRSItem([F.FSRSReview(g, d) for g, d in seqs[k]][:i]) for k in keys for i in range(2, len(seqs[k]) + 1)]


def main(path):
    seqs = histories(json.load(open(path)))
    print(f'// {len(seqs)} cards with full history, {sum(map(len, seqs.values()))} reviews')
    fitted = {}
    for kind in KINDS:
        it = items(seqs, [k for k in seqs if k.endswith(':' + kind)])
        p = F.FSRS(F.DEFAULT_PARAMETERS).compute_parameters(it, enable_short_term=False)
        capped = [min(x, CAP) for x in p[:4]] + list(p[4:])
        ev = {name: F.FSRS(w).evaluate(it) for name, w in [('default', F.DEFAULT_PARAMETERS), ('fitted', p), ('capped', capped)]}
        cv = F.evaluate_with_time_series_splits(it, enable_short_term=False)
        print(f'// {kind}: {len(it)} predictions; log loss / calibration ' + ', '.join(f'{n} {e.log_loss:.3f}/{e.rmse_bins:.3f}' for n, e in ev.items())
              + f'; fitted on held-out time splits {cv.log_loss:.3f}/{cv.rmse_bins:.3f}')
        fitted[kind] = [round(x, 4) for x in capped]
    print('const FITTED_W: Record<CardKind, number[]> = {')
    for kind, w in fitted.items():
        print(f"  {kind}: [{', '.join(f'{x:g}' for x in w)}],")
    print('}')


if __name__ == '__main__':
    main(sys.argv[1])

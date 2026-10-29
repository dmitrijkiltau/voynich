#!/usr/bin/env python3
"""Evaluate the blind coherence test.

Usage:  python3 analyse.py bewertungen_rater1.csv [bewertungen_rater2.csv ...]

Each CSV is a filled copy of bewertungen.csv (id, zusammenhang_1_5, echter_text_j_n, notiz).
Pre-registered decision rule (see README): the loophole "sequences carry meaning"
stays OPEN only if Voynich passages score higher than BOTH Markov-2 and Naibbe
passages on mean coherence, one-sided permutation test p < 0.05 each.
Otherwise it is CLOSED for this test.
"""
import csv, os, random, sys
from statistics import mean

H = os.path.dirname(os.path.abspath(__file__))
key = {r['id']: r['gruppe'] for r in csv.DictReader(open(os.path.join(H, 'schluessel.csv'), encoding='utf-8'))}

def load(path):
    out = {}
    for r in csv.DictReader(open(path, encoding='utf-8')):
        z = (r.get('zusammenhang_1_5') or '').strip()
        e = (r.get('echter_text_j_n') or '').strip().lower()
        if r['id'] in key and z:
            out[r['id']] = (float(z), 1.0 if e.startswith('j') else 0.0 if e.startswith('n') else None)
    return out

raters = [load(p) for p in sys.argv[1:]]
if not raters:
    sys.exit(__doc__)
ids = [i for i in key if all(i in r for r in raters)]
missing = [i for i in key if i not in ids]
if missing:
    print(f'Warning: {len(missing)} passages not rated by every rater, left out: {", ".join(missing)}')

coh = {i: mean(r[i][0] for r in raters) for i in ids}
real = {i: mean(x for x in (r[i][1] for r in raters) if x is not None) if any(r[i][1] is not None for r in raters) else None
        for i in ids}

def group(g, d):
    return [d[i] for i in ids if key[i] == g and d[i] is not None]

def perm_p(a, b, n=20000, seed=1):
    """one-sided: P(mean(a) - mean(b) >= observed) under label exchange"""
    obs = mean(a) - mean(b)
    pool, k = a + b, len(a)
    rng = random.Random(seed)
    hits = 0
    for _ in range(n):
        rng.shuffle(pool)
        if mean(pool[:k]) - mean(pool[k:]) >= obs - 1e-12:
            hits += 1
    return obs, (hits + 1) / (n + 1)

print(f'Raters: {len(raters)}   passages evaluated: {len(ids)}\n')
print(f'{"Group":10} {"n":>3} {"coherence (mean)":>17} {"share \'real text\'":>18}')
for g in ('Voynich', 'Markov-2', 'Naibbe'):
    c, r = group(g, coh), group(g, real)
    print(f'{g:10} {len(c):3d} {mean(c):17.2f} {(mean(r) * 100 if r else float("nan")):17.0f} %')

print()
res = {}
for other in ('Markov-2', 'Naibbe'):
    d, p = perm_p(group('Voynich', coh), group(other, coh))
    res[other] = p
    print(f'Voynich vs {other:9}: difference in coherence {d:+.2f}, one-sided p = {p:.4f}')
    r1, r2 = group('Voynich', real), group(other, real)
    if r1 and r2:
        d2, p2 = perm_p(r1, r2)
        print(f'{"":23}  difference in "real text" share {d2 * 100:+.0f} pp, one-sided p = {p2:.4f}')

if len(raters) >= 2:
    # inter-rater agreement: mean pairwise Spearman over passages
    def ranks(v):
        s = sorted(range(len(v)), key=lambda i: v[i]); r = [0.0] * len(v); i = 0
        while i < len(s):
            j = i
            while j + 1 < len(s) and v[s[j + 1]] == v[s[i]]: j += 1
            for k in range(i, j + 1): r[s[k]] = (i + j) / 2
            i = j + 1
        return r
    def spearman(a, b):
        ra, rb = ranks(a), ranks(b); ma, mb = mean(ra), mean(rb)
        num = sum((x - ma) * (y - mb) for x, y in zip(ra, rb))
        den = (sum((x - ma) ** 2 for x in ra) * sum((y - mb) ** 2 for y in rb)) ** 0.5
        return num / den if den else float('nan')
    vals = [spearman([a[i][0] for i in ids], [b[i][0] for i in ids])
            for k, a in enumerate(raters) for b in raters[k + 1:]]
    print(f'\nInter-rater agreement (mean Spearman): {mean(vals):.2f}')

print('\nPre-registered decision:')
if all(p < 0.05 for p in res.values()):
    print('  OPEN - Voynich passages read as more coherent than both controls. Sequence-level meaning remains a live possibility.')
else:
    print('  CLOSED - Voynich passages are not rated more coherent than both controls. The readings show no sequence-level signal in this test.')

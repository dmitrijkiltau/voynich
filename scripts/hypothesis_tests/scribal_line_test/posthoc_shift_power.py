#!/usr/bin/env python3
"""POST HOC (after seeing result.json; not frozen): what would `shift` show if the manuscript had a per-line
vocabulary? Synthetic text (i.i.d. Zipf words) on the line lengths of the first Voynich window; with probability p
a word is copied (a) from earlier in the same line, or (b) from the preceding k words regardless of lines, k = mean
line length. p is set so that `line` matches the manuscript median. 40 seeds each."""
import json, os, random, statistics, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.abspath(os.path.join(HERE, '..')))
import run_test as T
P, M, expect = T.P, T.M, T.expect

frozen = json.load(open(P.in_path(HERE, 'result.json')))
target = frozen['summary']['line']['voynich']['median']
lines, _para = T.voynich_lines()
lengths = [len(l) for l in M.cut(lines, T.SIZE)]
types = len({w for l in M.cut(lines, T.SIZE) for w in l})
vocab = [f'w{i}' for i in range(types)]
weights = [1 / (i + 1) for i in range(types)]
k = round(sum(lengths) / len(lengths))


def generate(kind, p, seed):
    rng = random.Random(seed)
    pool = iter(rng.choices(vocab, weights, k=sum(lengths)))
    flat, out = [], []
    for n in lengths:
        line = []
        for _ in range(n):
            w = next(pool)
            source = line if kind == 'per_line' else flat[-k:]
            if source and rng.random() < p:
                w = rng.choice(source)
            line.append(w)
            flat.append(w)
        out.append(line)
    return out


results = {}
for kind in ('per_line', 'sliding'):
    lo, hi = 0.0, 0.9
    for _ in range(14):
        mid = (lo + hi) / 2
        value = statistics.mean(M.measure(generate(kind, mid, 500 + s), expect)['line'] for s in range(8))
        lo, hi = (mid, hi) if value < target else (lo, mid)
    p = (lo + hi) / 2
    runs = [M.measure(generate(kind, p, s), expect) for s in range(40)]
    results[kind] = {'p': p}
    for key in ('line', 'shift', 'rep'):
        v = sorted(r[key] for r in runs)
        results[kind][key] = {'mean': statistics.mean(v), 'min': v[0], 'max': v[-1]}
ms = {key: frozen['summary'][key]['voynich'] for key in ('line', 'shift', 'rep')}
json.dump({'target_line': target, 'k': k, 'voynich': ms, 'synthetic': results},
          open(P.out_path(HERE, 'posthoc_shift_power_result.json'), 'w'), indent=1)
for kind, r in results.items():
    print(kind, 'p', round(r['p'], 3), {key: (round(r[key]['mean'], 3), round(r[key]['min'], 3), round(r[key]['max'], 3)) for key in ('line', 'shift', 'rep')})
print('voynich', {k2: {a: round(b, 3) for a, b in v.items()} for k2, v in ms.items()})

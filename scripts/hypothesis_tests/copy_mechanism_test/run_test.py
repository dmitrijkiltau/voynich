#!/usr/bin/env python3
"""Weg 3 runner (DESIGN.md, design.sha256). Run once."""
import collections, json, math, os, random, sys
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')))  # scripts/hypothesis_tests
import word_order_paths as P
import zipf_reference as zr
import head_removal as W1
HERE = os.path.dirname(os.path.abspath(__file__)); SEEDS = range(20)

def H(c, n): return -sum(v / n * math.log2(v / n) for v in c.values())

def metrics(t):
    n = len(t); pairs = list(zip(t, t[1:])); pc = collections.Counter(pairs); fc = collections.Counter(a for a, _ in pairs); m = len(pairs)
    rep1 = sum(1 for a, b in pairs if a == b) / m
    win = collections.Counter(); near = 0
    for i, w in enumerate(t):
        if win[w] > 0: near += 1
        win[w] += 1
        if i >= 10: win[t[i - 10]] -= 1
    seen, xs, ys, cp = set(), [], [], 500
    for i, w in enumerate(t, 1):
        seen.add(w)
        if i >= cp: xs.append(math.log(i)); ys.append(math.log(len(seen))); cp = int(cp * 1.25) + 1
    mx, my = sum(xs) / len(xs), sum(ys) / len(ys)
    heaps = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)
    z = zr.zipf_stats(t)
    return {'rep1': rep1, 'near10': near / n, 'bigr': len(pc) / m, 'hcond': H(pc, m) - H(fc, m), 'heaps': heaps, 'alpha': z['alpha'], 'hapax': z['hapax'] / z['types']}

def full(t):
    b = metrics(t); acc = {k: [] for k in ('rep1', 'bigr', 'hcond')}
    for s in range(10):
        u = t[:]; random.Random(1000 + s).shuffle(u); m = metrics(u)
        for k in acc: acc[k].append(m[k])
    for k, g in (('rep1', 'G1'), ('bigr', 'G3'), ('hcond', 'G4')): b[g] = b[k] - sum(acc[k]) / len(acc[k])
    return b

def mech(kind, base, p, rng):
    out = []
    for i, w in enumerate(base):
        if out and rng.random() < p:
            if kind == 'E': out.append(out[-1])
            else:
                d = 1
                while rng.random() > 1 / 3 and d < len(out): d += 1
                out.append(out[-d])
        else: out.append(w)
    return out

def rep1_of(t): return sum(1 for a, b in zip(t, t[1:]) if a == b) / (len(t) - 1)

def calibrate(kind, calib, target):
    lo, hi = 0.0, 0.5
    for _ in range(12):
        mid = (lo + hi) / 2; vals = []
        for s in range(5):
            b = calib[:]; random.Random(500 + s).shuffle(b); vals.append(rep1_of(mech(kind, b, mid, random.Random(900 + s))))
        if sum(vals) / 5 < target: lo = mid
        else: hi = mid
    return (lo + hi) / 2

def main():
    tb, _h, _l = W1.stream_B(); calib, test = tb[:15000], tb[15000:30000]
    target = rep1_of(calib); ms = full(test)
    res = {'design_sha256': open(os.path.join(HERE, 'design.sha256')).read().split()[0], 'calibration_target_rep1': target, 'manuscript_test_half': ms, 'models': {}}
    keys = ['rep1', 'near10', 'bigr', 'hcond', 'G1', 'G3', 'G4', 'heaps', 'alpha', 'hapax']
    for kind in ('S', 'E', 'L'):
        p = 0.0 if kind == 'S' else calibrate(kind, calib, target); runs = []
        for s in SEEDS:
            b = test[:]; random.Random(s).shuffle(b)
            runs.append(full(b if kind == 'S' else mech(kind, b, p, random.Random(100 + s))))
        row = {}
        for k in keys:
            v = [r[k] for r in runs]; lo, hi = min(v), max(v)
            row[k] = {'mean': sum(v) / len(v), 'min': lo, 'max': hi, 'manuscript': ms[k], 'reproduced': lo <= ms[k] <= hi}
        decisive = ['near10', 'bigr', 'hcond', 'G3', 'G4']
        n = sum(row[k]['reproduced'] for k in decisive)
        res['models'][kind] = {'param': p, 'table': row, 'decisive_reproduced': n, 'verdict': 'erklaert' if n == 5 else 'teilweise' if n >= 3 else 'nicht'}
    json.dump(res, open(P.out_path(HERE, 'result.json'), 'w'), indent=1)
    print('target rep1 (calib half)', round(target, 4))
    for k in keys: print(f"{k:7} ms {ms[k]:.4f}  " + '  '.join(f"{m}: {res['models'][m]['table'][k]['mean']:.4f} [{res['models'][m]['table'][k]['min']:.4f},{res['models'][m]['table'][k]['max']:.4f}] {'OK' if res['models'][m]['table'][k]['reproduced'] else '--'}" for m in 'SEL'))
    for m in 'SEL': print(m, 'param', round(res['models'][m]['param'], 4), res['models'][m]['decisive_reproduced'], res['models'][m]['verdict'])

main()

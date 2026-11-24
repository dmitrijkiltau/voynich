#!/usr/bin/env python3
"""Weg 5 runner (DESIGN.md). Run once."""
import collections, json, os, random, sys
src = open("/home/claude/work/weg3/run_weg3.py").read().replace("\nmain()\n", "\n")
ns = {"__file__": "/home/claude/work/weg3/run_weg3.py"}; exec(compile(src, "lib3", "exec"), ns)
full, W1 = ns["full"], ns["W1"]
src4 = open("/home/claude/work/weg4/run_weg4.py").read().replace("\nmain()\n", "\n")
ns4 = {"__file__": "/home/claude/work/weg4/run_weg4.py"}; exec(compile(src4, "lib4", "exec"), ns4)
gsplit = ns4["gsplit"]
HERE = os.path.dirname(os.path.abspath(__file__)); SM = 0.5
tb, _h, lines = W1.stream_B()
def lines_of(lo, hi):
    d = collections.OrderedDict()
    for t, l in zip(tb[lo:hi], lines[lo:hi]): d.setdefault(l[0], []).append(t)
    return list(d.values())
calib_lines, test_lines = lines_of(0, 15000), lines_of(15000, 30000)
fu = lambda w: gsplit(w)[0]; lu = lambda w: gsplit(w)[-1]
# slot lifts from calibration
cl = [l for l in calib_lines if len(l) >= 2]
F = collections.Counter(fu(w) for l in calib_lines for w in l); nF = sum(F.values())
units_f = list(F); units_l = {lu(w) for l in calib_lines for w in l}
pair = collections.Counter((lu(a), fu(b)) for l in cl for a, b in zip(l, l[1:])); ln = collections.Counter(lu(a) for l in cl for a, b in zip(l, l[1:]))
def lift_slot(l, f):
    return ((pair[(l, f)] + SM) / (ln[l] + SM * (len(units_f) + 1))) / ((F[f] + SM) / (nF + SM * (len(units_f) + 1)))
start = collections.Counter(fu(l[0]) for l in calib_lines); nS = sum(start.values())
def lift_start(f): return ((start[f] + SM) / (nS + SM * (len(units_f) + 1))) / ((F[f] + SM) / (nF + SM * (len(units_f) + 1)))
# word-pair lifts
wp = collections.Counter((a, b) for l in cl for a, b in zip(l, l[1:])); na = collections.Counter(a for l in cl for a, b in zip(l, l[1:])); nb = collections.Counter(b for l in cl for a, b in zip(l, l[1:])); NP = sum(wp.values())
def lift_word(a, b): return (wp[(a, b)] + 1) / (na[a] * nb[b] / NP + 1)
def order(line, kind, rng):
    pool = line[:]; out = []
    while pool:
        if kind == 'LN': ws = [1.0] * len(pool)
        elif not out:
            ws = [lift_start(fu(w)) if kind in ('V2', 'V4') else 1.0 for w in pool]
        else:
            p = out[-1]; ws = []
            for w in pool:
                x = 1.0
                if kind in ('V1', 'V2', 'V4'): x *= lift_slot(lu(p), fu(w))
                if kind in ('V3', 'V4'): x *= lift_word(p, w)
                ws.append(x)
        i = rng.choices(range(len(pool)), ws)[0]; out.append(pool.pop(i))
    return out
def build(kind, seed):
    rng = random.Random(seed); out = []
    for l in test_lines: out += order(l, kind, rng) if len(l) >= 2 else l
    return out
real = [w for l in test_lines for w in l]; ms = full(real)
keys = ['rep1', 'near10', 'bigr', 'hcond', 'G1', 'G3', 'G4']; dec = ['near10', 'bigr', 'hcond', 'G3', 'G4']
res = {'design_sha256': open(os.path.join(HERE, 'design.sha256')).read().split()[0], 'manuscript_test_half': ms, 'models': {}}
for kind in ('LN', 'V1', 'V2', 'V3', 'V4'):
    runs = [full(build(kind, s)) for s in range(20)]
    row = {k: {'mean': sum(r[k] for r in runs) / 20, 'min': min(r[k] for r in runs), 'max': max(r[k] for r in runs)} for k in keys}
    for k in keys: row[k]['reproduced'] = row[k]['min'] <= ms[k] <= row[k]['max']
    res['models'][kind] = {'table': row, 'decisive_reproduced': sum(row[k]['reproduced'] for k in dec)}
ln_m = res['models']['LN']['table']
for kind, m in res['models'].items():
    m['verdict'] = 'erklaert' if m['decisive_reproduced'] == 5 else 'teilweise' if m['decisive_reproduced'] >= 3 else 'nicht'
    m['closed_share'] = {k: (ln_m[k]['mean'] - m['table'][k]['mean']) / (ln_m[k]['mean'] - ms[k]) for k in ('G3', 'G4')}
json.dump(res, open(os.path.join(HERE, 'result.json'), 'w'), indent=1)
print('test lines', len(test_lines), 'calib pairs', NP)
for k in keys: print(f"{k:7} ms {ms[k]:.4f}  " + '  '.join(f"{n}: {res['models'][n]['table'][k]['mean']:.4f}{'*' if res['models'][n]['table'][k]['reproduced'] else ' '}" for n in res['models']))
for n, m in res['models'].items(): print(n, m['decisive_reproduced'], m['verdict'], {k: round(v, 2) for k, v in m['closed_share'].items()})

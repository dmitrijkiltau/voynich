#!/usr/bin/env python3
"""Weg 6 runner (DESIGN.md). Run once (checkpointing per subset)."""
import collections, json, math, os, random, sys
from multiprocessing import Pool
sys.path.insert(0, "/mnt/project"); sys.path.insert(0, "/home/claude/valscripts/zipf_validation"); sys.path.insert(0, "/home/claude/work")
import weg1_head_removal as W1
src4 = open("/home/claude/work/weg4/run_weg4.py").read().replace("\nmain()\n", "\n")
ns4 = {"__file__": "/home/claude/work/weg4/run_weg4.py"}; exec(compile(src4, "lib4", "exec"), ns4)
gsplit, MI = ns4["gsplit"], ns4["MI"]
HERE = os.path.dirname(os.path.abspath(__file__)); DRAWS = 40
def H(c, n): return -sum(v / n * math.log2(v / n) for v in c.values())
def rep_h(t):
    pairs = list(zip(t, t[1:])); m = len(pairs); pc = collections.Counter(pairs); fc = collections.Counter(a for a, _ in pairs)
    return sum(1 for a, b in pairs if a == b) / m, H(pc, m) - H(fc, m)
def shuf_stat(t, groups, seed, k):
    rs, hs = [], []
    for s in range(k):
        rng = random.Random(seed + s); u = t[:]
        if groups is None: rng.shuffle(u)
        else:
            for idx in groups:
                v = [t[i] for i in idx]; rng.shuffle(v)
                for i, x in zip(idx, v): u[i] = x
        r, h = rep_h(u); rs.append(r); hs.append(h)
    return sum(rs) / k, sum(hs) / k
def metrics(items):
    """items: list of (token, loc, is_p, k, n, para_first)."""
    t = [x[0] for x in items]; N = len(t)
    g = collections.OrderedDict()
    for i, x in enumerate(items): g.setdefault(x[1], []).append(i)
    groups = list(g.values())
    r, h = rep_h(t); rS, hS = shuf_stat(t, None, 100, 5); rL, hL = shuf_stat(t, groups, 200, 5)
    out = {'G1': r - rS, 'E1': (rL - rS) / (r - rS) if r != rS else None, 'G4': h - hS, 'share4': (hL - hS) / (h - hS) if h != hS else None}
    # K4/K5: boundary information
    lines = [[t[i] for i in idx] for idx in groups if len(idx) >= 2]
    def mi_pairs(ls):
        pr = [(gsplit(a)[-1], gsplit(b)[0]) for l in ls for a, b in zip(l, l[1:])]
        return pr
    pr = mi_pairs(lines); I = MI(pr); rng = random.Random(300); nulls = []
    for _ in range(20):
        sh = []
        for l in lines: u = l[:]; rng.shuffle(u); sh.append(u)
        nulls.append(MI(mi_pairs(sh)))
    out['I_excess'] = I - sum(nulls) / len(nulls)
    n = len(pr); jc = collections.Counter(pr); a = collections.Counter(x for x, _ in pr); b = collections.Counter(y for _, y in pr)
    out['yq_share'] = (jc[('y', 'q')] / n * math.log2(jc[('y', 'q')] * n / (a['y'] * b['q'])) / I) if jc[('y', 'q')] and I > 0 else 0.0
    within = [(u[i], u[i + 1]) for w in t for u in [gsplit(w)] for i in range(len(u) - 1)]
    out['ratio'] = I / MI(within)
    # K6: hapax enrichment (P loci)
    cnt = collections.Counter(t); cls = []
    for x in items:
        if not x[2]: cls.append(None)
        elif x[5]: cls.append('para_start')
        elif x[3] == 1: cls.append('line_first')
        elif x[3] == x[4]: cls.append('line_last')
        else: cls.append('middle')
    pos = [i for i, c in enumerate(cls) if c]; words = [t[i] for i in pos]; lab = [cls[i] for i in pos]
    def rates(ws):
        acc = {}
        for w, c in zip(ws, lab):
            e = acc.setdefault(c, [0, 0]); e[0] += 1; e[1] += cnt[w] == 1
        return {c: v[1] / v[0] for c, v in acc.items()}
    obs = rates(words); rng = random.Random(400); perm = words[:]; acc = {c: [] for c in obs}
    for _ in range(20):
        rng.shuffle(perm); rr = rates(perm)
        for c in obs: acc[c].append(rr[c])
    for c in ('para_start', 'line_first', 'line_last', 'middle'):
        out['enr_' + c] = obs[c] / (sum(acc[c]) / len(acc[c])) if c in obs and sum(acc[c]) > 0 else None
    return out
def load():
    tb, _h, lines = W1.stream_B()
    meta = {f['folio']: f for f in json.load(open('/mnt/project/voynich_folio_meta.json'))['folios']}
    per = collections.OrderedDict()
    for t, l in zip(tb, lines): per.setdefault(l[0].split('.')[0], []).append((t,) + tuple(l[:5]) [0:0] + (l[0], l[1], l[2], l[3], l[4]))
    return per, meta
SUBS = {'A': (lambda m: m.get('languageClass') == 'A', 11000), 'B': (lambda m: m.get('languageClass') == 'B', 11000),
        'H1': (lambda m: m.get('writerHand') == 1, 7000), 'H2': (lambda m: m.get('writerHand') == 2, 7000)}
def sample_items(per, folios, N, rng=None):
    out = []
    order = folios if rng is None else []
    if rng is not None:
        tot = 0
        while tot < N:
            f = rng.choice(folios); order.append(f); tot += len(per[f])
    for f in order: out += per[f]
    return out[:N]
def job(args):
    name, seed = args
    per, meta = load(); sel, N = SUBS[name]; folios = [f for f in per if sel(meta.get(f, {}))]
    items = sample_items(per, folios, N, None if seed < 0 else random.Random(seed))
    return name, seed, metrics(items)
if __name__ == '__main__':
    tasks = [(n, s) for n in SUBS for s in [-1] + list(range(DRAWS))]
    with Pool(2) as p: results = p.map(job, tasks, chunksize=4)
    res = {n: {'point': None, 'boot': []} for n in SUBS}
    for n, s, m in results:
        if s < 0: res[n]['point'] = m
        else: res[n]['boot'].append(m)
    json.dump({'design_sha256': open(os.path.join(HERE, 'design.sha256')).read().split()[0], 'results': res}, open(os.path.join(HERE, 'result.json'), 'w'), indent=1)
    print('done', len(results))

#!/usr/bin/env python3
"""Weg 7 runner (DESIGN.md). Run once."""
import collections, json, math, os, random, sys
sys.path.insert(0, "/mnt/project"); sys.path.insert(0, "/home/claude/valscripts/zipf_validation"); sys.path.insert(0, "/home/claude/work")
import weg1_head_removal as W1
src4 = open("/home/claude/work/weg4/run_weg4.py").read().replace("\nmain()\n", "\n")
ns4 = {"__file__": "/home/claude/work/weg4/run_weg4.py"}; exec(compile(src4, "lib4", "exec"), ns4)
gsplit, MI = ns4["gsplit"], ns4["MI"]
HERE = os.path.dirname(os.path.abspath(__file__)); DRAWS = 200

def metrics(items):
    """items: list of (token, loc). Pairs within a line, lines with >= 2 tokens."""
    g = collections.OrderedDict()
    for tok, loc in items: g.setdefault(loc, []).append(tok)
    pr = [(gsplit(a)[-1], gsplit(b)[0]) for l in g.values() if len(l) >= 2 for a, b in zip(l, l[1:])]
    n = len(pr); jc = collections.Counter(pr); a = collections.Counter(x for x, _ in pr); b = collections.Counter(y for _, y in pr)
    I = MI(pr); yq = jc[('y', 'q')]
    ny = a['y']; q_y = yq; q_noty = b['q'] - yq; n_noty = n - ny
    out = {'n_pairs': n, 'pq': b['q'] / n, 'pyq': yq / n, 'Pq_y': q_y / ny if ny else None,
           'I': I}
    out['RR'] = (q_y / ny) / (q_noty / n_noty) if ny and q_noty and n_noty else None
    out['log2RR'] = math.log2(out['RR']) if out['RR'] else None
    contrib = (yq / n * math.log2(yq * n / (a['y'] * b['q']))) if yq else 0.0
    out['contrib'] = contrib; out['yq_share'] = contrib / I if I > 0 else None
    return out

def load():
    tb, _h, lines = W1.stream_B()
    meta = {f['folio']: f for f in json.load(open('/mnt/project/voynich_folio_meta.json'))['folios']}
    per = collections.OrderedDict()
    for t, l in zip(tb, lines): per.setdefault(l[0].split('.')[0], []).append((t, l[0]))
    return per, meta

SUBS = {
    'A': (lambda m: m.get('languageClass') == 'A', 11000),
    'B': (lambda m: m.get('languageClass') == 'B', 11000),
    'AH': (lambda m: m.get('languageClass') == 'A' and m.get('subject') == 'herbal', 3400),
    'BH': (lambda m: m.get('languageClass') == 'B' and m.get('subject') == 'herbal', 3400),
    'Bbio': (lambda m: m.get('languageClass') == 'B' and m.get('subject') == 'biological', 2700),
    'BHh2': (lambda m: m.get('languageClass') == 'B' and m.get('subject') == 'herbal' and m.get('writerHand') == 2, 2700),
    'AH2': (lambda m: m.get('languageClass') == 'A' and m.get('subject') == 'herbal', 2400),
    'Aph': (lambda m: m.get('languageClass') == 'A' and m.get('subject') == 'pharmaceutical', 2400),
}
COMPS = {'C1': ('A', 'B'), 'C2': ('AH', 'BH'), 'C3': ('Bbio', 'BHh2'), 'C4': ('AH2', 'Aph')}
KEYS = ['pq', 'pyq', 'Pq_y', 'log2RR', 'contrib', 'I', 'yq_share']

def sample(per, folios, N, rng):
    if rng is None: order = folios
    else:
        order = []; tot = 0
        while tot < N:
            f = rng.choice(folios); order.append(f); tot += len(per[f])
    out = []
    for f in order: out += per[f]
    return out[:N]

def q(v, p):
    v = sorted(v); pos = p * (len(v) - 1); lo = int(math.floor(pos)); hi = min(lo + 1, len(v) - 1)
    return v[lo] + (v[hi] - v[lo]) * (pos - lo)

if __name__ == '__main__':
    per, meta = load(); res = {}
    for name, (sel, N) in SUBS.items():
        folios = [f for f in per if sel(meta.get(f, {}))]
        tot = sum(len(per[f]) for f in folios)
        point = metrics(sample(per, folios, N, None))
        boot = [metrics(sample(per, folios, N, random.Random(7000 + i))) for i in range(DRAWS)]
        res[name] = {'N': N, 'available_tokens': tot, 'n_folios': len(folios), 'point': point, 'boot': boot}
        print(name, N, tot, len(folios), flush=True)
    diffs = {}
    for c, (x, y) in COMPS.items():
        diffs[c] = {}
        for k in KEYS:
            pt = res[x]['point'][k] - res[y]['point'][k] if res[x]['point'][k] is not None and res[y]['point'][k] is not None else None
            d = [u[k] - w[k] for u in res[x]['boot'] for w in res[y]['boot'] if u[k] is not None and w[k] is not None]
            diffs[c][k] = {'point': pt, 'lo': q(d, 0.025) if d else None, 'hi': q(d, 0.975) if d else None, 'n': len(d)}
    json.dump({'design_sha256': open(os.path.join(HERE, 'design.sha256')).read().split()[0], 'results': res, 'diffs': diffs},
              open(os.path.join(HERE, 'result.json'), 'w'), indent=1)
    print('done')

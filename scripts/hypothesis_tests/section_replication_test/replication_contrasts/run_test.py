#!/usr/bin/env python3
"""Replication with differences instead of ratios (DESIGN.md, sha256 in design.sha256). Run once.

Samples and metric code of replication_a_b/run_test.py (loaded as a library), jackknife of
replication_intervals/ (same seeds, so the same folios are left out); repeat-rate expectations from expect.py.
"""
import collections, hashlib, json, math, os, random, re, sys
from multiprocessing import Pool
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.abspath(os.path.join(HERE, '..', '..')))  # scripts/hypothesis_tests
sys.path.insert(0, HERE)
import word_order_paths as P
import expect as E

LIB = P.load_lib('section_replication_test/replication_a_b')
metrics, load, SUBS, sample_items, rep_h, shuf_stat = (LIB[k] for k in ('metrics', 'load', 'SUBS', 'sample_items', 'rep_h', 'shuf_stat'))

RUNS = {  # scope/kind -> omitted folio share, draws, seed base
    ('sample', 'primary'): (0.2, 200, 7000),
    ('sample', 'robust'): (0.1, 100, 9000),
    ('full', 'primary'): (0.2, 200, 11000),
}
SHUFFLES, Z = 100, 1.96
KEYS = ['LP_r', 'RS_r', 'D_r', 'LP_h', 'RS_h', 'E1', 'share4']
RULES = {'N1': ('LP_r', 1), 'N2': ('D_r', 1), 'N3': ('LP_h', -1), 'N4': ('RS_h', -1)}   # rule -> (quantity, required sign)
NAMES = list(SUBS)

ITEMS, FOLIOS = {}, {}                  # (name, scope) -> items / folio ids; filled before the pool forks


def check_design():
    want = open(os.path.join(HERE, 'design.sha256')).read().split()[0]
    text = open(os.path.join(HERE, 'DESIGN.md'), 'rb').read()
    if hashlib.sha256(text).hexdigest() != want:
        raise SystemExit('DESIGN.md differs from design.sha256, run aborted')
    pinned = re.search(r'`expect\.py` \(SHA-256 `([0-9a-f]{64})`', text.decode('utf-8')).group(1)
    if hashlib.sha256(open(os.path.join(HERE, 'expect.py'), 'rb').read()).hexdigest() != pinned:
        raise SystemExit('expect.py differs from the hash pinned in DESIGN.md, run aborted')
    return want


def as_lines(items):
    g = collections.OrderedDict()
    for i, x in enumerate(items):
        g.setdefault(x[1], []).append(i)
    return list(g.values())


def quantities(items):
    t = [x[0] for x in items]
    groups = as_lines(items)
    lines = [[t[i] for i in idx] for idx in groups]
    r, rS, rL = E.repeat_rate(lines), E.expected_global(lines), E.expected_line(lines)
    h = rep_h(t)[1]
    hS = shuf_stat(t, None, 100, SHUFFLES)[1]
    hL = shuf_stat(t, groups, 200, SHUFFLES)[1]
    return {'r': r, 'rS': rS, 'rL': rL, 'h': h, 'hS': hS, 'hL': hL,
            'LP_r': rL - rS, 'RS_r': r - rL, 'D_r': (rL - rS) - (r - rL), 'LP_h': hL - hS, 'RS_h': h - hL,
            'E1': (rL - rS) / (r - rS) if r != rS else None, 'share4': (hL - hS) / (h - hS) if h != hS else None}


def job(args):
    name, scope, kind, i = args
    frac, _draws, base = RUNS[(scope, kind)]
    folios = FOLIOS[(name, scope)]
    d = int(round(frac * len(folios)))
    rng = random.Random(base + 1000 * NAMES.index(name) + i)
    omit = {folios[j] for j in rng.sample(range(len(folios)), d)}
    return args, quantities([x for x in ITEMS[(name, scope)] if x[1].split('.')[0] not in omit])


def summarize(point, draws, n, d):
    out = {}
    for k in KEYS:
        vals = [m[k] for m in draws if m[k] is not None]
        none_share = 1 - len(vals) / len(draws)
        p = point[k]
        mean = sum(vals) / len(vals)
        se = math.sqrt((n - d) / d * sum((x - mean) ** 2 for x in vals) / len(vals))
        out[k] = {'point': p, 'mean': mean, 'se': se, 'lo': p - Z * se, 'hi': p + Z * se,
                  'usable': abs(mean - p) <= se and none_share <= 0.05, 'none_share': none_share}
    return out


def grade(cell, sign):
    if not sign * cell['point'] > 0:
        return 'no'
    bound = cell['lo'] if sign > 0 else cell['hi']
    return 'strong' if cell['usable'] and sign * bound > 0 else 'weak'


def main():
    design = check_design()
    frozen = json.load(open(os.path.join(HERE, '..', 'replication_a_b', 'result.json')))['results']
    earlier = json.load(open(os.path.join(HERE, '..', 'replication_intervals', 'result.json')))['results']
    per, meta = load()
    points = {}
    for name in NAMES:
        sel, N = SUBS[name]
        folios = [f for f in per if sel(meta.get(f, {}))]
        for scope, size in (('sample', N), ('full', 10 ** 9)):
            items = sample_items(per, folios, size, None)
            ITEMS[(name, scope)] = items
            FOLIOS[(name, scope)] = list(dict.fromkeys(x[1].split('.')[0] for x in items))
            runs = [loc for i, loc in enumerate(x[1] for x in items) if i == 0 or items[i - 1][1] != loc]
            if len(runs) != len(set(runs)):
                raise SystemExit(f'{name}/{scope}: lines are not contiguous in the stream')
            points[(name, scope)] = quantities(items)
            if not math.isclose(points[(name, scope)]['r'], rep_h([x[0] for x in items])[0], rel_tol=1e-12):
                raise SystemExit(f'{name}/{scope}: repeat rate differs from the count of replication_a_b')
        m = metrics(ITEMS[(name, 'sample')])
        for k, b in frozen[name]['point'].items():
            a = m[k]
            if not ((a is None and b is None) or (a is not None and b is not None and math.isclose(a, b, rel_tol=1e-9, abs_tol=1e-12))):
                raise SystemExit(f'point value {name}/{k} differs from replication_a_b: {a} vs {b}')

    tasks = [(n, scope, kind, i) for (scope, kind), (_f, draws, _s) in RUNS.items() for n in NAMES for i in range(draws)]
    with Pool(10) as pool:
        done = pool.map(job, tasks, chunksize=4)
    draws = collections.defaultdict(list)
    for (n, scope, kind, _i), q in done:
        draws[(n, scope, kind)].append(q)

    res = {}
    for n in NAMES:
        res[n] = {}
        for (scope, kind), (frac, nd, _s) in RUNS.items():
            nf = len(FOLIOS[(n, scope)]); d = int(round(frac * nf))
            S = summarize(points[(n, scope)], draws[(n, scope, kind)], nf, d)
            res[n][f'{scope}_{kind}'] = {'folios': nf, 'tokens': len(ITEMS[(n, scope)]), 'd': d, 'draws': nd,
                                        'point': points[(n, scope)], 'summary': S,
                                        'grades': {r: grade(S[k], s) for r, (k, s) in RULES.items()},
                                        'RS_r_includes_0': S['RS_r']['lo'] <= 0 <= S['RS_r']['hi']}
        old = earlier[n]['primary']['summary']['E1']
        shift = points[(n, 'sample')]['E1'] - old['point']
        res[n]['E1_shift_vs_earlier'] = {'shift': shift, 'earlier_se': old['se'], 'within_one_se': abs(shift) < old['se']}
    judged = ['LP_r', 'RS_r', 'D_r', 'LP_h', 'RS_h']
    usable = sum(1 for n in NAMES for k in judged if res[n]['sample_primary']['summary'][k]['usable'])
    out = {'design_sha256': design, 'shuffles': SHUFFLES, 'z': Z, 'usable_cells': usable, 'cells': len(NAMES) * len(judged), 'results': res}
    json.dump(out, open(P.out_path(HERE, 'result.json'), 'w'), indent=1)
    print('usable cells', usable, 'of', len(NAMES) * len(judged))
    for n in NAMES:
        for key in ('sample_primary', 'sample_robust', 'full_primary'):
            x = res[n][key]
            print(n, key, 'folios', x['folios'], 'tokens', x['tokens'], x['grades'], 'RS_r incl 0', x['RS_r_includes_0'])
        for k in KEYS:
            c = res[n]['sample_primary']['summary'][k]
            print(f"    {k:7} {c['point']:+.5f} [{c['lo']:+.5f}, {c['hi']:+.5f}] {'' if c['usable'] else 'not usable'}")
        print('    E1 shift', res[n]['E1_shift_vs_earlier'])


if __name__ == '__main__':
    main()

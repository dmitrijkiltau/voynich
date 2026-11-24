#!/usr/bin/env python3
"""Replication with delete-d jackknife intervals (DESIGN.md, sha256 in design.sha256). Run once.

Same subsets, samples and metrics as replication_a_b/run_test.py (loaded as a library); only the
uncertainty is determined differently: whole folios are left out without replacement.
"""
import collections, hashlib, json, math, os, random, sys
from multiprocessing import Pool
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')))  # scripts/hypothesis_tests
import word_order_paths as P

HERE = os.path.dirname(os.path.abspath(__file__))
LIB = P.load_lib('section_replication_test/replication_a_b')
metrics, load, SUBS, sample_items = LIB['metrics'], LIB['load'], LIB['SUBS'], LIB['sample_items']

PRIMARY = {'frac': 0.2, 'draws': 200, 'seed': 7000}
ROBUST = {'frac': 0.1, 'draws': 100, 'seed': 9000}
Z = 1.96
KEYS = ['G1', 'E1', 'G4', 'share4', 'I_excess', 'yq_share', 'ratio', 'enr_para_start', 'enr_line_first', 'enr_line_last', 'enr_middle']
NAMES = list(SUBS)                      # A, B, H1, H2
PAIRS = {'A-B': ('A', 'B'), 'H1-H2': ('H1', 'H2')}
ORDER = ['no', 'weak', 'strong']

SAMPLE, FOLIOS = {}, {}                 # filled in main() before the pool forks


def check_design():
    want = open(os.path.join(HERE, 'design.sha256')).read().split()[0]
    got = hashlib.sha256(open(os.path.join(HERE, 'DESIGN.md'), 'rb').read()).hexdigest()
    if want != got:
        raise SystemExit('DESIGN.md differs from design.sha256, run aborted')
    return want


def n_omit(n_folios, frac):
    return int(round(frac * n_folios))


def job(args):
    name, kind, r = args
    cfg = PRIMARY if kind == 'primary' else ROBUST
    folios = FOLIOS[name]
    d = n_omit(len(folios), cfg['frac'])
    rng = random.Random(cfg['seed'] + 1000 * NAMES.index(name) + r)
    omit = {folios[i] for i in rng.sample(range(len(folios)), d)}
    items = [x for x in SAMPLE[name] if x[1].split('.')[0] not in omit]
    return name, kind, r, metrics(items)


def summarize(point, draws, n, d):
    """Per metric: mean of the draws, jackknife se, interval, usability (DESIGN.md section 3)."""
    out = {}
    for k in KEYS:
        vals = [m[k] for m in draws if m[k] is not None]
        none_share = 1 - len(vals) / len(draws)
        p = point[k]
        if p is None or len(vals) < 2:
            out[k] = {'point': p, 'usable': False, 'none_share': none_share}
            continue
        mean = sum(vals) / len(vals)
        v = (n - d) / d * sum((x - mean) ** 2 for x in vals) / len(vals)
        se = math.sqrt(v)
        out[k] = {'point': p, 'mean': mean, 'se': se, 'lo': p - Z * se, 'hi': p + Z * se,
                  'usable': abs(mean - p) <= se and none_share <= 0.05, 'none_share': none_share}
    return out


def part(cell, lo_ok, hi_ok, pt_ok):
    """Grade of one condition: strong needs usable cell and the whole interval, weak the point value."""
    if cell.get('point') is None:
        return 'no'
    if not pt_ok(cell['point']):
        return 'no'
    if cell['usable'] and lo_ok(cell) and hi_ok(cell):
        return 'strong'
    return 'weak'


def low(*grades):
    return min(grades, key=ORDER.index)


def grades(S):
    """R1 to R5 (DESIGN.md section 5) from one summary."""
    always = lambda c: True
    g = {}
    g['R1'] = part(S['G1'], lambda c: c['lo'] > 0, always, lambda p: p > 0)
    g['R2'] = part(S['E1'], lambda c: c['lo'] >= 0.5, lambda c: c['hi'] <= 1.5, lambda p: 0.5 <= p <= 1.5)
    g['R3'] = low(part(S['G4'], always, lambda c: c['hi'] < 0, lambda p: p < 0),
                  part(S['share4'], lambda c: c['lo'] >= 0.15, lambda c: c['hi'] <= 0.65, lambda p: 0.15 <= p <= 0.65))
    g['R4'] = low(part(S['I_excess'], lambda c: c['lo'] > 0, always, lambda p: p > 0),
                  part(S['yq_share'], lambda c: c['lo'] >= 0.20, always, lambda p: p >= 0.20))
    g['R5'] = low(part(S['enr_para_start'], lambda c: c['lo'] > 2, always, lambda p: p > 2),
                  part(S['enr_line_first'], lambda c: c['lo'] > 1, always, lambda p: p > 1),
                  part(S['enr_line_last'], lambda c: c['lo'] > 1, always, lambda p: p > 1),
                  part(S['enr_middle'], always, lambda c: c['hi'] < 1, lambda p: p < 1))
    return g


def main():
    design = check_design()
    frozen = json.load(open(os.path.join(HERE, '..', 'replication_a_b', 'result.json')))['results']
    per, meta = load()
    points = {}
    for name in NAMES:
        sel, N = SUBS[name]
        folios = [f for f in per if sel(meta.get(f, {}))]
        SAMPLE[name] = sample_items(per, folios, N, None)
        FOLIOS[name] = list(dict.fromkeys(x[1].split('.')[0] for x in SAMPLE[name]))
        points[name] = metrics(SAMPLE[name])
        for k in KEYS:
            a, b = points[name][k], frozen[name]['point'][k]
            same = (a is None and b is None) or (a is not None and b is not None and math.isclose(a, b, rel_tol=1e-9, abs_tol=1e-12))
            if not same:
                raise SystemExit(f'point value {name}/{k} differs from replication_a_b: {a} vs {b}')
    tasks = [(n, kind, r) for n in NAMES for kind, cfg in (('primary', PRIMARY), ('robust', ROBUST)) for r in range(cfg['draws'])]
    with Pool(8) as pool:
        done = pool.map(job, tasks, chunksize=6)
    draws = {n: {'primary': [], 'robust': []} for n in NAMES}
    for n, kind, r, m in done:
        draws[n][kind].append(m)

    res, gr = {}, {}
    for n in NAMES:
        nf = len(FOLIOS[n])
        res[n] = {'folios': nf, 'tokens': len(SAMPLE[n]), 'point': points[n]}
        for kind, cfg in (('primary', PRIMARY), ('robust', ROBUST)):
            d = n_omit(nf, cfg['frac'])
            res[n][kind] = {'d': d, 'draws': cfg['draws'], 'summary': summarize(points[n], draws[n][kind], nf, d)}
        gp, gq = grades(res[n]['primary']['summary']), grades(res[n]['robust']['summary'])
        gr[n] = {r: {'primary': gp[r], 'robust': gq[r], 'stable': gp[r] == gq[r]} for r in gp}
    cells = sum(1 for n in NAMES for k in KEYS if res[n]['primary']['summary'][k]['usable'])
    diffs = {}
    for c, (x, y) in PAIRS.items():
        diffs[c] = {}
        for k in KEYS:
            a, b = res[x]['primary']['summary'][k], res[y]['primary']['summary'][k]
            if a.get('point') is None or b.get('point') is None or 'se' not in a or 'se' not in b:
                diffs[c][k] = {'point': None, 'verdict': 'not assessable'}
                continue
            dpt = a['point'] - b['point']; se = math.sqrt(a['se'] ** 2 + b['se'] ** 2)
            ok = a['usable'] and b['usable']
            diffs[c][k] = {'point': dpt, 'se': se, 'lo': dpt - Z * se, 'hi': dpt + Z * se,
                           'verdict': ('difference' if abs(dpt) > Z * se else 'no difference shown') if ok else 'not assessable'}
    old = {}
    for n in NAMES:
        old[n] = {}
        for k in KEYS:
            v = sorted(m[k] for m in frozen[n]['boot'] if m[k] is not None)
            old[n][k] = {'point': points[n][k], 'mean': sum(v) / len(v) if v else None, 'median': v[len(v) // 2] if v else None}
    out = {'design_sha256': design, 'params': {'primary': PRIMARY, 'robust': ROBUST, 'z': Z}, 'results': res, 'grades': gr,
           'usable_cells': cells, 'cells': len(NAMES) * len(KEYS), 'diffs': diffs, 'old_bootstrap': old}
    json.dump(out, open(P.out_path(HERE, 'result.json'), 'w'), indent=1)
    print('usable cells', cells, 'of', len(NAMES) * len(KEYS))
    for n in NAMES:
        print(n, res[n]['folios'], 'folios, d', res[n]['primary']['d'], {r: v['primary'] + ('' if v['stable'] else f"/{v['robust']}") for r, v in gr[n].items()})
        print('   ', {k: (round(res[n]['primary']['summary'][k]['point'], 3), '' if res[n]['primary']['summary'][k]['usable'] else 'n.b.') for k in KEYS if res[n]['primary']['summary'][k].get('point') is not None})


if __name__ == '__main__':
    main()

#!/usr/bin/env python3
"""Copy models for the local repetition (DESIGN.md, design.sha256). Run once."""
import collections, hashlib, json, math, os, random, re, statistics, sys
from multiprocessing import Pool
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.abspath(os.path.join(HERE, '..')))      # scripts/hypothesis_tests
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, '..', 'scribal_line_test'))
sys.path.insert(0, os.path.join(HERE, '..', 'section_replication_test', 'replication_contrasts'))
import word_order_paths as P
BASE = P.load_lib('section_generator_test')                        # stream B and the folio split
order_stats = P.load_lib('copy_mechanism_test')['full']
import expect
import measures as M
import copymodels as C

MODELS = {'F': None, 'G': 'geometric', 'W': 'window', 'Z': 'line'}
DECISIVE = C.LOCAL_BINS + ['line', 'shift']
ORDER = ['G3', 'G4']
EXTRA = ['d21_50', 'd51_200', 'rep', 'near10', 'hapax']
KEYS = DECISIVE + ORDER + EXTRA
RUNS, SEED, CAL_SEEDS = 100, 1000, 10
BLOCKS = [5, 10, 20, 40, 80]

STATE = {}                                                         # filled in main() before the pool forks


def check_design():
    want = open(os.path.join(HERE, 'design.sha256')).read().split()[0]
    text = open(os.path.join(HERE, 'DESIGN.md'), 'rb').read()
    if hashlib.sha256(text).hexdigest() != want:
        raise SystemExit('DESIGN.md differs from design.sha256, run aborted')
    for name, path in (('copymodels.py', C.__file__), ('measures.py', M.__file__), ('expect.py', expect.__file__)):
        pinned = re.search(re.escape(name) + r'`\s*\(SHA-256 `([0-9a-f]{64})`', text.decode('utf-8'))
        if not pinned or pinned.group(1) != hashlib.sha256(open(path, 'rb').read()).hexdigest():
            raise SystemExit(f'{name} differs from the hash pinned in DESIGN.md, run aborted')
    return want


def to_folios(part):
    """[(group, items per line)] of one split part -> folios of lines of words, running text only."""
    folios = collections.OrderedDict()
    for _g, items in part:
        words = [x[0] for x in items if x[2]]
        if words:
            folios.setdefault(items[0][1].split('.')[0], []).append(words)
    return list(folios.values())


def measure(folios):
    lines = [l for f in folios for l in f]
    out = C.profile(folios)
    m = M.measure(lines, expect)
    out.update({k: m[k] for k in ('line', 'shift', 'rep')})
    o = order_stats([w for l in lines for w in l])
    out.update({k: o[k] for k in ('near10', 'G3', 'G4', 'hapax')})
    return out


def cal_job(args):
    name, rho, span = args
    target = STATE['cal_profile']
    bins = C.BINS[:5]
    runs = [C.profile(C.copy_model(STATE['calib'], MODELS[name], rho, span, random.Random(700 + s)), bins) for s in range(CAL_SEEDS)]
    mean = {k: sum(r[k] for r in runs) / CAL_SEEDS for k in C.LOCAL_BINS}
    if min(mean.values()) <= 0:
        return args, math.inf
    return args, sum((math.log(mean[k]) - math.log(target[k])) ** 2 for k in C.LOCAL_BINS)


def run_job(args):
    name, i = args
    rng = random.Random(SEED + i)
    if name == 'F':
        folios = C.folio_shuffle(STATE['test'], rng)
    else:
        rho, span = STATE['params'][name]
        folios = C.copy_model(STATE['test'], MODELS[name], rho, span, rng)
    return name, i, measure(folios)


def block_job(args):
    size, s = args
    return size, measure(C.block_shuffle(STATE['test'], size, random.Random(3000 + s)))


def band(values):
    v = sorted(values)
    return v[int(len(v) * 0.025)], v[math.ceil(len(v) * 0.975) - 1]


def main():
    design = check_design()
    W1, split_folios = BASE['W1'], BASE['split_folios']
    tokens, _head, info = W1.stream_B()
    if len(tokens) != 38476:
        raise SystemExit(f'stream B has {len(tokens)} tokens, expected 38476 (export 9.16.0)')
    items = [(t,) + tuple(x) for t, x in zip(tokens, info)]
    meta = json.load(open(P.FOLIO_META, encoding='utf-8'))['folios']
    calib, test = (to_folios(p) for p in split_folios(items, {f['folio']: f.get('subject') for f in meta}))
    STATE.update(calib=calib, test=test, cal_profile=C.profile(calib, C.BINS[:5]))
    grid = [(n, rho, span) for n in ('G', 'W') for rho in C.RHO_GRID for span in C.RANGE_GRID]
    grid += [('Z', rho, 0) for rho in C.RHO_GRID]
    with Pool(10) as pool:
        scored = pool.map(cal_job, grid, chunksize=4)
        best = {}
        for (n, rho, span), loss in scored:
            if n not in best or loss < best[n][0]:
                best[n] = (loss, rho, span)
    STATE['params'] = {n: (rho, span) for n, (_l, rho, span) in best.items()}
    manuscript, reference = measure(test), measure(calib)
    with Pool(10) as pool:
        done = pool.map(run_job, [(n, i) for n in MODELS for i in range(RUNS)], chunksize=2)
        blocks = pool.map(block_job, [(b, s) for b in BLOCKS for s in range(20)], chunksize=2)
    res = {}
    for n in MODELS:
        runs = [r for m, _i, r in done if m == n]
        table = {}
        for k in KEYS:
            vals = [r[k] for r in runs]
            lo, hi = band(vals)
            table[k] = {'manuscript': manuscript[k], 'mean': sum(vals) / len(vals), 'lo': lo, 'hi': hi,
                        'reproduced': lo <= manuscript[k] <= hi}
        row = {'table': table, 'local_reproduced': sum(table[k]['reproduced'] for k in DECISIVE),
               'order_reproduced': sum(table[k]['reproduced'] for k in ORDER),
               'profile_error': sum(abs(math.log(table[k]['mean'] / manuscript[k])) for k in C.LOCAL_BINS) / len(C.LOCAL_BINS)}
        row['reproduces_local_clustering'] = row['local_reproduced'] == len(DECISIVE)
        if n != 'F':
            loss, rho, span = best[n]
            row['params'] = {'rho': rho, 'span': span, 'loss': loss,
                             'at_grid_edge': rho in (C.RHO_GRID[0], C.RHO_GRID[-1]) or (n != 'Z' and span in (C.RANGE_GRID[0], C.RANGE_GRID[-1]))}
        res[n] = row
    ranking = sorted(('G', 'W', 'Z'), key=lambda n: (-res[n]['local_reproduced'], res[n]['profile_error']))
    block_means = {b: {k: statistics.mean(m[k] for s, m in blocks if s == b) for k in KEYS} for b in BLOCKS}
    out = {'design_sha256': design, 'runs': RUNS, 'folios': {'calibration': len(calib), 'test': len(test)},
           'tokens': {'calibration': sum(len(l) for f in calib for l in f), 'test': sum(len(l) for f in test for l in f)},
           'manuscript_test': manuscript, 'manuscript_calibration': reference, 'models': res, 'best': ranking[0],
           'block_shuffle': block_means}
    json.dump(out, open(P.out_path(HERE, 'result.json'), 'w'), indent=1)
    print('folios', out['folios'], 'tokens', out['tokens'])
    for k in KEYS:
        row = f"{k:8} ms {manuscript[k]:8.4f} cal {reference[k]:8.4f}"
        for n in MODELS:
            c = res[n]['table'][k]
            row += f" | {n} {c['mean']:7.3f} [{c['lo']:.3f};{c['hi']:.3f}] {'ok' if c['reproduced'] else '--'}"
        print(row)
    for n, r in res.items():
        print(n, r.get('params'), 'local', r['local_reproduced'], '/ 7 order', r['order_reproduced'], '/ 2 error', round(r['profile_error'], 3))
    print('best', ranking[0])
    for b, m in block_means.items():
        print('block', b, {k: round(m[k], 3) for k in DECISIVE + ORDER})


if __name__ == '__main__':
    main()

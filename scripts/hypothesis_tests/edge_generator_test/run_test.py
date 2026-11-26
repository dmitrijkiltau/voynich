#!/usr/bin/env python3
"""Edge mechanisms for the generator (DESIGN.md, design.sha256). Run once."""
import collections, hashlib, json, math, os, random, re, sys
from multiprocessing import Pool
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.abspath(os.path.join(HERE, '..')))      # scripts/hypothesis_tests
sys.path.insert(0, HERE)
import word_order_paths as P
BASE = P.load_lib('section_generator_test')                        # data split, measures, base generator
import edges as E

G, mech, W1 = BASE['G'], BASE['mech'], BASE['W1']
evaluate, split_folios, band, GROUP = (BASE[k] for k in ('evaluate', 'split_folios', 'band', 'GROUP'))
DECISIVE, SECTION_KEYS, EXTRA = BASE['DECISIVE'], BASE['SECTION_KEYS'], BASE['EXTRA']
PRIMARY = ['enr_para_start', 'enr_line_first', 'enr_line_last', 'enr_middle']
FEATURES = ['para_gallows', 'last_m', 'first_y']
KEYS = DECISIVE + SECTION_KEYS + EXTRA + FEATURES
MODELS = {'B': None, 'E0': 'plain', 'E1': 'layer', 'E2': 'source'}
RUNS, SEED = BASE['RUNS'], BASE['SEED']
GALLOWS = re.compile(r'^(?:cth|ckh|cph|cfh|[ktpf])')

STATE = {}                                                         # filled in main() before the pool forks


def check_design():
    want = open(os.path.join(HERE, 'design.sha256')).read().split()[0]
    text = open(os.path.join(HERE, 'DESIGN.md'), 'rb').read()
    if hashlib.sha256(text).hexdigest() != want:
        raise SystemExit('DESIGN.md differs from design.sha256, run aborted')
    pinned = re.findall(r'SHA-256 `([0-9a-f]{64})`', text.decode('utf-8'))
    code = [os.path.join(HERE, 'edges.py'), os.path.join(HERE, '..', 'section_generator_test', 'generator.py')]
    if pinned != [hashlib.sha256(open(p, 'rb').read()).hexdigest() for p in code]:
        raise SystemExit('edges.py or generator.py differs from the hashes pinned in DESIGN.md, run aborted')
    return want


def positions(v):
    return [E.position(x[2], x[3], x[4], x[5]) for x in v]


def features(token_lines, template):
    """Edge glyph shares, to see whether the calibrated preferences arrive in the output."""
    hit = collections.Counter(); total = collections.Counter()
    for toks, (_g, v) in zip(token_lines, template):
        for w, pos in zip(toks, positions(v)):
            for key, want, test in (('para_gallows', 'para', GALLOWS.match(w)), ('last_m', 'last', w.endswith('m')),
                                    ('first_y', 'first', w.startswith('y'))):
                if pos == want:
                    total[key] += 1
                    hit[key] += bool(test)
    return {k: hit[k] / total[k] for k in FEATURES}


def measure(token_lines, template):
    return {**evaluate(token_lines, template), **features(token_lines, template)}


def job(args):
    name, i = args
    model, rho = STATE['models'][name], STATE['rho'][name]
    layout = STATE['layout_base'] if name == 'B' else STATE['layout_pos']
    return name, i, measure(model.generate(layout, 'section', rho, random.Random(SEED + i)), STATE['test'])


def judge(manuscript, runs):
    out = {}
    for k in KEYS:
        vals = [r[k] for r in runs if r[k] is not None]
        if not vals or manuscript[k] is None:
            out[k] = None
            continue
        lo, hi = band(vals)
        mean = sum(vals) / len(vals)
        out[k] = {'manuscript': manuscript[k], 'mean': mean, 'lo': lo, 'hi': hi, 'defined_runs': len(vals),
                  'reproduced': lo <= manuscript[k] <= hi, 'error': abs(manuscript[k] - mean)}
    return out


def main():
    design = check_design()
    previous = json.load(open(os.path.join(HERE, '..', 'section_generator_test', 'result.json')))['models']['M3']
    tokens, _head, info = W1.stream_B()
    if len(tokens) != 38476:
        raise SystemExit(f'stream B has {len(tokens)} tokens, expected 38476 (export 9.16.0)')
    items = [(t,) + tuple(x) for t, x in zip(tokens, info)]
    meta = json.load(open(P.FOLIO_META, encoding='utf-8'))['folios']
    calib, test = split_folios(items, {f['folio']: f.get('subject') for f in meta})
    calib_lines = [(g, [x[0] for x in v]) for g, v in calib]
    calib_pos = [(g, [(x[0], p) for x, p in zip(v, positions(v))]) for g, v in calib]
    base = G.Model(calib_lines, mech.glyph_split, mech.Chain)
    models = {n: base if kind is None else E.EdgeModel(base, calib_pos, mech.Chain, kind) for n, kind in MODELS.items()}
    target = G.recurrence([t for _, t in calib_lines])
    layout_calib = [(g, len(t)) for g, t in calib_lines]
    layout_calib_pos = [(g, positions(v)) for g, v in calib]
    rho = {n: G.calibrate(m, layout_calib if n == 'B' else layout_calib_pos, 'section', target) for n, m in models.items()}
    STATE.update(models=models, rho=rho, test=test, layout_base=[(g, len(v)) for g, v in test],
                 layout_pos=[(g, positions(v)) for g, v in test])
    manuscript = measure([[x[0] for x in v] for _, v in test], test)
    reference = measure([[x[0] for x in v] for _, v in calib], calib)
    with Pool(10) as pool:
        done = pool.map(job, [(n, i) for n in MODELS for i in range(RUNS)], chunksize=2)
    res = {}
    for n in MODELS:
        table = judge(manuscript, [r for m, _i, r in done if m == n])
        res[n] = {'rho': rho[n], 'table': table,
                  'primary_reproduced': sum(bool(table[k] and table[k]['reproduced']) for k in PRIMARY),
                  'primary_error': sum(table[k]['error'] for k in PRIMARY) / len(PRIMARY),
                  'decisive_reproduced': sum(table[k]['reproduced'] for k in DECISIVE)}
    # control: B must equal M3 of the generator test
    for k in DECISIVE + SECTION_KEYS + EXTRA:
        a, b = res['B']['table'][k], previous['table'][k]
        if any(not math.isclose(a[f], b[f], rel_tol=1e-9, abs_tol=1e-12) for f in ('manuscript', 'mean', 'lo', 'hi')):
            raise SystemExit(f'control failed: model B differs from M3 of section_generator_test in {k}')
    for n, r in res.items():
        r['sufficient'] = r['primary_reproduced'] == len(PRIMARY)
        r['improves_on_E0'] = r['primary_error'] < res['E0']['primary_error']
    out = {'design_sha256': design, 'runs': RUNS, 'recurrence_target': target,
           'layer_totals': {p: v[1] for p, v in models['E1'].layer.items()},
           'manuscript_test': manuscript, 'manuscript_calibration': reference, 'models': res}
    json.dump(out, open(P.out_path(HERE, 'result.json'), 'w'), indent=1)
    print('layer totals', {k: round(v, 3) for k, v in out['layer_totals'].items()})
    for k in PRIMARY + DECISIVE + SECTION_KEYS + FEATURES:
        row = f"{k:22} ms {manuscript[k]:.4f} cal {reference[k]:.4f}"
        for n in MODELS:
            c = res[n]['table'][k]
            row += f" | {n} {c['mean']:.4f} [{c['lo']:.4f};{c['hi']:.4f}] {'ok' if c['reproduced'] else '--'}" if c else f' | {n} -'
        print(row)
    for n, r in res.items():
        print(n, 'rho', round(r['rho'], 4), 'primary', r['primary_reproduced'], '/4 error', round(r['primary_error'], 4),
              'improves', r['improves_on_E0'], 'decisive', r['decisive_reproduced'], '/12')


if __name__ == '__main__':
    main()

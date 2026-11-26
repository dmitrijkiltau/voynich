#!/usr/bin/env python3
"""Generator with line vocabulary and section-dependent coupling (DESIGN.md, design.sha256). Run once."""
import collections, hashlib, json, math, os, random, re, sys
from multiprocessing import Pool
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.abspath(os.path.join(HERE, '..')))      # scripts/hypothesis_tests
sys.path.insert(0, HERE)
import word_order_paths as P
import head_removal as W1                                          # stream B (imports stolfi of audit_tools first)
sys.path.insert(0, os.path.join(P.T, 'naibbe_cipher_test'))
sys.path.insert(0, os.path.join(P.T, 'mechanism_test'))
import metrics as SIX                                              # frozen six statistics
import mech                                                        # Chain: order-2 glyph Markov chain
import generator as G

order_stats = P.load_lib('copy_mechanism_test')['full']
line_stats = P.load_lib('section_replication_test/replication_a_b')['metrics']

GROUP = {'herbal': 'herbal', 'biological': 'biological', 'unknown (text only)': 'text', 'pharmaceutical': 'pharmaceutical',
         'cosmological': 'astro', 'astronomical': 'astro', 'zodiac': 'astro', 'stars': 'astro'}
SIX_KEYS = ['H1', 'H2', 'posMI', 'zipf_alpha', 'hapax_share', 'mean_len']
ORDER_KEYS = ['G1', 'near10', 'G3', 'G4', 'I_excess', 'yq_share']
DECISIVE = SIX_KEYS + ORDER_KEYS
SECTIONS = ['biological', 'herbal']
SECTION_KEYS = [f'{k}@{s}' for s in SECTIONS for k in ('I_excess', 'yq_share')]
EXTRA = ['E1', 'share4', 'enr_para_start', 'enr_line_first', 'enr_line_last', 'enr_middle']
MODELS = {'M0': 'none', 'M1': 'none', 'M2': 'global', 'M3': 'section'}
RUNS, SEED = 100, 1000

STATE = {}                                                         # filled in main() before the pool forks


def check_design():
    want = open(os.path.join(HERE, 'design.sha256')).read().split()[0]
    text = open(os.path.join(HERE, 'DESIGN.md'), 'rb').read()
    if hashlib.sha256(text).hexdigest() != want:
        raise SystemExit('DESIGN.md differs from design.sha256, run aborted')
    pinned = re.search(r'`generator\.py` \(SHA-256 `([0-9a-f]{64})`', text.decode('utf-8')).group(1)
    if hashlib.sha256(open(os.path.join(HERE, 'generator.py'), 'rb').read()).hexdigest() != pinned:
        raise SystemExit('generator.py differs from the hash pinned in DESIGN.md, run aborted')
    return want


def split_folios(items, subject):
    """Alternate the folios of each section group, in stream order: calibration, test, calibration, ..."""
    folios = collections.OrderedDict()
    for x in items:
        folios.setdefault(x[1].split('.')[0], []).append(x)
    group = {f: GROUP.get(subject.get(f), 'unlabelled') for f in folios}
    seen, part = collections.Counter(), {}
    for f in folios:
        part[f] = seen[group[f]] % 2                               # 0 = calibration, 1 = test
        seen[group[f]] += 1
    out = ([], [])
    for f, xs in folios.items():
        lines = collections.OrderedDict()
        for x in xs:
            lines.setdefault(x[1], []).append(x)
        out[part[f]].extend((group[f], v) for v in lines.values())
    return out


def evaluate(token_lines, template):
    """All measures of one text; `template` is the test part as [(group, [items])] giving layout and positions."""
    items, groups = [], []
    for toks, (g, orig) in zip(token_lines, template):
        for w, x in zip(toks, orig):
            items.append((w,) + tuple(x[1:]))
            groups.append(g)
    tokens = [x[0] for x in items]
    six = SIX.measure(tokens, n=None)
    order = order_stats(tokens)
    line = line_stats(items)
    out = {k: six[k] for k in SIX_KEYS}
    out.update({k: order[k] for k in ('G1', 'near10', 'G3', 'G4')})
    out.update({k: line[k] for k in ['I_excess', 'yq_share'] + EXTRA})
    for s in SECTIONS:
        sub = line_stats([x for x, g in zip(items, groups) if g == s])
        out[f'I_excess@{s}'], out[f'yq_share@{s}'] = sub['I_excess'], sub['yq_share']
    return out


def job(args):
    name, i = args
    layout = [(g, len(v)) for g, v in STATE['test']]
    lines = STATE['model'].generate(layout, MODELS[name], STATE['rho'][name], random.Random(SEED + i))
    return name, i, evaluate(lines, STATE['test'])


def band(values):
    v = sorted(values)
    return v[int(len(v) * 0.025)], v[math.ceil(len(v) * 0.975) - 1]


def judge(manuscript, runs):
    """Per measure: mean and band of the runs, reproduced flag, absolute error of the mean."""
    out = {}
    for k in DECISIVE + SECTION_KEYS + EXTRA:
        vals = [r[k] for r in runs if r[k] is not None]
        if not vals or manuscript[k] is None:
            out[k] = None
            continue
        lo, hi = band(vals)
        mean = sum(vals) / len(vals)
        out[k] = {'manuscript': manuscript[k], 'mean': mean, 'lo': lo, 'hi': hi,
                  'reproduced': lo <= manuscript[k] <= hi, 'error': abs(manuscript[k] - mean)}
    return out


def verdict(table):
    n = sum(table[k]['reproduced'] for k in DECISIVE)
    return n, 'explains' if n == len(DECISIVE) else 'partial' if n >= len(DECISIVE) / 2 else 'no'


def main():
    design = check_design()
    tokens, _head, info = W1.stream_B()
    if len(tokens) != 38476:
        raise SystemExit(f'stream B has {len(tokens)} tokens, expected 38476 (export 9.16.0)')
    items = [(t,) + tuple(x) for t, x in zip(tokens, info)]
    meta = json.load(open(P.FOLIO_META, encoding='utf-8'))['folios']
    calib, test = split_folios(items, {f['folio']: f.get('subject') for f in meta})
    calib_lines = [(g, [x[0] for x in v]) for g, v in calib]
    model = G.Model(calib_lines, mech.glyph_split, mech.Chain)
    target = G.recurrence([t for _, t in calib_lines])
    layout_calib = [(g, len(t)) for g, t in calib_lines]
    rho = {name: 0.0 if name == 'M0' else G.calibrate(model, layout_calib, mode, target) for name, mode in MODELS.items()}
    STATE.update(model=model, test=test, rho=rho)
    manuscript = evaluate([[x[0] for x in v] for _, v in test], test)
    reference = evaluate([[x[0] for x in v] for _, v in calib], calib)
    with Pool(10) as pool:
        done = pool.map(job, [(n, i) for n in MODELS for i in range(RUNS)], chunksize=2)
    runs = {n: [r for m, _i, r in done if m == n] for n in MODELS}

    res = {}
    for n in MODELS:
        table = judge(manuscript, runs[n])
        count, v = verdict(table)
        res[n] = {'coupling': MODELS[n], 'rho': rho[n], 'table': table, 'reproduced': count, 'verdict': v,
                  'reproduced_six': sum(table[k]['reproduced'] for k in SIX_KEYS),
                  'reproduced_order': sum(table[k]['reproduced'] for k in ORDER_KEYS),
                  'section_error': sum(table[k]['error'] for k in SECTION_KEYS) / len(SECTION_KEYS)}
    yq = [f'yq_share@{s}' for s in SECTIONS]
    section = {'needed_and_sufficient_for_yq': all(res['M3']['table'][k]['reproduced'] for k in yq)
                                              and not all(res['M2']['table'][k]['reproduced'] for k in yq),
               'section_coupling_improves': res['M3']['section_error'] < res['M2']['section_error']}
    sizes = {part: dict(collections.Counter(g for g, v in lines for _ in v)) for part, lines in (('calibration', calib), ('test', test))}
    out = {'design_sha256': design, 'runs': RUNS, 'recurrence_target': target, 'tokens_per_group': sizes,
           'manuscript_test': manuscript, 'manuscript_calibration': reference, 'models': res, 'section_question': section}
    json.dump(out, open(P.out_path(HERE, 'result.json'), 'w'), indent=1)
    print('tokens', sizes, 'target', round(target, 4))
    print(f"{'measure':22}{'ms test':>9}{'ms calib':>10}" + ''.join(f'{n:>22}' for n in MODELS))
    for k in DECISIVE + SECTION_KEYS + EXTRA:
        row = f"{k:22}{manuscript[k]:>9.4f}{reference[k]:>10.4f}"
        for n in MODELS:
            c = res[n]['table'][k]
            row += f"{c['mean']:>9.4f} {'ok' if c['reproduced'] else '--'} [{c['lo']:.3f},{c['hi']:.3f}]"[:22].rjust(22) if c else f"{'-':>22}"
        print(row)
    for n, r in res.items():
        print(n, 'rho', round(r['rho'], 4), 'reproduced', r['reproduced'], '/ 12', f"(six {r['reproduced_six']}, order {r['reproduced_order']})", r['verdict'], 'section error', round(r['section_error'], 4))
    print(section)


if __name__ == '__main__':
    main()

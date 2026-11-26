#!/usr/bin/env python3
"""Image and text coupling test (DESIGN.md). Verifies the frozen hashes, runs once.

    python3 -I run_test.py --verify-only
    python3 -I run_test.py
"""
import hashlib, json, os, random, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import numpy as np
import data as D
import coupling as C
import word_order_paths as P


def sha(path):
    with open(os.path.join(HERE, path), 'rb') as fh:
        return hashlib.sha256(fh.read()).hexdigest()


def verify():
    want = open(os.path.join(HERE, 'frozen', 'design.sha256')).read().split()[0]
    if sha('frozen/design.json') != want:
        raise SystemExit('frozen/design.json differs from design.sha256')
    design = json.load(open(os.path.join(HERE, 'frozen', 'design.json'), encoding='utf-8'))
    changed = [f for f, h in design['files'].items() if sha(f) != h]
    if changed:
        raise SystemExit(f'files differ from the frozen design: {changed}')
    return want, design


def main():
    design_hash, design = verify()
    if '--verify-only' in sys.argv:
        print('verified', design_hash)
        return
    target = P.out_path(HERE, 'result.json')
    d = D.load()
    if d['pages'] != design['pages']:
        raise SystemExit('page selection differs from the frozen design')
    prm = design['params']
    pages, stratum = d['pages'], d['stratum']
    wide = [(s[0], s[1]) for s in stratum]
    wi, wj, wdist = C.pairs(pages, wide, d['meta'], d['order'])
    tests = {'primary': ('grid', wi, wj, wdist), 'secondary_colour_shares': ('share', wi, wj, wdist),
             'secondary_within_gathering': ('grid', d['i'], d['j'], d['dist'])}
    results = {}
    for name, (key, i, j, dist) in tests.items():
        sim = C.image_matrix(d['features'], pages, key)
        text = C.idf_similarity(d['page_tokens'], pages, i, j)
        extra = C.length_terms(d['page_tokens'], pages, i, j)
        res = C.test(sim, text, stratum, i, j, dist, prm['permutations'], prm['seed'], extra=extra)
        q = C.design_basis(stratum, i, j, dist, extra)
        synth = []
        for run in range(prm['synthetic_runs']):
            fake = D.markov_pages(d, random.Random(prm['seed'] + run))
            t = C.residual(C.ranks(C.idf_similarity(fake, pages, i, j)), q)
            synth.append(C.statistic(sim[i, j], t, q))
        res.update(pairs=len(i), synthetic_mean=float(np.mean(synth)),
                   synthetic_lo=float(np.quantile(synth, 0.025)), synthetic_hi=float(np.quantile(synth, 0.975)))
        res['link_shown'] = bool(res['p'] < prm['alpha'] and res['r'] > 0 and res['r'] > res['synthetic_hi'])
        results[name] = res
        print(name, {k: (round(v, 4) if isinstance(v, float) else v) for k, v in res.items()})
    out = {'design_sha256': design_hash, 'pages': len(pages), 'results': results,
           'verdict': 'link shown' if results['primary']['link_shown'] else 'no link shown'}
    json.dump(out, open(target, 'w'), indent=1)
    print('verdict', out['verdict'])


if __name__ == '__main__':
    main()

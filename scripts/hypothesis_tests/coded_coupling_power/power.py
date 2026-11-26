#!/usr/bin/env python3
"""How weak a link between coded drawings and vocabulary could the coupling test detect? Synthetic only.

No real image codes exist yet and no manuscript text value is computed: pages, strata and word counts come
from the metadata and the consensus export; the text is order-2 Markov text; the image codes are simulated.
A share of every page's words is taken from a 20-word list tied to the property that the scenario links to.
The test is that of image_coupling_test (variant across gatherings), with "similarity of two pages" = share
of coded variables on which they agree. Every coded value is wrong with probability 0.10 (coder error).

A  one variable, 2 values, balanced
B  one variable, 2 values, 80 / 20
C  one variable, 4 values, balanced
D  composite of 10 variables with 3 values, all following a hidden plant type (8 types); link to the type
E  composite of 10 variables with 3 values, only one of them carries the link, the others are independent
"""
import json, os, random, sys
from multiprocessing import Pool
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.abspath(os.path.join(HERE, '..')))
sys.path.insert(0, os.path.join(HERE, '..', 'image_coupling_test'))
sys.path.insert(0, os.path.join(HERE, '..', 'mechanism_test'))
import numpy as np
import word_order_paths as P
import head_removal as W1
import mech
import coupling as C

SHARES, REPS, PERMS, ERROR = [0.0, 0.025, 0.05, 0.10], 60, 2000, 0.10
SCENARIOS = ['A', 'B', 'C', 'D', 'E']
STATE = {}


def load():
    tokens, _head, info = W1.stream_B()
    words, order = {}, []
    for t, x in zip(tokens, info):
        f = x[0].split('.')[0]
        if f not in words:
            words[f] = []
            order.append(f)
        if x[1]:
            words[f].append(t)
    meta = {f['folio']: f for f in json.load(open(P.FOLIO_META, encoding='utf-8'))['folios']}
    pages = [f for f in order if meta[f].get('subject') == 'herbal' and meta[f].get('languageClass') in ('A', 'B')
             and meta[f].get('writerHand') is not None and len(words[f]) >= C.SAMPLE]
    key = lambda f: (meta[f]['languageClass'], meta[f]['writerHand'], meta[f]['q'])
    size = {}
    for f in pages:
        size[key(f)] = size.get(key(f), 0) + 1
    pages = [f for f in pages if size[key(f)] >= C.MIN_STRATUM]
    stratum = [key(f) for f in pages]
    i, j, dist = C.pairs(pages, [(s[0], s[1]) for s in stratum], meta, order)
    chains = {lang: mech.Chain([w for f in pages if meta[f]['languageClass'] == lang for w in words[f]]) for lang in ('A', 'B')}
    return {'pages': pages, 'stratum': stratum, 'i': i, 'j': j, 'dist': dist, 'meta': meta, 'words': words, 'chains': chains}


def codes_and_link(scenario, n, rng):
    """(codes as pages x variables, the hidden property of each page that the text is linked to)."""
    def noisy(values, k):
        return [rng.randrange(k) if rng.random() < ERROR else v for v in values]

    if scenario in 'ABC':
        k = 4 if scenario == 'C' else 2
        if scenario == 'B':
            true = [int(rng.random() < 0.2) for _ in range(n)]
        else:
            true = [rng.randrange(k) for _ in range(n)]
        return np.array([noisy(true, k)]).T, true
    if scenario == 'D':
        kind = [rng.randrange(8) for _ in range(n)]
        columns = []
        for _ in range(10):
            table = [rng.randrange(3) for _ in range(8)]
            columns.append(noisy([table[t] for t in kind], 3))
        return np.array(columns).T, kind
    true = [[rng.randrange(3) for _ in range(n)] for _ in range(10)]
    return np.array([noisy(c, 3) for c in true]).T, true[0]


def one(args):
    scenario, share, rep = args
    d = STATE['d']
    pages = d['pages']
    rng = random.Random(20_000 + 1000 * SCENARIOS.index(scenario) + rep)
    codes, link = codes_and_link(scenario, len(pages), rng)
    text = {}
    for k, f in enumerate(pages):
        chain = d['chains'][d['meta'][f]['languageClass']]
        words = [chain.word(rng) for _ in d['words'][f]]
        for pos in rng.sample(range(len(words)), round(share * len(words))):
            words[pos] = f'planted{link[k]}_{rng.randrange(20)}'
        text[f] = words
    sim = (codes[:, None, :] == codes[None, :, :]).mean(axis=2)
    i, j = d['i'], d['j']
    res = C.test(sim, C.idf_similarity(text, pages, i, j), d['stratum'], i, j, d['dist'], PERMS, seed=rep,
                 extra=C.length_terms(text, pages, i, j))
    return scenario, share, res['r'], bool(res['p'] < 0.05 and res['r'] > 0)


def main():
    STATE['d'] = load()
    with Pool(10) as pool:
        done = pool.map(one, [(s, x, r) for s in SCENARIOS for x in SHARES for r in range(REPS)], chunksize=1)
    out = {}
    for s in SCENARIOS:
        out[s] = {}
        for x in SHARES:
            runs = [(r, h) for sc, sh, r, h in done if sc == s and sh == x]
            out[s][str(x)] = {'mean_r': float(np.mean([r for r, _ in runs])), 'power': sum(h for _, h in runs) / REPS}
    gate = out['D']['0.05']['power'] >= 0.80 and out['D']['0.0']['power'] <= 0.15
    summary = {'pages': len(STATE['d']['pages']), 'pairs': int(len(STATE['d']['i'])), 'repetitions': REPS,
               'permutations': PERMS, 'coder_error': ERROR, 'scenarios': out, 'gate_passed': bool(gate)}
    json.dump(summary, open(P.out_path(HERE, 'result.json'), 'w'), indent=1)
    print('pages', summary['pages'], 'pairs', summary['pairs'])
    for s in SCENARIOS:
        print(s, {x: (out[s][x]['power'], round(out[s][x]['mean_r'], 3)) for x in out[s]})
    print('gate passed', gate)


if __name__ == '__main__':
    main()

#!/usr/bin/env python3
"""Run before freezing, after power.py failed the gate: power of design variants on synthetic text with the
planted link of power.py. Never computes the observed statistic on the manuscript text.

V1  Jaccard of 40-word samples, pairs within gathering (the design of power.py)
V2  rare-word weighted overlap of the whole pages, pairs within gathering
V3  like V2, all pairs with the same language class and scribe, across gatherings; the nuisance terms hold an
    indicator per pair of gatherings; images still move only inside their gathering
"""
import json, os, random, sys
from multiprocessing import Pool
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import coupling as C
import data as D
from power import kmeans

SHARES, REPS, PERMS = [0.0, 0.025, 0.05, 0.10], 60, 2000


def variants(d):
    pages, stratum, meta, order = d['pages'], d['stratum'], d['meta'], d['order']
    wide_group = [(s[0], s[1]) for s in stratum]
    wi, wj, wdist = C.pairs(pages, wide_group, meta, order)
    return {'V1': ('jaccard', d['i'], d['j'], d['dist']), 'V2': ('idf', d['i'], d['j'], d['dist']), 'V3': ('idf', wi, wj, wdist)}


STATE = {}


def one(args):
    share, rep = args
    d, sim, labels, V = STATE['d'], STATE['sim'], STATE['labels'], STATE['V']
    pages, stratum = d['pages'], d['stratum']
    rng = random.Random(10_000 + rep)
    synth = D.markov_pages(d, rng)
    for k, f in enumerate(pages):
        words = synth[f]
        for pos in rng.sample(range(len(words)), round(share * len(words))):
            words[pos] = f'planted{labels[k]}_{rng.randrange(20)}'
    out = {}
    for name, (measure, i, j, dist) in V.items():
        if measure == 'jaccard':
            text, extra = C.text_similarity(synth, pages, i, j, seed=rep), None
        else:
            text, extra = C.idf_similarity(synth, pages, i, j), C.length_terms(synth, pages, i, j)
        res = C.test(sim, text, stratum, i, j, dist, PERMS, seed=rep, extra=extra)
        out[name] = (res['r'], res['p'] < 0.05 and res['r'] > 0)
    return share, out


def main():
    d = D.load()
    pages = d['pages']
    sim = C.image_matrix(d['features'], pages, 'grid')
    v = np.sqrt(np.array([d['features'][f]['grid'] for f in pages]))
    STATE.update(d=d, sim=sim, labels=kmeans(v / np.linalg.norm(v, axis=1, keepdims=True), 8), V=variants(d))
    with Pool(10) as pool:
        done = pool.map(one, [(s, r) for s in SHARES for r in range(REPS)], chunksize=1)
    V = STATE['V']
    out = {name: {'pairs': len(x[1]), 'planted': {}} for name, x in V.items()}
    for share in SHARES:
        runs = [o for s, o in done if s == share]
        for name in V:
            out[name]['planted'][str(share)] = {'mean_r': float(np.mean([r[name][0] for r in runs])),
                                                 'power': sum(r[name][1] for r in runs) / REPS}
        print('planted share', share, {n: out[n]['planted'][str(share)] for n in V})
    json.dump({'variants': out, 'repetitions': REPS, 'permutations': PERMS}, open(os.path.join(HERE, 'power_variants.json'), 'w'), indent=1)
    print({n: out[n]['pairs'] for n in out})


if __name__ == '__main__':
    main()

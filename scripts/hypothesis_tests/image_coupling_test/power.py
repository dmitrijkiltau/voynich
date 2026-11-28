#!/usr/bin/env python3
"""Run before freezing: sensitivity of the primary test with a planted link, on synthetic text. Never computes
the observed statistic on the manuscript text. Planted link: pages are grouped into 8 clusters by their paint
features; a share f of each synthetic page's words comes from a 20-word list of its cluster."""
import json, os, random, sys
from multiprocessing import Pool
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import numpy as np
import coupling as C
import data as D

SHARES, REPS, PERMS = [0.0, 0.025, 0.05, 0.10], 60, 2000
STATE = {}


def kmeans(v, k, seed=0, steps=50):
    rng = np.random.default_rng(seed)
    centres = v[rng.choice(len(v), k, replace=False)]
    for _ in range(steps):
        lab = np.argmin(((v[:, None] - centres[None]) ** 2).sum(-1), axis=1)
        centres = np.array([v[lab == c].mean(0) if np.any(lab == c) else centres[c] for c in range(k)])
    return lab


def one(args):
    share, rep = args
    d, sim, labels, (i, j, dist) = STATE['d'], STATE['sim'], STATE['labels'], STATE['pairs']
    pages = d['pages']
    rng = random.Random(10_000 + rep)
    synth = D.markov_pages(d, rng)
    for k, f in enumerate(pages):
        words = synth[f]
        for pos in rng.sample(range(len(words)), round(share * len(words))):
            words[pos] = f'planted{labels[k]}_{rng.randrange(20)}'
    text = C.idf_similarity(synth, pages, i, j)
    extra = C.length_terms(synth, pages, i, j)
    res = C.test(sim, text, d['stratum'], i, j, dist, PERMS, seed=rep, extra=extra)
    return share, res['r'], res['p'] < 0.05 and res['r'] > 0


def main():
    d = D.load()
    pages = d['pages']
    wide = [(s[0], s[1]) for s in d['stratum']]
    v = np.sqrt(np.array([d['features'][f]['grid'] for f in pages]))
    STATE.update(d=d, sim=C.image_matrix(d['features'], pages, 'grid'),
                 labels=kmeans(v / np.linalg.norm(v, axis=1, keepdims=True), 8),
                 pairs=C.pairs(pages, wide, d['meta'], d['order']))
    D.markov_pages(d, random.Random(0))                            # build the chains once, before the workers
    with Pool(10) as pool:
        done = pool.map(one, [(s, r) for s in SHARES for r in range(REPS)], chunksize=1)
    out = {}
    for share in SHARES:
        runs = [x for x in done if x[0] == share]
        out[str(share)] = {'mean_r': float(np.mean([x[1] for x in runs])), 'power': sum(bool(x[2]) for x in runs) / REPS}
        print('planted share', share, out[str(share)])
    summary = {'pages': len(pages), 'pairs': len(STATE['pairs'][0]), 'planted': out, 'repetitions': REPS,
               'permutations': PERMS}
    json.dump(summary, open(os.path.join(HERE, 'power.json'), 'w'), indent=1)
    print({k: summary[k] for k in ('pages', 'pairs')})


if __name__ == '__main__':
    main()

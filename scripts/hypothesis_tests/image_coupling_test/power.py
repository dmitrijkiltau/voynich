#!/usr/bin/env python3
"""Run before freezing: sensitivity of the test with a planted link, on synthetic text. Never computes the
observed statistic on the manuscript text. Planted link: pages are grouped into 8 clusters by their paint
features; a share f of each synthetic page's words comes from a 20-word list of its cluster."""
import json, os, random, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import coupling as C
import data as D

SHARES, REPS, PERMS = [0.0, 0.025, 0.05, 0.10], 60, 2000


def kmeans(v, k, seed=0, steps=50):
    rng = np.random.default_rng(seed)
    centres = v[rng.choice(len(v), k, replace=False)]
    for _ in range(steps):
        lab = np.argmin(((v[:, None] - centres[None]) ** 2).sum(-1), axis=1)
        centres = np.array([v[lab == c].mean(0) if np.any(lab == c) else centres[c] for c in range(k)])
    return lab


def main():
    d = D.load()
    pages, stratum, i, j, dist = d['pages'], d['stratum'], d['i'], d['j'], d['dist']
    sim = C.image_matrix(d['features'], pages, 'grid')
    v = np.sqrt(np.array([d['features'][f]['grid'] for f in pages]))
    labels = kmeans(v / np.linalg.norm(v, axis=1, keepdims=True), 8)
    out = {}
    for share in SHARES:
        rs, hits = [], 0
        for rep in range(REPS):
            rng = random.Random(10_000 + rep)
            synth = D.markov_pages(d, rng)
            for k, f in enumerate(pages):
                words = synth[f]
                m = round(share * len(words))
                for pos in rng.sample(range(len(words)), m):
                    words[pos] = f'planted{labels[k]}_{rng.randrange(20)}'
            text = C.text_similarity(synth, pages, i, j, seed=rep)
            res = C.test(sim, text, stratum, i, j, dist, PERMS, seed=rep)
            rs.append(res['r'])
            hits += res['p'] < 0.05 and res['r'] > 0
        out[str(share)] = {'mean_r': float(np.mean(rs)), 'power': hits / REPS}
        print('planted share', share, out[str(share)])
    summary = {'pages': len(pages), 'pairs': len(i), 'strata': {str(s): stratum.count(s) for s in sorted(set(stratum))},
               'planted': out, 'repetitions': REPS, 'permutations': PERMS}
    json.dump(summary, open(os.path.join(HERE, 'power.json'), 'w'), indent=1)
    print({k: summary[k] for k in ('pages', 'pairs', 'strata')})


if __name__ == '__main__':
    main()

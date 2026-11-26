#!/usr/bin/env python3
"""Write frozen/design.json and its hash: parameters and the SHA-256 of design, code and inputs."""
import hashlib, json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import data as D

FILES = ['DESIGN.md', 'GATE.md', 'coupling.py', 'data.py', 'run_test.py', 'image_features.py', 'features.json',
         'power.json', 'power_variants.json', '../head_removal_test/head_removal.py', '../mechanism_test/mech.py',
         '../../../workfiles/voynich_konsens.tsv', '../../../workfiles/voynich_folio_meta.json']
PARAMS = {'permutations': 10000, 'seed': 20261126, 'synthetic_runs': 200, 'alpha': 0.05}


def sha(path):
    with open(os.path.join(HERE, path), 'rb') as fh:
        return hashlib.sha256(fh.read()).hexdigest()


def main():
    target = os.path.join(HERE, 'frozen', 'design.json')
    if os.path.exists(target):
        raise SystemExit('already frozen')
    d = D.load()
    design = {'params': PARAMS, 'pages': d['pages'], 'pairs_across_gatherings': None, 'files': {f: sha(f) for f in FILES}}
    wide = [(s[0], s[1]) for s in d['stratum']]
    design['pairs_across_gatherings'] = int(len(D.C.pairs(d['pages'], wide, d['meta'], d['order'])[0]))
    os.makedirs(os.path.dirname(target), exist_ok=True)
    with open(target, 'w', encoding='utf-8') as fh:
        json.dump(design, fh, indent=1)
    with open(os.path.join(HERE, 'frozen', 'design.sha256'), 'w') as fh:
        fh.write(f'{sha("frozen/design.json")}  design.json\n')
    print('pages', len(design['pages']), 'pairs', design['pairs_across_gatherings'])
    print(open(os.path.join(HERE, 'frozen', 'design.sha256')).read().strip())


if __name__ == '__main__':
    main()

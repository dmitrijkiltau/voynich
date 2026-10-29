"""Check the reimplementation against Greshko's published Pliny ciphertext.
Uses only Naibbe data - no Voynich data."""
import os, sys, statistics as st
H = os.path.dirname(os.path.abspath(__file__)); S = os.path.dirname(H); R = S + '/naibbe_repo_dl/repo'
sys.path.insert(0, H)
import naibbe_core as NC, metrics as M
T = NC.load_tables(R + '/references/naibbe_tables.csv')
lines = [NC.clean_latin(l) for l in open(R + '/input/examples/nathist_book16.txt', encoding='utf-8')]
pub = open(R + '/encrypted/nathist_output_ciphertext.txt').read().split()
ref = M.measure(pub, n=None)
runs = []
for seed in range(10):
    nb = NC.Naibbe(T, seed); toks = []
    for l in lines:
        if l: toks += nb.encrypt_line(l)[1]
    runs.append(M.measure(toks, n=None))
print('tokens published', len(pub), '| reimpl', [r['tokens'] for r in runs][:3])
for k in M.KEYS + ['types']:
    v = [r[k] for r in runs]
    inside = min(v) <= ref[k] <= max(v)
    print(f"{k:10} published {ref[k]:9.3f}   reimpl {min(v):9.3f} .. {max(v):9.3f}   {'inside' if inside else 'OUTSIDE'}")

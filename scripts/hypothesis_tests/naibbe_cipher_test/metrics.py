"""Frozen metric set (see DESIGN.md). Reuses the project toolkits' definitions."""
import math, os, sys
from collections import Counter
S = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, S + '/entkit/entropy_validation'); sys.path.insert(0, S + '/zipfkit/zipf_validation')
import op3_entropy_test as op3
import zipf_reference as zr

KEYS = ['H1', 'H2', 'posMI', 'zipf_alpha', 'hapax_share', 'mean_len']
GLYPHS = sorted(['aiin', 'cth', 'ckh', 'cph', 'cfh', 'ch', 'sh', 'ee', 'ii', 'oo', 'ai'], key=len, reverse=True)

def glyph_split(w):
    out, i = [], 0
    while i < len(w):
        for g in GLYPHS:
            if w.startswith(g, i): out.append(g); i += len(g); break
        else: out.append(w[i]); i += 1
    return out

def pos_mi(words):
    joint = Counter()
    for w in words:
        gs = glyph_split(w)
        if len(gs) < 3: continue
        for k, g in enumerate(gs):
            joint[(g, 'I' if k == 0 else 'F' if k == len(gs) - 1 else 'M')] += 1
    n = sum(joint.values()); pg, pp = Counter(), Counter()
    for (g, p), c in joint.items(): pg[g] += c; pp[p] += c
    return sum(c / n * math.log2((c / n) / (pg[g] / n * pp[p] / n)) for (g, p), c in joint.items())

def measure(tokens, n=34000):
    toks = [t for t in tokens if t]
    if n is not None:
        toks = toks[:n]
        assert len(toks) == n, f'only {len(toks)} tokens'
    e = op3.h1_h2(toks)
    z = zr.zipf_stats(toks)
    return {'tokens': len(toks), 'H1': e['H1'], 'H2': e['H2'], 'posMI': round(pos_mi(toks), 4),
            'zipf_alpha': z['alpha'], 'hapax_share': round(z['hapax'] / z['types'], 4),
            'mean_len': round(e['n_chars'] / e['n_words'], 3), 'types': z['types']}

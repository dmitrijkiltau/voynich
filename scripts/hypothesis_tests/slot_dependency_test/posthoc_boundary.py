#!/usr/bin/env python3
"""POST HOC (after seeing result.json; not frozen): is the boundary dependence (l1,f2) as strong as the within-word dependence?
Ratio = I(last unit, first unit of next word) / I(adjacent units inside words). Raw plug-in values, no null subtraction (the same bias hits both).
Natural texts: characters, pseudo-lines of 8 tokens; manuscript and Naibbe: glyph units."""
import collections, json, os, sys
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')))  # scripts/hypothesis_tests
import word_order_paths as P
HERE = os.path.dirname(os.path.abspath(__file__))
ns = P.load_lib('slot_dependency_test')
MI, gsplit, W1, SOURCES, to_lines, COR, rt = (ns[k] for k in ("MI", "gsplit", "W1", "SOURCES", "to_lines", "COR", "rt"))
import os
def ratio(lines_tokens, split):
    within, cross = [], []
    for t in lines_tokens:
        for w in t:
            u = split(w); within += list(zip(u, u[1:]))
        for a, b in zip(t, t[1:]): cross.append((split(a)[-1], split(b)[0]))
    return MI(cross), MI(within), MI(cross) / MI(within)
tb, _h, lines = W1.stream_B(); byloc = collections.OrderedDict()
for t, l in zip(tb, lines): byloc.setdefault(l[0], []).append(t)
out = {"manuscript": ratio([v for v in byloc.values() if len(v) >= 2], gsplit)}
for key, (loader, rel) in SOURCES.items():
    toks = [w for part in loader(os.path.join(COR, rel)) for w in part][:30000]
    out[key] = ratio(to_lines(toks), lambda w: list(w))
nb = [w for p in rt.naibbe_parts(COR + "/naibbe/nathist_ciphertext.txt") for w in p][:30000]
out["naibbe"] = ratio(to_lines(nb), gsplit)
json.dump(out, open(P.out_path(HERE, "posthoc_boundary_result.json"), "w"), indent=1)
for k, (c, w, r) in sorted(out.items(), key=lambda kv: kv[1][2]): print(f"{k:13} cross {c:.4f} within {w:.4f} ratio {r:.3f}")

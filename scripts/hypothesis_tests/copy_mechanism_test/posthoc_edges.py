#!/usr/bin/env python3
"""POST HOC 2 (after seeing posthoc_result.json; not frozen): shuffle inside each line but keep the first and last token of the line fixed (LNE).
If G3/G4 of the manuscript are then reproduced, the residual order information is positional (line edges), not word-to-word dependence. 20 seeds."""
import json, os, random, sys, collections
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')))  # scripts/hypothesis_tests
import word_order_paths as P
HERE = os.path.dirname(os.path.abspath(__file__))
ns = P.load_lib('copy_mechanism_test')
full, W1 = ns["full"], ns["W1"]
res = json.load(open(P.in_path(HERE, "result.json"))); ms = res["manuscript_test_half"]
tb, _h, lines = W1.stream_B(); test = tb[15000:30000]; loc = [l[0] for l in lines[15000:30000]]
g = collections.defaultdict(list)
for i, l in enumerate(loc): g[l].append(i)
groups = list(g.values())
def shuf(seed, keep_edges):
    out = test[:]; rng = random.Random(seed)
    for idx in groups:
        inner = idx[1:-1] if (keep_edges and len(idx) >= 3) else (idx if not keep_edges else [])
        vals = [test[i] for i in inner]; rng.shuffle(vals)
        for i, v in zip(inner, vals): out[i] = v
    return out
keys = ["rep1", "near10", "bigr", "hcond", "G1", "G3", "G4"]
rows = {}
for name, ke in (("LN", False), ("LNE", True)):
    runs = [full(shuf(s, ke)) for s in range(20)]
    rows[name] = {k: {"mean": sum(r[k] for r in runs) / 20, "min": min(r[k] for r in runs), "max": max(r[k] for r in runs),
                      "reproduced": min(r[k] for r in runs) <= ms[k] <= max(r[k] for r in runs)} for k in keys}
json.dump(rows, open(P.out_path(HERE, "posthoc2_result.json"), "w"), indent=1)
for k in keys:
    print(f"{k:7} ms {ms[k]:.4f}  " + "  ".join(f"{n}: {rows[n][k]['mean']:.4f} [{rows[n][k]['min']:.4f},{rows[n][k]['max']:.4f}] {'OK' if rows[n][k]['reproduced'] else '--'}" for n in rows))

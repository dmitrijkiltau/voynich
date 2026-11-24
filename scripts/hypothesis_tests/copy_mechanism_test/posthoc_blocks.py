#!/usr/bin/env python3
"""POST HOC (after seeing result.json of run_weg3.py; not frozen): does page-level lexical clustering explain the word-order metrics?
Baselines on the same test half (tokens 15,000-29,999, stream B): shuffle within folio (F), shuffle within line/locus (LN),
and F with the calibrated echo/local-copy parameters of the frozen run on top. 20 seeds."""
import json, os, random, sys, collections
sys.path.insert(0, "/home/claude/work/weg3"); sys.path.insert(0, "/home/claude/work")
import importlib.util
src = open("/home/claude/work/weg3/run_weg3.py").read().replace("\nmain()\n", "\n")
ns = {"__file__": "/home/claude/work/weg3/run_weg3.py"}; exec(compile(src, "run_weg3_lib", "exec"), ns)
full, mech, W1 = ns["full"], ns["mech"], ns["W1"]
res = json.load(open("/home/claude/work/weg3/result.json")); pE, pL = res["models"]["E"]["param"], res["models"]["L"]["param"]
tb, _h, lines = W1.stream_B()
test = tb[15000:30000]; loc = [l[0] for l in lines[15000:30000]]
def grouped(keyf):
    g = collections.defaultdict(list)
    for i, l in enumerate(loc): g[keyf(l)].append(i)
    return list(g.values())
def block_shuffle(groups, seed):
    out = test[:]; rng = random.Random(seed)
    for idx in groups:
        vals = [test[i] for i in idx]; rng.shuffle(vals)
        for i, v in zip(idx, vals): out[i] = v
    return out
F, LN = grouped(lambda l: l.split(".")[0]), grouped(lambda l: l)
ms = res["manuscript_test_half"]; keys = ["rep1", "near10", "bigr", "hcond", "G1", "G3", "G4", "heaps", "hapax", "alpha"]
rows = {}
for name, groups, kind, p in (("F", F, None, 0), ("LN", LN, None, 0), ("F+E", F, "E", pE), ("F+L", F, "L", pL)):
    runs = []
    for s in range(20):
        b = block_shuffle(groups, s)
        runs.append(full(b if kind is None else mech(kind, b, p, random.Random(100 + s))))
    rows[name] = {k: {"mean": sum(r[k] for r in runs) / 20, "min": min(r[k] for r in runs), "max": max(r[k] for r in runs),
                      "reproduced": min(r[k] for r in runs) <= ms[k] <= max(r[k] for r in runs)} for k in keys}
json.dump({"groups_F": len(F), "groups_LN": len(LN), "rows": rows}, open("/home/claude/work/weg3/posthoc_result.json", "w"), indent=1)
print("folios", len(F), "loci", len(LN))
for k in keys:
    print(f"{k:7} ms {ms[k]:.4f}  " + "  ".join(f"{n}: {rows[n][k]['mean']:.4f} [{rows[n][k]['min']:.4f},{rows[n][k]['max']:.4f}] {'OK' if rows[n][k]['reproduced'] else '--'}" for n in rows))

#!/usr/bin/env python3
"""Post-hoc context check: is hapax enrichment at line edges specific to the manuscript?
Verse reference texts with real line breaks (Dante, Macer Floridus). Hapax = type with one occurrence in the
whole text; rate by line position vs. the same tokens position-shuffled (200 shuffles, seed 42).
Reported as enrichment ratio observed / shuffle mean (sizes differ, so absolute rates are not comparable)."""
import json, os, random, re, sys
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')))  # scripts/hypothesis_tests
import word_order_paths as P
HERE = os.path.dirname(os.path.abspath(__file__))
from collections import Counter
W = re.compile(r"[^\W\d_]+(?:['’][^\W\d_]+)*")
HEAD = re.compile(r"^\s*(\[|canto\b|inferno\b|purgatorio\b|paradiso\b|liber\b)", re.I)

def lines_of(path):
    out = []
    for ln in open(path, encoding="utf-8", errors="replace"):
        if not ln.strip() or HEAD.match(ln):
            continue
        toks = [t.lower() for t in W.findall(ln)]
        if len(toks) >= 2:
            out.append(toks)
    return out

def analyse(path, shuffles=200):
    lines = lines_of(path)
    toks = [t for l in lines for t in l]
    c = Counter(toks)
    cls = []
    for l in lines:
        n = len(l)
        for k in range(n):
            cls.append("line_first" if k == 0 else "line_last" if k == n - 1 else "middle")
    def rates(ws):
        a = {}
        for w, k in zip(ws, cls):
            x = a.setdefault(k, [0, 0]); x[0] += 1; x[1] += c[w] == 1
        return {k: v[1] / v[0] for k, v in a.items()}
    obs = rates(toks); rng = random.Random(42); perm = toks[:]; acc = {k: [] for k in obs}
    for _ in range(shuffles):
        rng.shuffle(perm)
        r = rates(perm)
        for k in obs: acc[k].append(r[k])
    return {"tokens": len(toks), "lines": len(lines), "hapax_types_share": sum(1 for v in c.values() if v == 1) / len(c),
            **{k: {"observed": round(obs[k], 4), "shuffle_mean": round(sum(acc[k]) / len(acc[k]), 4),
                   "ratio": round(obs[k] / (sum(acc[k]) / len(acc[k])), 3)} for k in obs}}

res = {n: analyse(p) for n, p in {"dante": P.CORPORA + "/italian/dante_commedia.txt",
                                  "macer_floridus": P.CORPORA + "/latin_medieval/macer_floridus.txt"}.items()}
print(json.dumps(res, indent=1))
json.dump(res, open(P.out_path(HERE, "edge_natural_result.json"), "w"), indent=1)

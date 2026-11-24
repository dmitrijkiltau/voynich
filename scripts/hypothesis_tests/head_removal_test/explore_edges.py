#!/usr/bin/env python3
"""Post-hoc exploration (NOT frozen, run after seeing result.json): remove line-edge tokens as well.
Stream B (consensus export 9.16.0). Remove P-locus paragraph openers + first + last token of each P line;
null = same number of tokens removed at random (500 draws, seed 42); window = first 30,000 tokens."""
import json, os, random, sys
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')))  # scripts/hypothesis_tests
import word_order_paths as P
HERE = os.path.dirname(os.path.abspath(__file__))
import head_removal as W

tb, hb, lines = W.stream_B()
edge = []
for t, (loc, is_p, k, n, para_first) in zip(tb, lines):
    edge.append(bool(is_p and (para_first or k == 1 or k == n)))
n_edge = sum(edge)
flow = [t for t, e in zip(tb, edge) if not e]
full, mid = W.z(W.window(tb)), W.z(W.window(flow))
rng = random.Random(W.SEED); idx = list(range(len(tb))); nh, na = [], []
for _ in range(W.DRAWS):
    drop = set(rng.sample(idx, n_edge))
    kept = [t for i, t in enumerate(tb) if i not in drop]
    v = W.z(W.window(kept)); nh.append(v["hapax"]); na.append(v["alpha"])
nh.sort(); na.sort()
out = {"removed": n_edge, "remaining": len(flow), "full30": full, "middle30": mid,
       "null_hapax": [W.quantile(nh, .025), W.quantile(nh, .5), W.quantile(nh, .975)],
       "null_alpha": [W.quantile(na, .025), W.quantile(na, .5), W.quantile(na, .975)],
       "natural_top_hapax": W.NAT_TOP}
# sanity: head tokens inside the first 30,000 and how many are window-singletons
win = tb[:30000]; from collections import Counter; c = Counter(win)
heads_in = [t for t, h in zip(win, hb[:30000]) if h]
out["sanity"] = {"heads_in_window": len(heads_in), "heads_window_singletons": sum(1 for t in heads_in if c[t] == 1),
                 "window_hapax_types": sum(1 for v in c.values() if v == 1), "window_types": len(c)}
print(json.dumps(out, indent=1))
json.dump(out, open(P.out_path(HERE, "explore_edges_result.json"), "w"), indent=1)

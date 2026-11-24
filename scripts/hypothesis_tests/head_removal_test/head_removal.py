#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
head_removal.py - Weg 1: do "head tokens" (labels, paragraph openers) explain the
excess hapax share of the manuscript at equal size?

DESIGN (fixed before the measurement; measured once, seed 42)
-------------------------------------------------------------
Background (equal_size_test, 15.11.2026): at 30,000 tokens the manuscript has hapax share 0.677,
above all 13 natural texts (max 0.645, Greek; Dante 0.635); alpha 1.005 is inside the natural range.
OP16 (names test): hapax tokens are over-represented in labels (29.1 %) and at paragraph openers
(40.4 %) against 10.7 % in running text.

Question: if the head tokens are a separate "name/heading" process and are taken out of the stream,
does the running-text stream reach the natural-language range on hapax share?

Streams
  A  reading base of hapax_name_test.py (layer consensus, certain tokens, labels included);
     head = label loci + paragraph-initial tokens of P loci.
  B  consensus export voynich_konsens.tsv, all tokens that match mech.TOKEN (same stream as the
     frozen equal-size test, but API 9.16.0); the export has no label loci, so
     head = paragraph-initial tokens only.
Window: first 30,000 tokens of the stream (tile from the start, as in the equal-size test);
robustness: median of the three tiles of 10,000.
Metrics: zipf_stats() of the original Zipf toolkit (hapax share of types, alpha over ranks 1..1000, f >= 2).
Null: remove the same number of tokens at random positions (500 draws), take the same window.

Decision rules
  D1  flow hapax share (30,000) is below the 2.5 % quantile of the random-removal null.
  D2  flow hapax share (30,000) <= 0.645 (top of the natural range of the frozen equal-size test).
  D3  flow alpha stays inside the natural range 0.699-1.403 and within 0.10 of the full stream.
  Reading: D2 true -> head stream explains the excess; D1 true and D2 false -> partial;
           D1 false -> no support. Absolute levels of stream A are not comparable with the frozen
           natural values (other base), so for A the closed share of the gap is reported
           (full - flow) / (full - 0.645) as an indication only; B is the decisive stream.
Exploratory (post hoc, not part of the decision): hapax token rate by line position in stream B.
"""
import json, math, os, random, re, sys
from collections import Counter

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')))  # scripts/hypothesis_tests
import word_order_paths as P
import stolfi              # noqa: E402
import hapax_name_test as H  # noqa: E402
import zipf_reference as zr  # noqa: E402

SEED, DRAWS = 42, 500
SIZE, SMALL = 30000, 10000
NAT_TOP, NAT_ALPHA = 0.645, (0.699, 1.403)
TOKEN = re.compile(r"^([a-z]+)\??(?::\d+/\d+)?!?[-=]?(?:\{[^}]*\})?$")


def z(tokens):
    s = zr.zipf_stats(tokens)
    return {"hapax": s["hapax"] / s["types"], "alpha": s["alpha"], "types": s["types"], "n": len(tokens)}


def window(tokens, size=SIZE):
    return tokens[:size]


def median_tiles(tokens, size=SMALL):
    vals = [z(tokens[i:i + size]) for i in range(0, len(tokens) - size + 1, size)]
    vals.sort(key=lambda v: v["hapax"])
    return vals[len(vals) // 2]


def quantile(sorted_vals, q):
    return sorted_vals[min(len(sorted_vals) - 1, max(0, int(q * len(sorted_vals))))]


def stream_A():
    corpus = H.load_corpus()
    toks = [c[0] for c in corpus]
    head = [c[1] == "label" or c[2] for c in corpus]
    return toks, head


def stream_B():
    kons, _bad = stolfi.load_konsens()
    toks, head, lines = [], [], []
    cur_folio, prev_ended, seen_p = None, False, False
    for loc, items in kons.items():
        folio = loc.split(".")[0]
        if folio != cur_folio:
            cur_folio, prev_ended, seen_p = folio, False, False
        kind = loc.split(".")[1]
        is_p = kind.startswith("P")
        opens_line = is_p and (not seen_p or prev_ended)
        first = True
        n_line = sum(1 for it in items if re.fullmatch(r"[a-z]+", it["word"]))
        k = 0
        for it in items:
            if not re.fullmatch(r"[a-z]+", it["word"]):
                continue
            k += 1
            toks.append(it["word"])
            head.append(bool(opens_line and first))
            lines.append((loc, is_p, k, n_line, opens_line and first))
            first = False
        if is_p:
            seen_p = True
            prev_ended = bool(items) and items[-1]["end"] == "="
    return toks, head, lines


def run(name, toks, head):
    n_head = sum(head)
    flow = [t for t, h in zip(toks, head) if not h]
    full30, flow30 = z(window(toks)), z(window(flow))
    full10, flow10 = median_tiles(toks), median_tiles(flow)
    rng = random.Random(SEED)
    idx = list(range(len(toks)))
    nulls = []
    for _ in range(DRAWS):
        drop = set(rng.sample(idx, n_head))
        kept = [t for i, t in enumerate(toks) if i not in drop]
        nulls.append(z(window(kept)))
    nh = sorted(v["hapax"] for v in nulls)
    na = sorted(v["alpha"] for v in nulls)
    res = {
        "stream": name, "tokens": len(toks), "head_tokens": n_head, "flow_tokens": len(flow),
        "full30": full30, "flow30": flow30, "full10": full10, "flow10": flow10,
        "null_hapax": {"q025": quantile(nh, 0.025), "median": quantile(nh, 0.5), "q975": quantile(nh, 0.975)},
        "null_alpha": {"q025": quantile(na, 0.025), "median": quantile(na, 0.5), "q975": quantile(na, 0.975)},
    }
    D1 = flow30["hapax"] < res["null_hapax"]["q025"]
    D2 = flow30["hapax"] <= NAT_TOP
    D3 = NAT_ALPHA[0] <= flow30["alpha"] <= NAT_ALPHA[1] and abs(flow30["alpha"] - full30["alpha"]) <= 0.10
    gap = full30["hapax"] - NAT_TOP
    res["rules"] = {"D1": D1, "D2": D2, "D3": D3,
                    "gap_to_natural_top": gap,
                    "closed_by_heads": full30["hapax"] - flow30["hapax"],
                    "closed_by_random_removal": full30["hapax"] - res["null_hapax"]["median"],
                    "closed_share_of_gap": (full30["hapax"] - flow30["hapax"]) / gap if gap > 0 else None}
    res["verdict"] = "explains" if D2 else "partial" if D1 else "no support"
    return res


def exploratory(toks, lines, shuffles=200):
    """Hapax token rate by line position (P loci, stream B); shuffle = positions permuted over the same tokens."""
    counts = Counter(toks)
    cls = []
    for t, (loc, is_p, k, n, para_first) in zip(toks, lines):
        if not is_p:
            cls.append(None)
        elif para_first:
            cls.append("para_start")
        elif k == 1:
            cls.append("line_first")
        elif k == n:
            cls.append("line_last")
        else:
            cls.append("middle")
    pos = [i for i, c in enumerate(cls) if c]
    words = [toks[i] for i in pos]
    labels = [cls[i] for i in pos]

    def rates(ws):
        acc = {}
        for w, c in zip(ws, labels):
            a = acc.setdefault(c, [0, 0])
            a[0] += 1
            a[1] += counts[w] == 1
        return {c: a[1] / a[0] for c, a in acc.items()}, {c: a[0] for c, a in acc.items()}

    obs, ns = rates(words)
    rng = random.Random(SEED)
    sims = {c: [] for c in obs}
    perm = words[:]
    for _ in range(shuffles):
        rng.shuffle(perm)
        r, _n = rates(perm)
        for c in obs:
            sims[c].append(r[c])
    out = {}
    for c in obs:
        v = sorted(sims[c])
        out[c] = {"n": ns[c], "observed": obs[c], "shuffle_lo": quantile(v, 0.025), "shuffle_hi": quantile(v, 0.975)}
    return out


def main():
    results = {}
    ta, ha = stream_A()
    results["A"] = run("A: Lesebasis (sichere Token, Labels+Absatzanfänge)", ta, ha)
    tb, hb, lines = stream_B()
    results["B"] = run("B: Konsens-Export 9.16.0 (nur Absatzanfänge)", tb, hb)
    results["exploratory_line_position_B"] = exploratory(tb, lines)
    print(json.dumps(results, indent=1, ensure_ascii=False))
    with open(P.out_path(os.path.dirname(os.path.abspath(__file__)), "result.json"), "w", encoding="utf-8") as fh:
        json.dump(results, fh, indent=1, ensure_ascii=False)


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
op2_slots.py - OP2 step 1: positional distribution of EVA glyphs inside tokens.

Unit of analysis = glyph as defined by the project mapping (/api/mapping),
segmented longest-match-first (so cth/ckh/cph/cfh/aiin/ai/ch/sh/ee/ii/oo are
single units, not letter sequences).

Position classes (only tokens with >= 3 glyphs, so all three classes exist):
  INI  = glyph slot 0
  MED  = slots 1 .. n-2
  FIN  = slot n-1

Measures:
  - per glyph: N, share INI/MED/FIN, KL divergence from the corpus position
    marginal (bits) -> "slot binding" of that glyph
  - global: I(Glyph ; Position) in bits = sum_g p(g) * KL_g
  - length-controlled variant: relative position (0..1) mean + std per glyph
"""
import json, math, re, sys, os
from collections import Counter, defaultdict
import stolfi

MAPPING = os.path.join(os.path.dirname(os.path.abspath(__file__)), "mapping.json")

def load_glyphs(path=MAPPING):
    m = json.load(open(path))["mapping"]
    groups = {e["eva"]: e["group"] for e in m}
    # longest first for greedy matching
    order = sorted(groups, key=len, reverse=True)
    return order, groups

GLYPH_ORDER, GLYPH_GROUP = load_glyphs()

ALPHA_RE = re.compile(r"^[a-z]+$")

def segment(token):
    """EVA token -> list of glyphs (longest-match-first). Returns None on residue."""
    out, i, n = [], 0, len(token)
    while i < n:
        for g in GLYPH_ORDER:
            if token.startswith(g, i):
                out.append(g)
                i += len(g)
                break
        else:
            return None
    return out

def corpus_tokens(transcriptor="H", layer_prefix="P"):
    """All certain, purely alphabetic tokens of the H layer, paragraph loci; with
    transcriptor 'consensus' (or --consensus on the command line) the text lines of the
    corpus base (corpus.py, spec scripts/CORPUS.md)."""
    if transcriptor == "consensus" or "--consensus" in sys.argv:
        import corpus
        return [(key[0], w) for key, ws in corpus.certain_lines() for w in ws if ALPHA_RE.match(w)]
    toks = []
    for path in stolfi.corpus_files():
        fol = stolfi.folio_id_of(path)
        try:
            for locus, tr, tok, pos in stolfi.folio_tokens(fol, transcriptor, layer_prefix):
                t = tok.lower()
                if stolfi.is_certain(t) and ALPHA_RE.match(t):
                    toks.append((fol, t))
        except Exception as e:
            print(f"# SKIP {fol}: {e}", file=sys.stderr)
    return toks

def kl(p, q):
    return sum(pi * math.log2(pi / qi) for pi, qi in zip(p, q) if pi > 0 and qi > 0)

def main():
    toks = corpus_tokens()
    seg_ok, seg_fail = [], Counter()
    for fol, t in toks:
        s = segment(t)
        if s is None:
            seg_fail[t] += 1
        else:
            seg_ok.append(s)

    n_tok = len(toks)
    n_seg = len(seg_ok)
    long_toks = [s for s in seg_ok if len(s) >= 3]

    print(f"# OP2 Schritt 1 — Glyph-Positionsverteilung")
    base = "Korpusbasis, Textzeilen" if "--consensus" in sys.argv else "H-Layer, P-Loci"
    print(f"Tokens ({base}, sicher, rein alphabetisch): {n_tok}")
    print(f"davon glyph-segmentierbar: {n_seg} ({100*n_seg/n_tok:.1f}%)")
    print(f"nicht segmentierbar: {sum(seg_fail.values())} Token / {len(seg_fail)} Typen")
    if seg_fail:
        print("  Top-Reste:", ", ".join(f"{w}({c})" for w, c in seg_fail.most_common(10)))
    print(f"Tokens mit >= 3 Glyphen (Analysebasis): {len(long_toks)} "
          f"({100*len(long_toks)/n_seg:.1f}% der segmentierten)")
    print(f"Glyph-Vorkommen in der Analysebasis: {sum(len(s) for s in long_toks)}")
    print()

    # position class counts
    pos = defaultdict(Counter)   # glyph -> Counter(INI/MED/FIN)
    relpos = defaultdict(list)   # glyph -> list of relative positions
    for s in long_toks:
        n = len(s)
        for i, g in enumerate(s):
            cls = "INI" if i == 0 else ("FIN" if i == n - 1 else "MED")
            pos[g][cls] += 1
            relpos[g].append(i / (n - 1))

    classes = ["INI", "MED", "FIN"]
    total = Counter()
    for g, c in pos.items():
        total.update(c)
    N = sum(total.values())
    marg = [total[c] / N for c in classes]
    print(f"Positions-Marginal im Korpus: "
          + "  ".join(f"{c} {m*100:.1f}%" for c, m in zip(classes, marg)))
    print()

    rows = []
    mi = 0.0
    for g, c in pos.items():
        n = sum(c.values())
        p = [c[k] / n for k in classes]
        d = kl(p, marg)
        mi += (n / N) * d
        rp = relpos[g]
        mean = sum(rp) / len(rp)
        var = sum((x - mean) ** 2 for x in rp) / len(rp)
        rows.append((g, n, p, d, mean, var ** 0.5))

    rows.sort(key=lambda r: -r[3])
    print(f"I(Glyph ; Position) = {mi:.4f} bit   (max moeglich: H(Pos) = "
          f"{-sum(m*math.log2(m) for m in marg):.4f} bit)")
    print()
    print(f"{'Glyph':<6}{'Gruppe':<10}{'N':>7}{'INI%':>8}{'MED%':>8}{'FIN%':>8}"
          f"{'KL(bit)':>9}{'relPos':>8}{'sd':>7}")
    print("-" * 71)
    for g, n, p, d, mean, sd in rows:
        print(f"{g:<6}{GLYPH_GROUP.get(g,'?'):<10}{n:>7}"
              f"{p[0]*100:>8.1f}{p[1]*100:>8.1f}{p[2]*100:>8.1f}"
              f"{d:>9.3f}{mean:>8.2f}{sd:>7.2f}")

    # dump machine-readable
    out = {
        "n_tokens": n_tok, "n_segmented": n_seg, "n_analysis": len(long_toks),
        "marginal": dict(zip(classes, marg)),
        "mi_bits": mi,
        "glyphs": {g: {"n": n, "INI": p[0], "MED": p[1], "FIN": p[2],
                       "kl_bits": d, "relpos_mean": mean, "relpos_sd": sd,
                       "group": GLYPH_GROUP.get(g)}
                   for g, n, p, d, mean, sd in rows},
        "unsegmentable": dict(seg_fail.most_common()),
    }
    # The published result is the H-layer run; a consensus run writes beside it.
    target = "op2_step1_consensus.json" if "--consensus" in sys.argv else "op2_step1.json"
    json.dump(out, open(target, "w"), ensure_ascii=False, indent=1)
    print(f"\n-> {target}")

if __name__ == "__main__":
    main()

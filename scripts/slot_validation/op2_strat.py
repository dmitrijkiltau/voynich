#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
op2_strat.py - OP2 step 2b: length-stratified comparison.

The unstratified run is confounded: roots average 2.32 glyphs, the placebo
residues have a different length distribution, and I(G;Pos) depends on length
(more MED slots in longer strings). Here MI is computed WITHIN each residue
length n = 3, 4, 5, 6+, so full tokens / roots / placebo are compared only
against strings of identical length.
"""
import json, math, random, sys, os
from collections import Counter, defaultdict
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import op2_slots as S
from op2_strip import strip_prefix, strip_suffix, MIN_ROOT_GLYPHS, CLASSES


def mi_of(seglists):
    pos = defaultdict(Counter)
    for s in seglists:
        n = len(s)
        for i, g in enumerate(s):
            pos[g]["INI" if i == 0 else ("FIN" if i == n - 1 else "MED")] += 1
    total = Counter()
    for c in pos.values():
        total.update(c)
    N = sum(total.values())
    if N == 0:
        return 0.0, 0.0, 0
    marg = [total[c] / N for c in CLASSES]
    mi = 0.0
    for g, c in pos.items():
        n = sum(c.values())
        p = [c[k] / n for k in CLASSES]
        mi += (n / N) * sum(pi * math.log2(pi / qi)
                            for pi, qi in zip(p, marg) if pi > 0 and qi > 0)
    H = -sum(m * math.log2(m) for m in marg if m > 0)
    return mi, H, N


def main():
    toks = [t for _f, t in S.corpus_tokens()]
    segs = [(t, S.segment(t)) for t in toks]
    segs = [(t, s) for t, s in segs if s is not None]

    full, roots, cuts = [], [], []
    for t, s in segs:
        chain, rest = strip_prefix(t)
        suf, root = strip_suffix(rest)
        rseg = S.segment(root)
        if rseg is None or len(rseg) < MIN_ROOT_GLYPHS:
            continue
        full.append(s)
        roots.append(rseg)
        cuts.append((len(s) - len(S.segment(rest)),
                     len(S.segment(rest)) - len(rseg)))

    rnd = random.Random(20260803)
    pool = cuts[:]
    rnd.shuffle(pool)
    placebo = []
    for s, (fc, bc) in zip(full, pool):
        r = s[fc: len(s) - bc] if bc else s[fc:]
        if len(r) >= MIN_ROOT_GLYPHS:
            placebo.append(r)

    def by_len(lists):
        d = defaultdict(list)
        for s in lists:
            d[min(len(s), 6)].append(s)
        return d

    F, R, P = by_len(full), by_len(roots), by_len(placebo)

    print("# OP2 Schritt 2b — längen-stratifiziert")
    print("MI innerhalb identischer Stringlänge; '6' = 6 und länger gepoolt.\n")
    print(f"{'Länge':<7}{'n_voll':>8}{'MI_voll':>9}"
          f"{'n_wurz':>8}{'MI_wurz':>9}{'n_plac':>8}{'MI_plac':>9}"
          f"{'H(Pos)':>9}   Deutung")
    print("-" * 84)
    for L in (3, 4, 5, 6):
        mf, Hf, _ = mi_of(F[L])
        mr, Hr, _ = mi_of(R[L])
        mp, Hp, _ = mi_of(P[L])
        verdict = ("Wurzel > Placebo" if mr > mp + 0.02
                   else "Wurzel ~ Placebo" if abs(mr - mp) <= 0.02
                   else "Wurzel < Placebo")
        print(f"{L:<7}{len(F[L]):>8}{mf:>9.4f}{len(R[L]):>8}{mr:>9.4f}"
              f"{len(P[L]):>8}{mp:>9.4f}{Hf:>9.4f}   {verdict}")

    # pooled, weighted by the ROOT length distribution (so all three levels are
    # evaluated on the same length mix)
    w = {L: len(R[L]) for L in (3, 4, 5, 6)}
    W = sum(w.values())
    def pooled(D):
        return sum(w[L] / W * mi_of(D[L])[0] for L in (3, 4, 5, 6) if D[L])
    print()
    print(f"Gepoolt (gewichtet mit der Wurzel-Längenverteilung, n={W} Strings):")
    print(f"  Volltoken  I(G;Pos) = {pooled(F):.4f} bit")
    print(f"  Wurzeln    I(G;Pos) = {pooled(R):.4f} bit")
    print(f"  Placebo    I(G;Pos) = {pooled(P):.4f} bit")

    json.dump({"weights": w,
               "pooled": {"full": pooled(F), "root": pooled(R), "placebo": pooled(P)},
               "strata": {L: {"full": mi_of(F[L])[0], "root": mi_of(R[L])[0],
                              "placebo": mi_of(P[L])[0],
                              "n_full": len(F[L]), "n_root": len(R[L]),
                              "n_placebo": len(P[L])}
                          for L in (3, 4, 5, 6)}},
              open("op2_step2b.json", "w"), ensure_ascii=False, indent=1)
    print("\n-> op2_step2b.json")


if __name__ == "__main__":
    main()

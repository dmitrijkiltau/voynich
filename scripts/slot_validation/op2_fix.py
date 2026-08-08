#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
op2_fix.py - OP2 correction: conditioned instead of greedy stripping.

The symmetry check showed the step-2/3 root comparison was biased:

  share of root-initial glyphs that COULD have been stripped
    Hebrew  85.6% (word) -> 69.4% (root)   factor 1.2
    Voynich 46.3% (token) -> 4.7% (root)   factor 9.9

The WLC segmentation is lexically determined, so Hebrew roots keep beginning
with waw/he/bet/... whenever that is what the root actually starts with. My
Voynich stripper was maximal and unconditioned: it removed ANY initial
o/d/l/k/t/y/q/p as long as >=2 glyphs remained, so Voynich roots almost never
begin with a strippable glyph BY CONSTRUCTION. The two root sets were not
comparable, and the "residual anomaly carried by ch/sh" was an artefact of
exactly this depletion.

Fix: a prefix is only stripped when the remainder is INDEPENDENTLY ATTESTED
as a standalone corpus type (the app's "guarded" logic for k-). Same for the
suffix. This is the structural analogue of the WLC's lexical segmentation.
"""
import json, math, random, sys, os
from collections import Counter, defaultdict
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import op2_slots as S
import op2_hebrew2 as H
import importlib.util

spec = importlib.util.spec_from_file_location("cut", os.path.join(os.path.dirname(os.path.abspath(__file__)), "cut.py"))
cut = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cut)

MIN_ROOT = 2
MIN_ATTEST = 1
CLASSES = ["INI", "MED", "FIN"]
SUFFIXES = sorted(set(cut._KNOWN_SUFFIXES) | set(cut.R41_RELATIVE_SUFFIXES),
                  key=len, reverse=True)


def conditioned_strip(token, types):
    """Strip prefixes/suffix only when the remainder is an attested type."""
    rest, max_slot, n = token, -1, 0
    while n < cut._CHAIN_CAP:
        hit = None
        for p in cut._CHAIN_STRIP:
            if not rest.startswith(p):
                continue
            if p in cut.R41_INVENTORY:
                slot = cut.R41_INVENTORY[p][1]
                if slot <= max_slot:
                    continue
                if p == 'd' and rest is not token and False:
                    continue
                new_max = slot
            else:
                new_max = max_slot
            cand = rest[len(p):]
            seg = S.segment(cand)
            if not seg or len(seg) < MIN_ROOT:
                continue
            if types.get(cand, 0) < MIN_ATTEST:       # <-- the condition
                continue
            hit, rest, max_slot = p, cand, new_max
            n += 1
            break
        if hit is None:
            break
    for s in SUFFIXES:
        if rest.endswith(s) and len(rest) > len(s):
            cand = rest[: -len(s)]
            seg = S.segment(cand)
            if seg and len(seg) >= MIN_ROOT and types.get(cand, 0) >= MIN_ATTEST:
                rest = cand
                break
    return rest


def mi_of(strings):
    pos = defaultdict(Counter)
    for s in strings:
        n = len(s)
        for i, g in enumerate(s):
            pos[g]["INI" if i == 0 else ("FIN" if i == n - 1 else "MED")] += 1
    total = Counter()
    for c in pos.values():
        total.update(c)
    N = sum(total.values())
    if N == 0:
        return 0.0
    marg = [total[c] / N for c in CLASSES]
    mi = 0.0
    for g, c in pos.items():
        k = sum(c.values())
        p = [c[x] / k for x in CLASSES]
        mi += (k / N) * sum(pi * math.log2(pi / qi)
                            for pi, qi in zip(p, marg) if pi > 0 and qi > 0)
    return mi


def by_len(strings):
    d = defaultdict(list)
    for s in strings:
        if len(s) >= 3:
            d[min(len(s), 6)].append(s)
    return d


def main():
    rows = S.corpus_tokens()
    toks = [t for _f, t in rows]
    types = Counter(toks)

    roots, fulls = [], []
    for t in toks:
        s = S.segment(t)
        if not s:
            continue
        r = conditioned_strip(t, types)
        rs = S.segment(r)
        if rs and len(rs) >= MIN_ROOT:
            fulls.append(s)
            roots.append(rs)

    STRIP = set(cut._CHAIN_STRIP)
    ini = Counter(r[0] for r in roots if len(r) >= 3)
    tot = sum(ini.values())
    share = sum(v for g, v in ini.items() if g in STRIP) / tot * 100
    fini = Counter(f[0] for f in fulls if len(f) >= 3)
    fshare = sum(v for g, v in fini.items() if g in STRIP) / sum(fini.values()) * 100

    print("# OP2 — Korrektur: lexikalisch konditionierter Strip")
    print(f"Token verarbeitet: {len(fulls)}")
    print(f"mittlere Länge: Token {sum(len(f) for f in fulls)/len(fulls):.2f} -> "
          f"Wurzel {sum(len(r) for r in roots)/len(roots):.2f} Glyphen")
    print()
    print("Symmetrieprüfung neu — Anteil strippbarer Initialglyphen:")
    print(f"  Voynich Volltoken : {fshare:.1f}%")
    print(f"  Voynich Wurzel    : {share:.1f}%   (vorher gierig: 4.7%)")
    print(f"  Hebräisch Wurzel  : 69.4%  (Referenz aus der Symmetrieprüfung)")
    print(f"  Rückgangsfaktor Voynich: {fshare/share:.1f}  (vorher 9.9 · Hebräisch 1.2)")
    print()

    F, R = by_len(fulls), by_len(roots)
    entries, _ = H.wlc_entries()
    hf, hr = [], []
    for sg, cd in entries:
        f, r = H.split_word(sg, cd, True)
        if len(f) >= 3:
            hf.append(list(f))
        if len(r) >= 3:
            hr.append(list(r))
    HF, HR = by_len(hf), by_len(hr)

    print("I(Glyph;Position) in bit, längen-stratifiziert:")
    print(f"{'Länge':<7}{'Voyn. voll':>12}{'Voyn. Wurzel':>14}{'Hebr. voll':>12}"
          f"{'Hebr. Wurzel':>14}{'n Voyn.Wz':>11}")
    print("-" * 70)
    pool = {}
    for L in (3, 4, 5, 6):
        a, b, c, d = mi_of(F[L]), mi_of(R[L]), mi_of(HF[L]), mi_of(HR[L])
        pool[L] = (a, b, c, d, len(R[L]))
        print(f"{L:<7}{a:>12.4f}{b:>14.4f}{c:>12.4f}{d:>14.4f}{len(R[L]):>11}")

    W = sum(v[4] for v in pool.values())
    print()
    print(f"Gepoolt (Gewichte = Voynich-Wurzellängen, n={W}):")
    for i, lbl in enumerate(["Voynich Volltoken", "Voynich Wurzeln",
                             "Hebräisch Vollwörter", "Hebräisch Wurzeln"]):
        v = sum(pool[L][4] / W * pool[L][i] for L in (3, 4, 5, 6))
        print(f"  {lbl:<24}{v:.4f} bit")

    json.dump({"root_initial_strippable_share": share,
               "full_initial_strippable_share": fshare,
               "strata": {L: {"voy_full": pool[L][0], "voy_root": pool[L][1],
                              "heb_full": pool[L][2], "heb_root": pool[L][3],
                              "n": pool[L][4]} for L in pool}},
              open("op2_fix.json", "w"), ensure_ascii=False, indent=1)
    print("\n-> op2_fix.json")


if __name__ == "__main__":
    main()

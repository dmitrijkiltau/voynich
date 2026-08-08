#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
op2_strip.py - OP2 step 2: does the documented morphology explain the slot grammar?

Procedure per token (glyph units, mapping v9.9.7):
  1. maximal slot-valid prefix chain (R41 shells + transparent y-/t-/p- +
     R66 c-bank clusters), taken from cut.py's own inventory
  2. one longest known suffix (cut.py _KNOWN_SUFFIXES + R41_RELATIVE_SUFFIXES)
  3. residue = root; must keep >= MIN_ROOT_GLYPHS glyphs

Then I(Glyph;Position) is recomputed on the roots and compared with:
  A) the same measure on the FULL tokens of the same token set
  B) a PLACEBO trim: same empirical (front_cut, back_cut) length distribution,
     but assigned to tokens at random - isolates how much of the drop is merely
     an artefact of shortening/trimming rather than of morphology.

Non-tautological core comparison: for glyphs that survive into roots, compare
their per-glyph KL in full tokens vs in roots.
"""
import json, math, random, sys, os
from collections import Counter, defaultdict
import importlib.util

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import op2_slots as S

spec = importlib.util.spec_from_file_location("cut", os.path.join(os.path.dirname(os.path.abspath(__file__)), "cut.py"))
cut = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cut)

MIN_ROOT_GLYPHS = 2
SUFFIXES = sorted(set(cut._KNOWN_SUFFIXES) | set(cut.R41_RELATIVE_SUFFIXES), key=len, reverse=True)
CLASSES = ["INI", "MED", "FIN"]


def strip_prefix(token):
    """Maximal slot-valid prefix chain. Returns (chain, rest_string)."""
    rest, chain, max_slot = token, [], -1
    while True:
        hit = None
        for p in cut._CHAIN_STRIP:
            if not rest.startswith(p):
                continue
            if p in cut.R41_INVENTORY:
                slot = cut.R41_INVENTORY[p][1]
                if slot <= max_slot:
                    continue
                if p == 'd' and any(c not in ('op', 'of') for c in chain):
                    continue
                new_max = slot
            else:
                new_max = max_slot
            cand = rest[len(p):]
            if S.segment(cand) is None or len(S.segment(cand)) < MIN_ROOT_GLYPHS:
                continue
            hit, new_rest, hit_slot = p, cand, new_max
            break
        if hit is None:
            cx = cut._cxh_step(rest, max_slot)
            if cx:
                label, cand, slot = cx
                seg = S.segment(cand)
                if seg is not None and len(seg) >= MIN_ROOT_GLYPHS:
                    chain.append(label)
                    rest, max_slot = cand, slot
                    if len(chain) >= cut._CHAIN_CAP:
                        break
                    continue
            break
        chain.append(hit)
        rest, max_slot = new_rest, hit_slot
        if len(chain) >= cut._CHAIN_CAP:
            break
    return chain, rest


def strip_suffix(rest):
    for s in SUFFIXES:
        if rest.endswith(s) and len(rest) > len(s):
            cand = rest[: -len(s)]
            seg = S.segment(cand)
            if seg is not None and len(seg) >= MIN_ROOT_GLYPHS:
                return s, cand
    return None, rest


def pos_stats(seglists):
    """[glyph lists] -> (mi_bits, marginal, per-glyph dict). Only len>=3."""
    pos = defaultdict(Counter)
    for s in seglists:
        n = len(s)
        if n < 3:
            continue
        for i, g in enumerate(s):
            pos[g]["INI" if i == 0 else ("FIN" if i == n - 1 else "MED")] += 1
    total = Counter()
    for c in pos.values():
        total.update(c)
    N = sum(total.values())
    if N == 0:
        return 0.0, [0, 0, 0], {}, 0
    marg = [total[c] / N for c in CLASSES]
    per, mi = {}, 0.0
    for g, c in pos.items():
        n = sum(c.values())
        p = [c[k] / n for k in CLASSES]
        d = sum(pi * math.log2(pi / qi) for pi, qi in zip(p, marg) if pi > 0 and qi > 0)
        mi += (n / N) * d
        per[g] = {"n": n, "p": p, "kl": d}
    return mi, marg, per, N


def main():
    toks = [t for _f, t in S.corpus_tokens()]
    segs = [(t, S.segment(t)) for t in toks]
    segs = [(t, s) for t, s in segs if s is not None]

    full, roots, cuts, analysed = [], [], [], []
    n_pref = n_suf = 0
    for t, s in segs:
        chain, rest = strip_prefix(t)
        suf, root = strip_suffix(rest)
        rseg = S.segment(root)
        if rseg is None or len(rseg) < MIN_ROOT_GLYPHS:
            continue
        fcut = len(s) - len(S.segment(rest))
        bcut = len(S.segment(rest)) - len(rseg)
        full.append(s)
        roots.append(rseg)
        cuts.append((fcut, bcut))
        analysed.append(t)
        n_pref += 1 if chain else 0
        n_suf += 1 if suf else 0

    print("# OP2 Schritt 2 — Positionsbindung nach Abschälen der Morphologie")
    print(f"Token analysierbar: {len(full)} von {len(segs)} segmentierten "
          f"({100*len(full)/len(segs):.1f}%)")
    print(f"  mit Präfixkette: {n_pref} ({100*n_pref/len(full):.1f}%) · "
          f"mit Suffix: {n_suf} ({100*n_suf/len(full):.1f}%)")
    print(f"  mittlere Tokenlänge {sum(len(s) for s in full)/len(full):.2f} Glyphen "
          f"-> Wurzellänge {sum(len(s) for s in roots)/len(roots):.2f} Glyphen")

    mi_f, marg_f, per_f, N_f = pos_stats(full)
    mi_r, marg_r, per_r, N_r = pos_stats(roots)

    # Placebo: same cut-length distribution, randomly reassigned
    rnd = random.Random(20260803)
    placebo = []
    pool = cuts[:]
    rnd.shuffle(pool)
    for s, (fc, bc) in zip(full, pool):
        if len(s) - fc - bc < MIN_ROOT_GLYPHS:
            continue
        placebo.append(s[fc: len(s) - bc] if bc else s[fc:])
    mi_p, marg_p, per_p, N_p = pos_stats(placebo)

    print()
    print(f"{'Ebene':<34}{'Glyph-Vork.':>12}{'I(G;Pos) bit':>14}{'H(Pos) bit':>12}")
    for lbl, mi, marg, N in (("Volltoken (gleiche Menge)", mi_f, marg_f, N_f),
                             ("Wurzeln nach Morphologie-Strip", mi_r, marg_r, N_r),
                             ("Placebo-Trim (gleiche Kürzung)", mi_p, marg_p, N_p)):
        H = -sum(m * math.log2(m) for m in marg if m > 0)
        print(f"{lbl:<34}{N:>12}{mi:>14.4f}{H:>12.4f}")

    print()
    print("Kernvergleich — Glyphen, die in den Wurzeln überleben (N>=200):")
    print(f"{'Glyph':<6}{'N_voll':>8}{'KL_voll':>9}{'N_wurz':>8}{'KL_wurz':>9}"
          f"{'Δ':>8}   {'INI/MED/FIN Wurzel':>22}")
    print("-" * 78)
    rows = []
    for g, r in per_r.items():
        if r["n"] < 200:
            continue
        f = per_f.get(g)
        rows.append((g, f["n"] if f else 0, f["kl"] if f else float("nan"),
                     r["n"], r["kl"], (r["kl"] - f["kl"]) if f else float("nan"), r["p"]))
    rows.sort(key=lambda x: -x[4])
    for g, nf, kf, nr, kr, d, p in rows:
        print(f"{g:<6}{nf:>8}{kf:>9.3f}{nr:>8}{kr:>9.3f}{d:>8.3f}   "
              f"{p[0]*100:>6.1f}{p[1]*100:>7.1f}{p[2]*100:>7.1f}")

    json.dump({"mi_full": mi_f, "mi_root": mi_r, "mi_placebo": mi_p,
               "n_full": N_f, "n_root": N_r, "n_placebo": N_p,
               "per_full": per_f, "per_root": per_r, "per_placebo": per_p,
               "n_tokens": len(full), "n_prefixed": n_pref, "n_suffixed": n_suf},
              open("op2_step2.json", "w"), ensure_ascii=False, indent=1)
    print("\n-> op2_step2.json")


if __name__ == "__main__":
    main()

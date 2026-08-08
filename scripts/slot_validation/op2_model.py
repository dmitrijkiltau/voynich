#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
op2_model.py - OP2 step 4: formal slot model + restrictiveness.

The slot grammar is stated as an explicit constraint set:

    SLOT(g) subset of {INI, MED, FIN}   for every glyph g

learned from the corpus (a class counts as licensed for g when it carries
>= THRESH of g's occurrences). A string conforms iff every glyph sits in a
licensed class.

Two numbers characterise such a grammar:
  COVERAGE      share of real strings that conform   (fit)
  RESTRICTIVE   share of RANDOM PERMUTATIONS of the same glyph multiset that
                conform   (how much the grammar actually forbids)

A grammar that licenses everything has coverage 1.0 and restrictiveness 1.0
and says nothing. The informative quantity is the gap. Run identically on
Voynich full tokens, Voynich roots and Hebrew words/roots, so the strength of
the slot grammar is directly comparable across the three.
"""
import json, math, random, sys, os
from collections import Counter, defaultdict
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import op2_slots as S
from op2_strip import strip_prefix, strip_suffix, MIN_ROOT_GLYPHS
import op2_hebrew2 as H

THRESH = 0.01
N_PERM = 20
CLASSES = ["INI", "MED", "FIN"]


def cls(i, n):
    return "INI" if i == 0 else ("FIN" if i == n - 1 else "MED")


def learn(strings, thresh=THRESH):
    cnt = defaultdict(Counter)
    for s in strings:
        n = len(s)
        for i, g in enumerate(s):
            cnt[g][cls(i, n)] += 1
    grammar = {}
    for g, c in cnt.items():
        tot = sum(c.values())
        grammar[g] = {k for k in CLASSES if c[k] / tot >= thresh}
    return grammar


def conforms(s, grammar):
    n = len(s)
    return all(cls(i, n) in grammar.get(g, set(CLASSES)) for i, g in enumerate(s))


def evaluate(strings, label, rnd):
    strings = [s for s in strings if len(s) >= 3]
    grammar = learn(strings)
    cov = sum(conforms(s, grammar) for s in strings) / len(strings)
    ok = tot = 0
    for s in strings:
        lst = list(s)
        for _ in range(N_PERM):
            rnd.shuffle(lst)
            ok += conforms(lst, grammar)
            tot += 1
    restr = ok / tot
    slots = sum(len(v) for v in grammar.values()) / len(grammar)
    print(f"{label:<38}{len(strings):>9}{len(grammar):>8}{slots:>9.2f}"
          f"{cov*100:>10.1f}{restr*100:>10.1f}{cov/restr:>9.2f}")
    return {"n": len(strings), "glyphs": len(grammar), "mean_slots": slots,
            "coverage": cov, "restrictiveness": restr, "ratio": cov / restr,
            "grammar": {g: sorted(v) for g, v in sorted(grammar.items())}}


def main():
    rnd = random.Random(20260803)

    toks = [t for _f, t in S.corpus_tokens()]
    segs = [s for s in (S.segment(t) for t in toks) if s is not None]
    v_roots = []
    for s in segs:
        t = "".join(s)
        _c, rest = strip_prefix(t)
        _sf, root = strip_suffix(rest)
        r = S.segment(root)
        if r and len(r) >= MIN_ROOT_GLYPHS:
            v_roots.append(r)

    entries, _sk = H.wlc_entries()
    h_full, h_root = [], []
    for sg, cd in entries:
        f, r = H.split_word(sg, cd, True)
        if len(f) >= 2:
            h_full.append(list(f))
        if len(r) >= 2:
            h_root.append(list(r))

    print("# OP2 Schritt 4 — formales Slot-Modell")
    print(f"Lizenzschwelle {THRESH:.0%} der Vorkommen eines Glyphs · "
          f"{N_PERM} Permutationen je String\n")
    print(f"{'Ebene':<38}{'n':>9}{'Glyphen':>8}{'Slots/G':>9}"
          f"{'Cov%':>10}{'Restr%':>10}{'Cov/Restr':>9}")
    print("-" * 93)
    res = {}
    res["voynich_full"] = evaluate(segs, "Voynich Volltoken", rnd)
    res["voynich_root"] = evaluate(v_roots, "Voynich Wurzeln (nach Strip)", rnd)
    res["hebrew_full"] = evaluate(h_full, "Hebräisch Vollwörter (WLC)", rnd)
    res["hebrew_root"] = evaluate(h_root, "Hebräisch Wurzeln (WLC-Morph.)", rnd)

    print()
    print("Lesart: Restr% = Anteil zufälliger Umstellungen desselben Glyph-Multisets,")
    print("den die Grammatik noch durchlässt. Niedrig = die Slot-Grammatik verbietet viel.")

    print("\nVoynich-Slot-Grammatik (Volltoken), Glyphen mit nur EINEM lizenzierten Slot:")
    g = res["voynich_full"]["grammar"]
    single = {k: v[0] for k, v in g.items() if len(v) == 1}
    for k, v in sorted(single.items(), key=lambda x: x[1]):
        print(f"  {k:<6} -> {v}")
    print(f"  ({len(single)} von {len(g)} Glyphen sind auf einen einzigen Slot festgelegt)")

    print("\nDieselbe Auswertung für die Wurzeln:")
    gr = res["voynich_root"]["grammar"]
    singler = {k: v[0] for k, v in gr.items() if len(v) == 1}
    for k, v in sorted(singler.items(), key=lambda x: x[1]):
        print(f"  {k:<6} -> {v}")
    print(f"  ({len(singler)} von {len(gr)} Glyphen)")

    json.dump(res, open("op2_step4.json", "w"), ensure_ascii=False, indent=1)
    print("\n-> op2_step4.json")


if __name__ == "__main__":
    main()

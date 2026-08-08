#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
op2_hebrew2.py - OP2 step 3b: Hebrew calibration using the WLC's OWN
morpheme segmentation instead of a heuristic stripper.

Each <w> carries text segments separated by '/' and a matching morph code
chain (e.g. HC/Td/Ncbsa = conjunction + article + noun). So the "root after
documented morphology" can be taken from the edition itself rather than
guessed - which is what the naive stripper in op2_hebrew.py got wrong
(it stripped any word-initial waw/he/bet/... and thereby manufactured
structure in the residue).

Prefix codes : C (conjunction), R (preposition), Td/Ti (article/interrogative)
Suffix codes : S... (pronominal suffix)
Stem         : everything else

Variant V+ additionally removes the prefix-conjugation letter of yiqtol forms
(morph V..i / V..w), because the EVA side does strip its verbal prefixes
y-/t- (R3/R4) - without this the comparison is biased against Voynich.
"""
import json, math, re, zipfile, random
from collections import Counter, defaultdict

NS = "{http://www.bibletechnologies.net/2003/OSIS/namespace}"
CLASSES = ["INI", "MED", "FIN"]
FINALS = {"ך": "כ", "ם": "מ", "ן": "נ", "ף": "פ", "ץ": "צ"}
CONS = set("אבגדהוזחטיכלמנסעפצקרשתךםןףץ")
MIN_ROOT = 2


def skel(s):
    return "".join(c for c in s if c in CONS)


def wlc_entries(zpath="morphhb.zip"):
    import xml.etree.ElementTree as ET
    z = zipfile.ZipFile(zpath)
    names = [n for n in z.namelist()
             if n.startswith("morphhb-master/wlc/") and n.endswith(".xml")
             and "WordList" not in n]
    out, skipped = [], 0
    for n in names:
        try:
            root = ET.fromstring(z.read(n))
        except ET.ParseError:
            continue
        for w in root.iter(NS + "w"):
            txt = "".join(w.itertext()).replace("\u05be", "")
            morph = w.get("morph") or ""
            if not morph.startswith("H"):
                skipped += 1
                continue
            segs = [skel(p) for p in txt.split("/")]
            codes = morph[1:].split("/")
            if len(segs) != len(codes):
                skipped += 1
                continue
            out.append((segs, codes))
    return out, skipped


def is_prefix(code):
    return code.startswith(("C", "R", "Td", "Ti", "Tj"))


def is_suffix(code):
    return code.startswith("S")


def split_word(segs, codes, strip_verb_prefix=False):
    """-> (full, root). root = stem segments only."""
    full = "".join(segs)
    stem = "".join(s for s, c in zip(segs, codes)
                   if not is_prefix(c) and not is_suffix(c))
    if strip_verb_prefix:
        for s, c in zip(segs, codes):
            if c.startswith("V") and len(c) >= 3 and c[2] in ("i", "w", "j") \
               and s and len(stem) - 1 >= MIN_ROOT and stem.startswith(s[0]):
                stem = stem[1:]
                break
    return full, stem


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
        return 0.0, {}
    marg = [total[c] / N for c in CLASSES]
    mi, per = 0.0, {}
    for g, c in pos.items():
        n = sum(c.values())
        p = [c[k] / n for k in CLASSES]
        d = sum(pi * math.log2(pi / qi) for pi, qi in zip(p, marg) if pi > 0 and qi > 0)
        mi += (n / N) * d
        per[g] = {"n": n, "kl": d, "p": p}
    return mi, per


def by_len(strings):
    d = defaultdict(list)
    for s in strings:
        if len(s) >= 3:
            d[min(len(s), 6)].append(s)
    return d


def run(entries, norm, strip_vp, label):
    fulls, roots, cuts = [], [], []
    for segs, codes in entries:
        f, r = split_word(segs, codes, strip_vp)
        if norm:
            f = "".join(FINALS.get(c, c) for c in f)
            r = "".join(FINALS.get(c, c) for c in r)
        if len(f) < 2 or len(r) < MIN_ROOT:
            continue
        fulls.append(f)
        roots.append(r)
        cuts.append(len(f) - len(r))
    rnd = random.Random(20260803)
    pool = cuts[:]
    rnd.shuffle(pool)
    placebo = [f[c:] if len(f) - c >= MIN_ROOT else f for f, c in zip(fulls, pool)]

    F, R, P = by_len(fulls), by_len(roots), by_len(placebo)
    print(f"\n## {label}   (n={len(fulls)} Wörter)")
    print(f"{'Länge':<7}{'n_voll':>9}{'MI_voll':>9}{'n_wurz':>9}{'MI_wurz':>9}"
          f"{'n_plac':>9}{'MI_plac':>9}")
    print("-" * 61)
    res = {}
    for L in (3, 4, 5, 6):
        mf = mi_of(F[L])[0]; mr = mi_of(R[L])[0]; mp = mi_of(P[L])[0]
        res[L] = {"full": mf, "root": mr, "placebo": mp,
                  "n_full": len(F[L]), "n_root": len(R[L]), "n_placebo": len(P[L])}
        print(f"{L:<7}{len(F[L]):>9}{mf:>9.4f}{len(R[L]):>9}{mr:>9.4f}"
              f"{len(P[L]):>9}{mp:>9.4f}")
    return res, R


def main():
    entries, skipped = wlc_entries()
    print("# OP2 Schritt 3b — hebräische Kalibrierung mit WLC-Morphemsegmentierung")
    print(f"Wörter mit auswertbarer Morphologie: {len(entries)} "
          f"(übersprungen: {skipped})")
    npref = sum(1 for s, c in entries if any(is_prefix(x) for x in c))
    nsuf = sum(1 for s, c in entries if any(is_suffix(x) for x in c))
    print(f"  mit Präfixmorphem: {npref} ({100*npref/len(entries):.1f}%) · "
          f"mit Suffixmorphem: {nsuf} ({100*nsuf/len(entries):.1f}%)")

    a, _ = run(entries, False, False, "Variante (a) — Finalformen erhalten, ohne Verbalpräfix-Strip")
    av, Rav = run(entries, False, True, "Variante (a+V) — Finalformen erhalten, Jiqtol-Präfix zusätzlich gestrippt")
    b, _ = run(entries, True, False, "Variante (b) — Finalformen normalisiert")
    bv, _ = run(entries, True, True, "Variante (b+V) — normalisiert + Jiqtol-Präfix gestrippt")

    json.dump({"n": len(entries), "a": a, "a_verb": av, "b": b, "b_verb": bv},
              open("op2_step3b.json", "w"), ensure_ascii=False, indent=1)
    print("\n-> op2_step3b.json")


if __name__ == "__main__":
    main()

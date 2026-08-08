#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
op2_hebrew.py - OP2 step 3: calibration against Biblical Hebrew (WLC).

The OP2 claim "positional binding of this kind matches no natural language"
has never been measured against a semitic reference. Hebrew has strong
positional structure of its own: five final forms, a prefix conjugation,
proclitic particles. This script runs the IDENTICAL measure on the WLC
consonantal skeleton, length-stratified, so the Voynich numbers can be read
against a real baseline.

Two variants, because the choice is substantive:
  (a) final forms KEPT as distinct graphemes  - the fair analogue to EVA, where
      n / m / aiin are likewise distinct glyphs with final binding
  (b) final forms NORMALISED to their medial counterparts - removes the
      trivially positional part of the script and asks what is left
"""
import json, math, re, sys, os, zipfile, random
from collections import Counter, defaultdict

CLASSES = ["INI", "MED", "FIN"]
NS = "{http://www.bibletechnologies.net/2003/OSIS/namespace}"

FINALS = {"ך": "כ", "ם": "מ", "ן": "נ", "ף": "פ", "ץ": "צ"}
CONS = set("אבגדהוזחטיכלמנסעפצקרשתךםןףץ")

# documented Hebrew affixes (proclitics / common inflectional endings)
HEB_PREFIXES = ["ו", "ה", "ב", "כ", "ל", "מ", "ש", "י", "ת", "נ", "א"]
HEB_SUFFIXES = ["יהם", "ותיו", "ינו", "יכם", "ים", "ות", "כם", "הם", "נו",
                "תי", "יו", "ה", "ו", "י", "ך", "ם", "ן", "ת", "נ"]
MIN_ROOT = 2


def wlc_words(zpath="morphhb.zip"):
    import xml.etree.ElementTree as ET
    z = zipfile.ZipFile(zpath)
    names = [n for n in z.namelist()
             if n.startswith("morphhb-master/wlc/") and n.endswith(".xml")
             and "WordList" not in n]
    words, books = [], 0
    for n in names:
        try:
            root = ET.fromstring(z.read(n))
        except ET.ParseError:
            continue
        books += 1
        for w in root.iter(NS + "w"):
            txt = "".join(w.itertext())
            for part in re.split(r"[/\u05be\s]+", txt):   # maqqef + morph divider
                skel = "".join(c for c in part if c in CONS)
                if len(skel) >= 2:
                    words.append(skel)
    return words, books, len(names)


def strip_heb(word, prefixes, suffixes):
    rest = word
    npre = 0
    while npre < 3:
        hit = None
        for p in sorted(prefixes, key=len, reverse=True):
            if rest.startswith(p) and len(rest) - len(p) >= MIN_ROOT:
                hit = p
                break
        if not hit:
            break
        rest = rest[len(hit):]
        npre += 1
    for s in sorted(suffixes, key=len, reverse=True):
        if rest.endswith(s) and len(rest) - len(s) >= MIN_ROOT:
            rest = rest[: -len(s)]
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
        return 0.0, 0.0, {}
    marg = [total[c] / N for c in CLASSES]
    mi, per = 0.0, {}
    for g, c in pos.items():
        n = sum(c.values())
        p = [c[k] / n for k in CLASSES]
        d = sum(pi * math.log2(pi / qi) for pi, qi in zip(p, marg) if pi > 0 and qi > 0)
        mi += (n / N) * d
        per[g] = {"n": n, "p": p, "kl": d}
    H = -sum(m * math.log2(m) for m in marg if m > 0)
    return mi, H, per


def by_len(strings):
    d = defaultdict(list)
    for s in strings:
        if len(s) >= 3:
            d[min(len(s), 6)].append(s)
    return d


def report(label, words, norm):
    if norm:
        words = ["".join(FINALS.get(c, c) for c in w) for w in words]
        pre = HEB_PREFIXES
        suf = ["".join(FINALS.get(c, c) for c in s) for s in HEB_SUFFIXES]
    else:
        pre, suf = HEB_PREFIXES, HEB_SUFFIXES
    roots = [strip_heb(w, pre, suf) for w in words]
    cuts = [(len(w) - len(r), 0) for w, r in zip(words, roots)]
    rnd = random.Random(20260803)
    pool = [c[0] for c in cuts]
    rnd.shuffle(pool)
    placebo = [w[fc:] if len(w) - fc >= MIN_ROOT else w for w, fc in zip(words, pool)]

    F, R, P = by_len(words), by_len(roots), by_len(placebo)
    print(f"\n## {label}")
    print(f"{'Länge':<7}{'n_voll':>9}{'MI_voll':>9}{'n_wurz':>9}{'MI_wurz':>9}"
          f"{'n_plac':>9}{'MI_plac':>9}")
    print("-" * 61)
    out = {}
    for L in (3, 4, 5, 6):
        mf = mi_of(F[L])[0]; mr = mi_of(R[L])[0]; mp = mi_of(P[L])[0]
        out[L] = {"full": mf, "root": mr, "placebo": mp,
                  "n_full": len(F[L]), "n_root": len(R[L]), "n_placebo": len(P[L])}
        print(f"{L:<7}{len(F[L]):>9}{mf:>9.4f}{len(R[L]):>9}{mr:>9.4f}"
              f"{len(P[L]):>9}{mp:>9.4f}")
    return out


def main():
    words, books, nfiles = wlc_words()
    print(f"# OP2 Schritt 3 — hebräische Kalibrierung (WLC)")
    print(f"Bücher geparst: {books} von {nfiles} Dateien · "
          f"Konsonantenskelette >= 2 Zeichen: {len(words)}")
    print(f"mittlere Wortlänge: {sum(len(w) for w in words)/len(words):.2f} Konsonanten")

    a = report("Variante (a) — Finalformen als eigene Grapheme (EVA-analog)", words, False)
    b = report("Variante (b) — Finalformen normalisiert", words, True)

    json.dump({"n_words": len(words), "variant_a": a, "variant_b": b},
              open("op2_step3.json", "w"), ensure_ascii=False, indent=1)
    print("\n-> op2_step3.json")


if __name__ == "__main__":
    main()

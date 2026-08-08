#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
op2_mishnah.py - OP2 calibration against Mishnaic Hebrew (Sefaria).

Why this matters: the WLC is Biblical Hebrew, but the project's core
hypothesis names MISHNAIC Hebrew as the plaintext language. If positional
binding is markedly higher there, the Voynich gap shrinks.

Method note - this is deliberately NOT the WLC procedure. The Mishnah export
carries no morphological annotation, so roots cannot be taken from the
edition. Instead the SAME conditioned strip used on the Voynich side is
applied here: a proclitic is removed only when the remainder is itself an
attested standalone type in the same corpus. That makes Voynich and Mishnah
methodologically symmetric - identical algorithm, identical condition - which
is a cleaner comparison than the WLC one, where one side used lexical
annotation and the other an algorithm. The WLC is re-measured with the same
conditioned method as a cross-check.

Text cleaning follows the OP1 session's established pipeline:
  (a) strip HTML tags - Vilna page markers carry Hebrew numerals in attribute
      values and would otherwise surface as pseudo-tokens
  (b) drop Latin-script lines (headers, URLs, "Chapter N")
  (c) remove parenthetical scripture references
  (d) skip tokens containing geresh/gershayim (abbreviations)
  (e) strip niqqud, keep alef-tav
"""
import json, math, re, glob, sys, os, random
from collections import Counter, defaultdict

CLASSES = ["INI", "MED", "FIN"]
CONS = set("אבגדהוזחטיכלמנסעפצקרשתךםןףץ")
FINALS = {"ך": "כ", "ם": "מ", "ן": "נ", "ף": "פ", "ץ": "צ"}
NIQQUD = re.compile(r"[\u0591-\u05C7]")
TAG = re.compile(r"<[^>]*>")
PAREN = re.compile(r"\([^)]*\)")
LATIN = re.compile(r"[A-Za-z]")
GERESH = re.compile(r"[\u05F3\u05F4'\"]")

HEB_PREFIXES = ["ו", "ה", "ב", "כ", "ל", "מ", "ש"]
HEB_SUFFIXES = ["יהם", "ינו", "יכם", "ים", "ות", "כם", "הם", "נו", "תי",
                "יו", "ה", "ו", "י", "ך", "ם", "ן", "ת"]
MIN_ROOT = 2


def mishnah_words(d="mishnah"):
    words, files, dropped = [], 0, 0
    for path in sorted(glob.glob(os.path.join(d, "*.txt"))):
        files += 1
        for line in open(path, encoding="utf-8"):
            line = TAG.sub(" ", line)
            if LATIN.search(line):
                dropped += 1
                continue
            line = PAREN.sub(" ", line)
            for tok in line.split():
                if GERESH.search(tok):
                    continue
                skel = "".join(c for c in NIQQUD.sub("", tok) if c in CONS)
                if len(skel) >= 2:
                    words.append(skel)
    return words, files, dropped


def conditioned_strip_heb(w, types):
    rest, n = w, 0
    while n < 3:
        hit = None
        for p in HEB_PREFIXES:
            cand = rest[len(p):]
            if rest.startswith(p) and len(cand) >= MIN_ROOT and types.get(cand, 0) >= 1:
                hit, rest = p, cand
                n += 1
                break
        if not hit:
            break
    for s in sorted(HEB_SUFFIXES, key=len, reverse=True):
        if rest.endswith(s) and len(rest) - len(s) >= MIN_ROOT:
            cand = rest[: -len(s)]
            if types.get(cand, 0) >= 1:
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


def strippable_share(strings):
    ini = Counter(s[0] for s in strings if len(s) >= 3)
    t = sum(ini.values())
    return sum(v for g, v in ini.items() if g in set(HEB_PREFIXES)) / t * 100 if t else 0


def analyse(words, label):
    types = Counter(words)
    roots = [conditioned_strip_heb(w, types) for w in words]
    F, R = by_len(words), by_len(roots)
    print(f"\n## {label}")
    print(f"  Wörter: {len(words)} · Typen: {len(types)} · "
          f"mittlere Länge {sum(len(w) for w in words)/len(words):.2f} -> "
          f"Wurzel {sum(len(r) for r in roots)/len(roots):.2f}")
    print(f"  strippbare Initialglyphen: Vollwort {strippable_share(words):.1f}% -> "
          f"Wurzel {strippable_share(roots):.1f}%")
    print(f"  {'Länge':<7}{'n voll':>9}{'MI voll':>9}{'n Wurzel':>10}{'MI Wurzel':>11}")
    out = {}
    for L in (3, 4, 5, 6):
        a, b = mi_of(F[L]), mi_of(R[L])
        out[L] = {"full": a, "root": b, "n_full": len(F[L]), "n_root": len(R[L])}
        print(f"  {L:<7}{len(F[L]):>9}{a:>9.4f}{len(R[L]):>10}{b:>11.4f}")
    return out, R


def main():
    words, files, dropped = mishnah_words()
    print("# OP2 — Kalibrierung gegen Mischna-Hebräisch (Sefaria, 62 Traktate)")
    print(f"Dateien: {files} · verworfene Lateinschrift-Zeilen: {dropped}")
    m, MR = analyse(words, "Mischna (Sefaria, merged, vollvokalisiert -> Skelett)")

    # WLC with the SAME conditioned method, as cross-check
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import op2_hebrew2 as H
    entries, _ = H.wlc_entries()
    wlc = ["".join(sg) for sg, cd in entries if len("".join(sg)) >= 2]
    w, WR = analyse(wlc, "WLC (dasselbe konditionierte Verfahren, Gegenprobe)")

    # Voynich reference numbers from op2_fix.json
    try:
        fix = json.load(open("op2_fix.json"))["strata"]
    except Exception:
        fix = None

    if fix:
        print("\n## Direktvergleich (identisches konditioniertes Verfahren beidseitig)")
        print(f"{'Länge':<7}{'Voyn. voll':>12}{'Voyn. Wz.':>11}{'Misch. voll':>13}"
              f"{'Misch. Wz.':>12}{'WLC voll':>10}{'WLC Wz.':>9}")
        print("-" * 74)
        W = sum(fix[str(L)]["n"] for L in (3, 4, 5, 6))
        acc = [0.0] * 6
        for L in (3, 4, 5, 6):
            f = fix[str(L)]
            row = [f["voy_full"], f["voy_root"], m[L]["full"], m[L]["root"],
                   w[L]["full"], w[L]["root"]]
            print(f"{L:<7}{row[0]:>12.4f}{row[1]:>11.4f}{row[2]:>13.4f}"
                  f"{row[3]:>12.4f}{row[4]:>10.4f}{row[5]:>9.4f}")
            for i, v in enumerate(row):
                acc[i] += f["n"] / W * v
        print("-" * 74)
        print(f"{'gepoolt':<7}{acc[0]:>12.4f}{acc[1]:>11.4f}{acc[2]:>13.4f}"
              f"{acc[3]:>12.4f}{acc[4]:>10.4f}{acc[5]:>9.4f}")
        print(f"\nFaktor Voynich / Mischna:  Vollwort {acc[0]/acc[2]:.2f}× · "
              f"Wurzel {acc[1]/acc[3]:.2f}×")
        print(f"Faktor Voynich / WLC:      Vollwort {acc[0]/acc[4]:.2f}× · "
              f"Wurzel {acc[1]/acc[5]:.2f}×")
        json.dump({"mishnah": m, "wlc_conditioned": w, "pooled": acc},
                  open("op2_mishnah.json", "w"), ensure_ascii=False, indent=1)
        print("\n-> op2_mishnah.json")


if __name__ == "__main__":
    main()

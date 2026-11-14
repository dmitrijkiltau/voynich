#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
rule_controls.py - control run for the automatic rule evidence of the app.

The app derives evidence for rules from the transcription alone (AUTO_DERIVED_RULES in
lexicon.meta.js: counts of folios that show a pattern). A tally of what a text contains is a
description, not evidence, until a control text produces it just as often. This script counts the
text-derived triggers on the manuscript and on order-2 glyph Markov text with the same structure,
and says per rule whether the manuscript separates.

Triggers ported here (same wording as lexicon.meta.js): R1, R2, R6, R7, R9, R10, R11, R15, R17,
R19, R24, R34, R52a, R58. Not ported: R8 (needs the Hebrew glosses), R41 (prefix-chain checker
of the app, a model rule), R43 (derived from the folio count), R14/R38/R60 (read from the image
annotations, not from the text: no text control applies).

Base reading: majority consensus of voynich_konsens.tsv (locus = line; '-' line end, '=' paragraph
end); Currier class from voynich_folio_meta.json (AB counts as A, like the app).

Control: for every locus the same number of tokens and the same end markers as in the manuscript;
words come from an order-2 glyph Markov model trained per Currier class (A, B, unclassified), so
language-class rules (R1, R6, R10, R34) are tested against text that already knows the classes'
glyph statistics. N seeds (default 20).

Statistic per rule: share of eligible folios that show the trigger (R52a: share of star labels
ending in y; R1: two shares, B folios with qo-initial tokens and A folios without). The manuscript
separates when it differs from the control mean by at least --min-pp percentage points (default 5,
the rule of the backwards test's null rate) AND lies outside the range of all control runs. Every rule
claims that its pattern occurs more often than chance: a manuscript below the control ("against")
contradicts it, one inside the control range is "description, no evidence".
Rules whose trigger is a structural marker both texts share (R11) cannot separate by construction.

Usage:
  VOYNICH_DATA=../../workfiles python3 rule_controls.py [--seeds 20] [--seed 42] [--json]
"""
import argparse, json, os, re, sys
from collections import Counter, defaultdict

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stolfi  # noqa: E402
import hapax_name_test as hx  # noqa: E402

RULES = ["R1a", "R1b", "R2", "R6", "R7", "R9", "R10", "R11", "R15", "R17", "R19", "R24", "R34", "R52a", "R58"]
LABELS = {"R1a": "R1 (B folios with qo-)", "R1b": "R1 (A folios without qo-)"}


def folio_classes():
    path = os.path.join(os.path.dirname(stolfi.konsens_path()), "voynich_folio_meta.json")
    with open(path, encoding="utf-8") as fh:
        meta = json.load(fh)["folios"]
    out = {}
    for m in meta:
        c = m.get("languageClass")
        out[m["folio"]] = "A" if c in ("A", "AB") else "B" if c == "B" else None
    return out


def load_loci():
    """[(folio, locus, [(word, end, citable)])] in file order; end is None, '-' or '='; citable = strict majority."""
    konsens, _ = stolfi.load_konsens()
    out = []
    for key, toks in konsens.items():
        folio, locus = key.split(".", 1)
        words = [(t["word"], t["end"], t["citable"]) for t in toks if t["word"] and "{" not in t["word"]]
        if words:
            out.append((folio, locus, words))
    return out


def intensification(words):
    """R19: immediate runs of >= 2 or ABAB (detectIntensification in lexicon.meta.js)."""
    if any(a == b for a, b in zip(words, words[1:])):
        return True
    return any(words[i] == words[i + 2] and words[i + 1] == words[i + 3] and words[i] != words[i + 1] for i in range(len(words) - 3))


def repetition(words):
    """R15: type A (adjacent) or type B (same word 2-6 apart, gap words all different from it)."""
    for i, w in enumerate(words):
        if i + 1 < len(words) and words[i + 1] == w:
            return True
        for gap in range(2, 7):
            if i + gap >= len(words):
                break
            if words[i + gap] == w and all(x != w for x in words[i + 1:i + gap]):
                return True
    return False


def folio_flags(loci, classes):
    """Per folio: dict of rule -> bool (or star-label tallies for R52a)."""
    by_folio = defaultdict(list)
    for folio, locus, words in loci:
        by_folio[folio].append((locus, words))
    out = {}
    for folio, rows in by_folio.items():
        lang = classes.get(folio)
        f = {k: False for k in RULES}
        tally = defaultdict(lambda: [0, 0, 0])  # R9: word -> [opener, colophon, total]
        qo = 0
        stars = [0, 0]
        for locus, toks in rows:
            ws = [w for w, *_ in toks]
            ended_par = toks[-1][1] == "="
            if ws[0] == "daiin":
                f["R7"] = True
            if ws.count("daiin") >= 3:
                f["R58"] = True
            if ended_par:
                f["R11"] = True
            if intensification(ws):
                f["R19"] = True
            if repetition(ws):
                f["R15"] = True
            if any(w.startswith("o") for w in ws) or any("o" in w[1:] for w in ws):
                f["R2"] = True
            qo += sum(1 for w in ws if w.startswith("qo"))
            if re.match(r"^S\d", locus):
                stars[0] += 1
                stars[1] += ws[-1].endswith("y")
            for w in ws:
                if len(w) >= 2:
                    tally[w][2] += 1
            if len(ws[0]) >= 2:
                tally[ws[0]][0] += 1
            if ended_par and len(ws) > 1 and len(ws[-1]) >= 2:
                tally[ws[-1]][1] += 1
            for w, end, _ in toks:
                if w == "shol" or (w == "sheol" and end):
                    f["R17"] = True
            if lang == "B":
                if any(w in ("sheol", "shol", "or") and end and ok for w, end, ok in toks):
                    f["R6"] = True
                if len(ws) >= 3 and sum(1 for w in ws if w.endswith("ody")) / len(ws) >= 0.5:
                    f["R10"] = True
            if lang == "A" and ws[-1] == "sheol":
                f["R34"] = True
            for i in range(len(ws) - 2):
                if ws[i] == "shol" and ws[i + 1] == "dy" and "shol" in ws[i + 2:i + 6]:
                    f["R24"] = True
                    break
        f["R9"] = any(s[0] + s[1] >= 3 for s in tally.values())
        f["R1a"] = lang == "B" and qo > 0
        f["R1b"] = lang == "A" and qo == 0
        f["stars"] = stars
        out[folio] = (lang, f)
    return out


def shares(flags):
    """rule -> share of eligible folios (R52a: share of star labels ending in y)."""
    elig = {
        "R6": lambda l: l == "B", "R10": lambda l: l == "B", "R34": lambda l: l == "A",
        "R1a": lambda l: l == "B", "R1b": lambda l: l == "A",
    }
    out = {}
    for r in RULES:
        if r == "R52a":
            n = sum(f["stars"][0] for _, f in flags.values())
            out[r] = sum(f["stars"][1] for _, f in flags.values()) / n if n else float("nan")
            continue
        pool = [f[r] for lang, f in flags.values() if elig.get(r, lambda l: True)(lang)]
        out[r] = sum(pool) / len(pool) if pool else float("nan")
    return out


def control_loci(loci, classes, seed):
    rng = hx.create_rng(seed)
    pools = defaultdict(list)
    for folio, _, words in loci:
        pools[classes.get(folio)].extend(w for w, *_ in words)
    streams = {c: iter(hx.markov_text(ws, sum(1 for f, _, wl in loci if classes.get(f) == c for _ in wl), rng))
               for c, ws in pools.items()}
    return [(folio, locus, [(next(streams[classes.get(folio)]), end, ok) for _, end, ok in words]) for folio, locus, words in loci]


def analyze(seeds, seed, min_pp):
    classes = folio_classes()
    loci = load_loci()
    ms = shares(folio_flags(loci, classes))
    runs = [shares(folio_flags(control_loci(loci, classes, seed + 100 * k), classes)) for k in range(seeds)]
    rows = {}
    for r in RULES:
        vals = [x[r] for x in runs]
        mean = sum(vals) / len(vals)
        lo, hi = min(vals), max(vals)
        gap = ms[r] - mean
        outside = abs(gap) >= min_pp / 100 and not (lo <= ms[r] <= hi)
        verdict = ("evidence" if gap > 0 else "against") if outside else "description"
        rows[r] = {"manuscript": ms[r], "control": mean, "lo": lo, "hi": hi, "gap": gap, "verdict": verdict}
    return {"params": {"seeds": seeds, "seed": seed, "minPp": min_pp}, "folios": len(classes), "rules": rows}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--seeds", type=int, default=20)
    ap.add_argument("--seed", type=int, default=42)
    ap.add_argument("--min-pp", type=float, default=5.0)
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args()
    result = analyze(args.seeds, args.seed, args.min_pp)
    if args.json:
        print(json.dumps(result, indent=1))
        return
    print(f"Share of eligible folios with the trigger; control = order-2 glyph Markov per Currier class, {args.seeds} seeds")
    print(f"{'rule':26}{'manuscript':>11}{'control':>9}{'range':>16}{'gap pp':>8}  verdict")
    for r, v in result["rules"].items():
        verdict = {"evidence": "separates (more than control)", "against": "against (less than control)", "description": "description, no evidence"}[v["verdict"]]
        print(f"{LABELS.get(r, r):26}{v['manuscript']:>11.3f}{v['control']:>9.3f}{v['lo']:>8.3f}-{v['hi']:.3f}{v['gap'] * 100:>8.1f}  {verdict}")


if __name__ == "__main__":
    main()

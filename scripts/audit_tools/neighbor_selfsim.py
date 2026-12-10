#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
neighbor_selfsim.py - Nachbar-Selbstaehnlichkeit (OP-B) im Voynich-Korpus.

Extrahiert adjazente Token-Paare mit Levenshtein-Distanz <= 1 (getrennt nach
exakter Wiederholung und echtem 1-Edit) und liefert Loci + betroffene Tokens.
Dient als Input fuer den OP-B-Falsifikationstest: Werden diese Paare vom Lexikon
als (a) distinkte hebraeische Kollokationen oder (b) dasselbe Morphem mit
Schreib-Wobble gelesen? Ueberwiegt (b), ist es ein Selbstzitat-Artefakt.

Nutzt stolfi.py (Projekt-Tokenizer, line-initial-sicher); Daten: voynich_layers_*.tsv
(siehe stolfi.py, VOYNICH_DATA).
"""
import os, sys, argparse, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stolfi

def lev_le1(a, b):
    if a == b: return 0
    la, lb = len(a), len(b)
    if abs(la - lb) > 1: return 2
    if la == lb:
        return 1 if sum(x != y for x, y in zip(a, b)) == 1 else 2
    if la > lb: a, b = b, a
    i = j = d = 0
    while i < len(a) and j < len(b):
        if a[i] == b[j]: i += 1; j += 1
        else:
            d += 1; j += 1
            if d > 1: return 2
    return 1

def gather_lines(transcriptor="H", certain_only=True):
    """Token lines of one transcriber layer; transcriptor 'consensus' = text lines of the
    corpus base (corpus.py, certain tokens)."""
    if transcriptor == "consensus":
        import corpus
        return [(key, [(w, key) for w in ws]) for key, ws in corpus.certain_lines()]
    lines = []
    for path in stolfi.corpus_files():
        cur_key = None; cur = []
        for fol, locus, tr, text in stolfi.base_lines(path, transcriptor):
            toks = [t for t in stolfi.tokenize(text)
                    if (stolfi.is_certain(t) if certain_only else True)]
            if not toks: continue
            key = (fol, locus)
            if key != cur_key:
                if cur: lines.append((cur_key, cur))
                cur = []; cur_key = key
            cur.extend((t, (fol, locus)) for t in toks)
        if cur: lines.append((cur_key, cur))
    return lines

def main():
    ap = argparse.ArgumentParser(description="Nachbar-Selbstaehnlichkeit (OP-B).")
    ap.add_argument("--transcriptor", default="H", help="transcriber layer, or 'consensus' for the corpus base")
    ap.add_argument("--content-only", action="store_true",
                    help="Top-N-Frequenztoken (Formelproxy) aus Paaren ausschliessen")
    ap.add_argument("--top-n", type=int, default=20)
    ap.add_argument("--list", action="store_true", help="jedes Paar mit Locus ausgeben")
    args = ap.parse_args()

    lines = gather_lines(args.transcriptor)
    flat = [t for _, toks in lines for t, _ in toks]
    freq = collections.Counter(flat)
    formula = {w for w, _ in freq.most_common(args.top_n)}

    tot = eq = d1 = 0
    rows = []
    for _, toks in lines:
        for (a, la), (b, lb) in zip(toks, toks[1:]):
            tot += 1
            if args.content_only and (a in formula or b in formula):
                continue
            d = lev_le1(a, b)
            if d == 0: eq += 1; rows.append((a, b, lb, "REPEAT"))
            elif d == 1: d1 += 1; rows.append((a, b, lb, "1EDIT"))

    print(f"# Transkriptor {args.transcriptor} | Content-only={args.content_only} (Top-{args.top_n})")
    print(f"Nachbarpaare gesamt: {tot}")
    print(f"exakte Wiederholung: {eq}   echte 1-Edit: {d1}")
    print(f"# 1-Edit-Paare (Kandidaten fuer Lexikon-Kreuzpruefung): {d1}")
    if args.list:
        for a, b, (fol, loc), kind in rows:
            if kind == "1EDIT":
                print(f"{fol}\t{loc}\t{a}\t{b}")

if __name__ == "__main__":
    main()

#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
corpus_grep.py - reproducible standalone attestation of a token in the full corpus.
Basis for first-attestation, phantom, and R40 audits. No substring matches.

Usage:
  python3 corpus_grep.py sheo                  # all occurrences, all layers
  python3 corpus_grep.py sheo --transcriptor H # H-layer only
  python3 corpus_grep.py sheo --summary        # per-folio count (like a shell loop)
  python3 corpus_grep.py sheo chodain okeol     # multiple tokens at once
"""
import argparse
from collections import Counter
import stolfi

def main():
    ap = argparse.ArgumentParser(
        description="Look up standalone attestations of one or more tokens across the whole corpus.",
        epilog="Examples:\n"
               "  %(prog)s sheo\n"
               "  %(prog)s sheo --transcriptor H\n"
               "  %(prog)s sheo --summary\n"
               "  %(prog)s sheo chodain okeol --summary",
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    ap.add_argument("tokens", nargs="+", help="one or more tokens to look up")
    ap.add_argument("--transcriptor", help="restrict to a single transcriptor code (e.g. H)")
    ap.add_argument("--summary", action="store_true",
                     help="show per-folio occurrence counts instead of every single hit")
    ap.add_argument("--consensus", action="store_true",
                     help="group hits by exact locus and show transcriptor agreement; flags single-transcriptor (minority) readings")
    a = ap.parse_args()

    files = stolfi.corpus_files()
    for token in a.tokens:
        hits = [h for h in stolfi.grep_token(token, files)
                if not a.transcriptor or h[2] == a.transcriptor]
        print(f"\n== {token} == {len(hits)} Standalone-Vorkommen"
              + (f" (Transkriptor {a.transcriptor})" if a.transcriptor else ""))
        if not hits:
            print("   KEINE Attestierung — möglicher Phantom-Eintrag!")
            continue
        first = hits[0]
        print(f"   Erstbeleg: {first[0]} ({first[1]};{first[2]}, Pos. {first[3]})")
        if a.consensus:
            by_locus = {}
            for fol, locus, tr, pos in hits:
                by_locus.setdefault((fol, locus), set()).add(tr)
            for (fol, locus), trs in by_locus.items():
                flag = "  ⚠ Minderheitslesart" if len(trs) == 1 else ""
                print(f"   {fol} <{locus}>: {len(trs)} Transkriptor(en) {sorted(trs)}{flag}")
        if a.summary:
            per_folio = Counter(h[0] for h in hits)
            for fol, n in per_folio.items():
                print(f"   {fol}: {n}")
        else:
            for fol, locus, tr, pos in hits:
                print(f"   {fol}  <{locus};{tr}>  Pos. {pos}")

if __name__ == "__main__":
    main()

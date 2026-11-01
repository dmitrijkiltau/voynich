#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
lexicon_audit.py - phantom & first-attestation audit for all lexicon entries.

Loads all lexicon entries (lexicon_source.py, /api/lexicon?raw=true; stars only with the
enriched snapshot, see --min-stars) and verifies
each entry via standalone corpus grep:
  - total occurrence count + H-layer count
  - first-attestation folio (manuscript order)
  - PHANTOM flag for 0 standalone attestations
Note: evidence/anchorFolio are derived at build time in the app - this script
provides the target values directly from the corpus.

Usage:
  python3 lexicon_audit.py                       # all entries
  python3 lexicon_audit.py --only-phantoms
  python3 lexicon_audit.py --min-stars 4         # only ★★★★/★★★★★
  python3 lexicon_audit.py --tsv > audit.tsv

Environment:
  VOYNICH_LEXICON  lexicon URL or saved JSON response (see lexicon_source.py)
"""
import argparse
import stolfi
import lexicon_source

def parse_lexicon(source):
    """[(eva, confidenceStars | None)] in lexicon order, one row per eva."""
    return [(e['eva'], e.get('confidenceStars')) for e in lexicon_source.load(source)['entries']]

def main():
    ap = argparse.ArgumentParser(
        description="Audit all lexicon entries against the corpus "
                    "(occurrence counts, first attestation, phantom detection).",
        epilog="Examples:\n"
               "  %(prog)s\n"
               "  %(prog)s --only-phantoms\n"
               "  %(prog)s --min-stars 4\n"
               "  %(prog)s --tsv > audit.tsv\n"
               "  %(prog)s --lexicon lexicon.json",
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    lexicon_source.add_argument(ap)
    ap.add_argument("--only-phantoms", action="store_true",
                     help="show only entries with zero standalone attestations")
    ap.add_argument("--min-stars", type=int, default=0,
                     help="only include entries with at least this many confidenceStars (default: 0)")
    ap.add_argument("--tsv", action="store_true",
                     help="machine-readable TSV output")
    a = ap.parse_args()

    rows = parse_lexicon(a.lexicon)
    if a.min_stars and not any(s for _, s in rows):
        raise SystemExit(f"--min-stars: die Lexikonquelle {a.lexicon} enthaelt keine confidenceStars "
                         f"(raw=true liefert sie nicht). Angereicherten Snapshot verwenden: "
                         f"python3 lexicon_source.py --save --full  und  --lexicon voynich_lexicon_full.json")
    entries = [(e, s) for e, s in rows if (s or 0) >= a.min_stars]
    files = stolfi.corpus_files()

    # index the corpus once instead of grepping N times
    index = {}
    for path in files:
        for fol, locus, tr, text in stolfi.iter_locus_lines(path):
            for tok in stolfi.tokenize(text):
                index.setdefault(tok, []).append((fol, tr))

    if a.tsv:
        print("eva\tstars\ttotal\th_layer\terstbeleg\tphantom")
    for eva, stars in sorted(entries):
        hits = index.get(eva, [])
        h_hits = [h for h in hits if h[1] == "H"]
        erst = hits[0][0] if hits else ""
        phantom = not hits
        if a.only_phantoms and not phantom:
            continue
        if a.tsv:
            print(f"{eva}\t{stars or ''}\t{len(hits)}\t{len(h_hits)}\t{erst}\t{int(phantom)}")
        else:
            star = "★" * (stars or 0) or "—"
            flag = "  ⚠ PHANTOM" if phantom else ""
            print(f"{eva:<14} {star:<6} gesamt:{len(hits):>4}  H:{len(h_hits):>4}  "
                  f"Erstbeleg:{erst or '—'}{flag}")

if __name__ == "__main__":
    main()

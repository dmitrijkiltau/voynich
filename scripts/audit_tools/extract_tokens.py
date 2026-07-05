#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
extract_tokens.py - token extraction for a folio (audit step 1).

Usage:
  python3 extract_tokens.py f5r                 # H-layer, deduplicated, with counts
  python3 extract_tokens.py f5r --all-layers    # all transcriptors
  python3 extract_tokens.py f5r --positions     # with locus + position (for R60)
  python3 extract_tokens.py f5r --tsv           # machine-readable (TSV)
"""
import sys, argparse
from collections import Counter, defaultdict
import stolfi

def main():
    ap = argparse.ArgumentParser(
        description="Extract all tokens of a single folio from the Stolfi interlinear corpus.",
        epilog="Examples:\n"
               "  %(prog)s f5r\n"
               "  %(prog)s f5r --all-layers\n"
               "  %(prog)s f5r --positions\n"
               "  %(prog)s f5r --tsv > f5r_tokens.tsv\n"
               "  %(prog)s f72r2 --transcriptor C",
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    ap.add_argument("folio", help="folio specifier, e.g. f5r, f05r, 5r, f72r2")
    ap.add_argument("--all-layers", action="store_true",
                     help="include all transcriptors instead of only --transcriptor")
    ap.add_argument("--transcriptor", default="H",
                     help="transcriptor code to use when --all-layers is not set (default: H)")
    ap.add_argument("--positions", action="store_true",
                     help="output one row per token occurrence with locus and position (for R60 analyses)")
    ap.add_argument("--unit", choices=["line", "phrase"], default="line",
                     help="Positionseinheit für --positions: 'line' = Locus-Zeile "
                          "(historisch), 'phrase' = Stolfi-Phrase mit Grenztyp "
                          "('-' Phrasenende / '=' Paragraphenende) (default: line)")
    ap.add_argument("--tsv", action="store_true",
                     help="machine-readable TSV output (deduplicated, with counts and loci)")
    a = ap.parse_args()

    tr = None if a.all_layers else a.transcriptor
    toks = stolfi.folio_tokens(a.folio, transcriptor=tr)
    if not toks:
        print(f"No tokens found (transcriptor {tr or 'all'}).", file=sys.stderr)
        sys.exit(1)

    if a.positions:
        if a.unit == "phrase":
            print("locus\ttranscriptor\tphrase\tposition\tboundary\ttoken\tcertain")
            for locus, t, pidx, ptoks, boundary in stolfi.folio_phrases(a.folio, transcriptor=tr):
                b = boundary or "."
                for pos, tok in enumerate(ptoks, 1):
                    print(f"{locus}\t{t}\t{pidx}\t{pos}\t{b}\t{tok}\t{int(stolfi.is_certain(tok))}")
            return
        hdr = "locus\ttranscriptor\tposition\ttoken\tcertain"
        print(hdr)
        for locus, t, tok, pos in toks:
            print(f"{locus}\t{t}\t{pos}\t{tok}\t{int(stolfi.is_certain(tok))}")
        return

    counts = Counter(tok for _, _, tok, _ in toks)
    loci = defaultdict(set)
    for locus, _, tok, _ in toks:
        loci[tok].add(locus)

    if a.tsv:
        print("token\tcount\tcertain\tloci")
        for tok, n in sorted(counts.items()):
            print(f"{tok}\t{n}\t{int(stolfi.is_certain(tok))}\t{','.join(sorted(loci[tok]))}")
    else:
        print(f"# {a.folio} - {sum(counts.values())} tokens, {len(counts)} types "
              f"(transcriptor: {tr or 'all'})")
        w = max(len(t) for t in counts)
        for tok, n in sorted(counts.items()):
            mark = "" if stolfi.is_certain(tok) else "  [unsicher]"
            print(f"{tok:<{w}}  ×{n}  {' '.join(sorted(loci[tok]))}{mark}")

if __name__ == "__main__":
    main()

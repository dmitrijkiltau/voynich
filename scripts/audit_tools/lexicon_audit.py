#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
lexicon_audit.py - phantom & first-attestation audit for all lexicon entries.

Parses the eva fields from lexicon.data.js (STEM_WORDS, PREF_*, ...) and verifies
each entry via standalone corpus grep:
  - total occurrence count + H-layer count
  - first-attestation folio (manuscript order)
  - PHANTOM flag for 0 standalone attestations
Note: evidence/anchorFolio are derived at build time per the lexicon.data.js
header - this script provides the target values directly from the corpus.

Usage:
  python3 lexicon_audit.py                       # all entries
  python3 lexicon_audit.py --only-phantoms
  python3 lexicon_audit.py --min-stars 4         # only ★★★★/★★★★★
  python3 lexicon_audit.py --tsv > audit.tsv

Environment:
  VOYNICH_LEXICON  path to lexicon.data.js (overrides default auto-detection)
"""
import os, re, argparse
from pathlib import Path
import stolfi

SCRIPT_DIR = Path(__file__).resolve().parent
_DEFAULT_LEXICON = (
    SCRIPT_DIR / '..' / '..' / 'voynich-svelte' / 'src' / 'lib'
    / 'components' / 'sections' / 'lexicon' / 'lexicon.data.js'
).resolve()
LEXICON = os.environ.get('VOYNICH_LEXICON', str(_DEFAULT_LEXICON))
ENTRY_RE = re.compile(r'\{\s*eva:\s*"([^"]+)"(.*?)\}', re.S)
STARS_RE = re.compile(r'confidenceStars:\s*(\d)')

def parse_lexicon(path):
    src = open(path, encoding="utf-8").read()
    entries = []
    for m in ENTRY_RE.finditer(src):
        eva, rest = m.group(1), m.group(2)
        sm = STARS_RE.search(rest)
        entries.append((eva, int(sm.group(1)) if sm else None))
    # do not audit aliases twice
    seen, out = set(), []
    for eva, stars in entries:
        if eva not in seen:
            seen.add(eva); out.append((eva, stars))
    return out

def main():
    ap = argparse.ArgumentParser(
        description="Audit all lexicon entries in lexicon.data.js against the corpus "
                    "(occurrence counts, first attestation, phantom detection).",
        epilog="Examples:\n"
               "  %(prog)s\n"
               "  %(prog)s --only-phantoms\n"
               "  %(prog)s --min-stars 4\n"
               "  %(prog)s --tsv > audit.tsv\n"
               "  %(prog)s --lexicon /path/to/lexicon.data.js",
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    ap.add_argument("--lexicon", default=LEXICON,
                     help=f"path to lexicon.data.js (default: {LEXICON})")
    ap.add_argument("--only-phantoms", action="store_true",
                     help="show only entries with zero standalone attestations")
    ap.add_argument("--min-stars", type=int, default=0,
                     help="only include entries with at least this many confidenceStars (default: 0)")
    ap.add_argument("--tsv", action="store_true",
                     help="machine-readable TSV output")
    a = ap.parse_args()

    entries = [(e, s) for e, s in parse_lexicon(a.lexicon)
               if (s or 0) >= a.min_stars]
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

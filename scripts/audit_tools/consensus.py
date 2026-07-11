#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
consensus.py - transcriptor consensus matrix for a token on a folio (R43 basis).

Compares, for each locus, whether the available transcriptors (H/C/F/D/U/N...)
read the same token at the same position. Score = matches/available layers.

Usage:
  python3 consensus.py f4v okeol
  python3 consensus.py f4v okeol qotchoiin sheo
  python3 consensus.py f4v --folio-report      # consensus for ALL H-tokens of the folio
  python3 consensus.py f4v --merged            # majority-consensus text per locus (incl. '!' merge votes)
"""
import argparse
from collections import defaultdict
import stolfi

def locus_token_map(folio):
    """{locus: {transcriptor: [token,...]}}"""
    m = defaultdict(dict)
    for fol, locus, tr, text in stolfi.iter_locus_lines(stolfi.folio_file(folio)):
        m[locus].setdefault(tr, []).extend(stolfi.tokenize(text))
    return m

def consensus_for(token, lmap, trs):
    """Returns a list of (locus, {tr: token_read_or_None}) for loci in which
    at least one transcriptor reads the token (position-based comparison)."""
    rows = []
    for locus, layers in lmap.items():
        positions = {i for tr, toks in layers.items() for i, t in enumerate(toks) if t == token}
        for pos in sorted(positions):
            row = {}
            for tr in trs:
                toks = layers.get(tr)
                row[tr] = toks[pos] if toks and pos < len(toks) else None
            rows.append((locus, pos + 1, row))
    return rows

def presence_consensus(token, lmap, trs):
    """R43 score: for each locus where any layer reads the token -
    how many of the available transcriptors there also read it (position-independent)."""
    out = []
    for locus, layers in lmap.items():
        if not any(token in toks for toks in layers.values()):
            continue
        avail = [tr for tr in trs if tr in layers]
        agree = [tr for tr in avail if token in layers[tr]]
        out.append((locus, agree, avail))
    return out

def fmt(rows, token, trs):
    agree_total = avail_total = 0
    for locus, pos, row in rows:
        avail = [tr for tr in trs if row[tr] is not None]
        agree = [tr for tr in avail if row[tr] == token]
        agree_total += len(agree); avail_total += len(avail)
        cells = "  ".join(f"{tr}:{row[tr] or '—'}" for tr in trs)
        print(f"   <{locus}> Pos.{pos}  {cells}   [{len(agree)}/{len(avail)}]")
    if avail_total:
        print(f"   → Konsens gesamt: {agree_total}/{avail_total}"
              f" ({'VOLL' if agree_total == avail_total else 'abweichend'})")

def main():
    ap = argparse.ArgumentParser(
        description="Compute the transcriptor consensus matrix for one or more tokens on a folio.",
        epilog="Examples:\n"
               "  %(prog)s f4v okeol\n"
               "  %(prog)s f4v okeol qotchoiin sheo\n"
               "  %(prog)s f4v --folio-report",
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    ap.add_argument("folio", help="folio specifier, e.g. f4v, f04v, 4v, f72r2")
    ap.add_argument("tokens", nargs="*", help="tokens to check (omit when using --folio-report)")
    ap.add_argument("--folio-report", action="store_true",
                     help="run consensus for every certain H-layer token on the folio")
    ap.add_argument("--merged", action="store_true",
                     help="print the majority-consensus token sequence per locus "
                          "(stolfi.paragraph_consensus() — resolves '!' merge-vs-split by "
                          "per-boundary majority vote instead of a single transcriptor's reading)")
    a = ap.parse_args()

    trs = stolfi.available_transcriptors(a.folio)
    print(f"# {a.folio} — verfügbare Transkriptoren: {', '.join(trs)}")

    if a.merged:
        texts = stolfi.folio_locus_texts(a.folio)
        for locus, variants in texts.items():
            tokens = stolfi.paragraph_consensus(variants)
            rendered = " ".join(f"{t}!" if u else t for t, u in tokens)
            print(f"<{locus}> {rendered}")
        return

    lmap = locus_token_map(a.folio)
    tokens = a.tokens
    if a.folio_report:
        tokens = sorted({t for layers in lmap.values()
                         for t in layers.get("H", []) if stolfi.is_certain(t)})
    for token in tokens:
        rows = consensus_for(token, lmap, trs)
        print(f"\n== {token} ==")
        if rows:
            fmt(rows, token, trs)
            for locus, agree, avail in presence_consensus(token, lmap, trs):
                print(f"   R43 (präsenzbasiert) <{locus}>: {len(agree)}/{len(avail)} "
                      f"[{', '.join(agree)}]")
        else:
            print("   nicht auf diesem Folio (in keinem Layer)")

if __name__ == "__main__":
    main()

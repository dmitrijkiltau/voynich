#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
lexicon_edge_check.py - Lexikon-Randartefakt-Check (OP-A, Massnahme M2).

Prueft fuer jeden Lexikoneintrag, welcher Anteil seiner Korpusvorkommen an
einer Zeilen-Randposition (zeileninitial: Position 1, oder zeilenfinal:
letzte Position der Locus-Zeile) liegt statt in der Zeilenmitte. Stuetzt
sich auf dieselbe Positionslogik wie `extract_tokens.py --positions`
(stolfi.folio_tokens), aber korpusweit statt pro Folio, und kreuzt sie mit
dem Lexikon (analog `lexicon_audit.py`).

Hintergrund: OP-A zeigt, dass Randallographen (Currier-Galgen initial,
Final-`m`, `y`-Prothese) eine orthographische Schicht ueber der Linguistik
bilden, kein lexikalisches Signal. Ein Lexikoneintrag, der ueberwiegend nur
aus Randpositionen belegt ist, ist verdaechtig, ein Randartefakt und kein
eigenstaendiges Morphem zu sein -> Kandidat fuer Streichung/Umwidmung
(siehe scripts/README_AUDIT.md, Abschnitt H).

Schwelle (siehe audit.txt, M2): > 60 % Randpositionsanteil bei ausreichender
Belegzahl (Rauschfilter via --min-count).

Usage:
  python3 lexicon_edge_check.py                       # alle Kandidaten > 60%
  python3 lexicon_edge_check.py --threshold 0.5
  python3 lexicon_edge_check.py --min-count 10
  python3 lexicon_edge_check.py --tsv > edge_check.tsv
  python3 lexicon_edge_check.py --lexicon /path/to/lexicon.data.js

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


def parse_lexicon(path):
    src = open(path, encoding="utf-8").read()
    seen, out = set(), []
    for m in ENTRY_RE.finditer(src):
        eva = m.group(1)
        if eva not in seen:
            seen.add(eva)
            out.append(eva)
    return out


def _units_of_line(text, unit):
    """Locus text -> list of token lists forming positional units.

    unit='line'   : one unit = the whole locus line (historic behaviour).
    unit='phrase' : one unit per Stolfi phrase ('-' Phrasenende / '='
                    Paragraphenende, via stolfi.split_phrases). Segmentation
                    is identical, only the edge definition changes.
    """
    if unit == "phrase":
        return [toks for toks, _boundary in stolfi.split_phrases(text)]
    return [stolfi.tokenize(text)]


def gather_edge_stats(transcriptor="H", certain_only=True, unit="line"):
    """eva -> {total, edge, initial, final} across the whole corpus.

    unit='line' counts edges of the locus line, unit='phrase' counts edges
    of Stolfi phrases ('-'/'=' boundaries)."""
    stats = {}
    for path in stolfi.corpus_files():
        # Fortsetzungszeilen (gleicher Locus, Text ueber mehrere Zeilen) zu
        # einer logischen Locus-Zeile zusammenfassen; '.'-Join ist neutral.
        merged = {}
        order = []
        for fol, locus, tr, text in stolfi.iter_locus_lines(path):
            if tr != transcriptor:
                continue
            key = (fol, locus)
            if key not in merged:
                merged[key] = []
                order.append(key)
            merged[key].append(text)
        for key in order:
            text = ".".join(merged[key])
            for utoks in _units_of_line(text, unit):
                toks = [t for t in utoks
                        if (stolfi.is_certain(t) if certain_only else True)]
                if not toks:
                    continue
                last = len(toks) - 1
                for pos, tok in enumerate(toks):
                    s = stats.setdefault(tok, {"total": 0, "edge": 0, "initial": 0, "final": 0})
                    s["total"] += 1
                    is_initial = pos == 0
                    is_final = pos == last
                    if is_initial:
                        s["initial"] += 1
                    if is_final:
                        s["final"] += 1
                    if is_initial or is_final:
                        s["edge"] += 1
    return stats


def main():
    ap = argparse.ArgumentParser(
        description="Lexikon-Randartefakt-Check (OP-A/M2): Anteil der Korpusvorkommen "
                    "jedes Lexikoneintrags an Zeilen-Randpositionen (initial/final).",
        epilog="Beispiele:\n"
               "  %(prog)s\n"
               "  %(prog)s --threshold 0.5\n"
               "  %(prog)s --min-count 10\n"
               "  %(prog)s --tsv > edge_check.tsv\n",
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    ap.add_argument("--lexicon", default=LEXICON,
                     help=f"Pfad zu lexicon.data.js (default: {LEXICON})")
    ap.add_argument("--transcriptor", default="H")
    ap.add_argument("--unit", choices=["line", "phrase"], default="line",
                     help="Positionseinheit: 'line' = Locus-Zeile (historisch), "
                          "'phrase' = Stolfi-Phrase ('-' Phrasenende / '=' "
                          "Paragraphenende) (default: line)")
    ap.add_argument("--threshold", type=float, default=0.6,
                     help="Randpositionsanteil ab dem ein Eintrag als Kandidat gilt (default: 0.6)")
    ap.add_argument("--min-count", type=int, default=5,
                     help="minimale Korpusbelegzahl, um Rauschen bei seltenen Einträgen "
                          "auszuschließen (default: 5)")
    ap.add_argument("--all", action="store_true",
                     help="alle Lexikoneinträge auflisten, nicht nur Kandidaten über der Schwelle")
    ap.add_argument("--tsv", action="store_true", help="maschinenlesbare TSV-Ausgabe")
    a = ap.parse_args()

    evas = parse_lexicon(a.lexicon)
    stats = gather_edge_stats(a.transcriptor, unit=a.unit)

    rows = []
    for eva in evas:
        s = stats.get(eva)
        if not s or s["total"] < a.min_count:
            continue
        ratio = s["edge"] / s["total"]
        rows.append((eva, s["total"], s["initial"], s["final"], ratio))

    rows = [r for r in rows if a.all or r[4] > a.threshold]
    rows.sort(key=lambda r: r[4], reverse=True)

    if a.tsv:
        print("eva\ttotal\tinitial\tfinal\tedge_ratio\tcandidate")
        for eva, total, initial, final, ratio in rows:
            print(f"{eva}\t{total}\t{initial}\t{final}\t{ratio:.3f}\t{int(ratio > a.threshold)}")
    else:
        print(f"# Randartefakt-Check ({a.transcriptor}-Layer, Einheit={a.unit}, "
              f"min-count={a.min_count}, Schwelle={a.threshold:.0%})")
        if not rows:
            print("Keine Kandidaten über der Schwelle.")
            return
        w = max(len(r[0]) for r in rows)
        for eva, total, initial, final, ratio in rows:
            flag = "  ⚠ Kandidat: Streichung/Umwidmung" if ratio > a.threshold else ""
            print(f"{eva:<{w}}  n={total:>4}  initial={initial:>4}  final={final:>4}  "
                  f"Rand={ratio:.0%}{flag}")


if __name__ == "__main__":
    main()

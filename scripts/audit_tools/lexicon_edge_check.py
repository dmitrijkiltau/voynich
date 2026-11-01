#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
lexicon_edge_check.py - Lexikon-Randartefakt-Check (OP-A, Massnahme M2).

Prueft fuer jeden Lexikoneintrag, welcher Anteil seiner Korpusvorkommen an
einer Zeilen-Randposition (zeileninitial: Position 1, oder zeilenfinal:
letzte Position der Zeile) liegt statt in der Zeilenmitte, und spiegelt dabei
die Live-Pruefung der App (edge-check.utils.js, EdgeCheckSection):

  A1  Label-/Marginalienregister (Locus-Praefix L, M) und Einzeltoken-Zeilen
      werden vor dem Zaehlen ausgeschlossen (trivial randstaendig).
  A2  initial% und final% werden getrennt gegen die Schwelle geprueft
      (Tag INITIAL / FINAL), kein gemischter Rand-Anteil.
  A3  Bei INITIAL-lastigen Formen wird ein randneutraler Stamm im Lexikon
      gesucht (Praefix 1-3 Zeichen, Stamm >= 2 Zeichen, mindestens
      --min-count Belege, Stamm-Randanteil <= Schwelle). Gefunden ->
      MERGE/UMWIDMEN statt Streichung. Formen mit n >= --protect-min-count,
      die kein Merge-Urteil bekommen, werden REVIEW (geschuetzt), alle
      uebrigen sind Kandidat.
  B   Konfinierung (Anteil zeileninitialer Vorkommen) als eigene Spalte.

Datenquelle (--source):
  konsens  (Default) voynich_konsens.tsv, also dieselben Mehrheits-Konsens-
           Tokens wie die App (deriveParagraphInfo). Unsichere Konsens-Tokens
           ('?') fallen aus der Zeile. Zeile = Locus-Zeile (Zeilenende '-' bzw.
           Ende des Locus). Mit der App ueber Gesamtzahl, initial und final
           pro Wort deckungsgleich.
  h-layer  nur der H-Layer (bzw. bester Layer pro Locus) aus voynich_layers_*.tsv,
           nur sichere Tokens. Nur hier gibt es --unit phrase (Stolfi-Phrasen
           '-'/'=' statt Locus-Zeilen). Weicht bewusst von der App ab.

Hintergrund: OP-A zeigt, dass Randallographen (Currier-Galgen initial,
Final-`m`, `y`-Prothese) eine orthographische Schicht ueber der Linguistik
bilden, kein lexikalisches Signal. Ein Lexikoneintrag, der ueberwiegend nur
aus Randpositionen belegt ist, ist verdaechtig, ein Randartefakt und kein
eigenstaendiges Morphem zu sein -> OP-A-Kandidat.

Schwelle (M2): > 60 % initial- ODER final-Anteil bei ausreichender Belegzahl
(Rauschfilter via --min-count).

Usage:
  python3 lexicon_edge_check.py                       # alle Kandidaten > 60%
  python3 lexicon_edge_check.py --threshold 0.5
  python3 lexicon_edge_check.py --min-count 10
  python3 lexicon_edge_check.py --source h-layer --unit phrase
  python3 lexicon_edge_check.py --tsv > edge_check.tsv
  python3 lexicon_edge_check.py --lexicon lexicon.json

Environment:
  VOYNICH_LEXICON  Lexikon-URL oder gespeicherte JSON-Antwort (siehe lexicon_source.py)
  VOYNICH_DATA     Ordner mit voynich_konsens.tsv / voynich_layers_*.tsv (siehe stolfi.py)
"""
import argparse
import stolfi
import lexicon_source

LABEL_REGISTERS = ("L", "M")
MAX_PREFIX_LEN = 3
MIN_STEM_LEN = 2


def parse_lexicon(source):
    """All lexicon eva values in lexicon order, one per entry."""
    return [e['eva'] for e in lexicon_source.load(source)['entries']]


def _is_label_register(locus):
    """A1: locus '<folio>.<register><...>' with register L or M (label/margin)."""
    part = locus.split(".", 1)[1] if "." in locus else locus
    return part[:1] in LABEL_REGISTERS


def _count_unit(stats, toks):
    """Count one positional unit. A1: a single-token unit carries no position signal."""
    if len(toks) < 2:
        return
    last = len(toks) - 1
    for pos, tok in enumerate(toks):
        s = stats.setdefault(tok, {"total": 0, "initial": 0, "final": 0})
        s["total"] += 1
        if pos == 0:
            s["initial"] += 1
        elif pos == last:
            s["final"] += 1


def _units_of_line(text, unit):
    """Locus text -> list of token lists forming positional units.

    unit='line'   : one unit = the whole locus line.
    unit='phrase' : one unit per Stolfi phrase ('-' Phrasenende / '='
                    Paragraphenende, via stolfi.split_phrases). Segmentation
                    is identical, only the edge definition changes.
    """
    if unit == "phrase":
        return [toks for toks, _boundary in stolfi.split_phrases(text)]
    return [stolfi.tokenize(text)]


def gather_edge_stats_konsens(path=None):
    """eva -> {total, initial, final} from the consensus export, as the app counts it.

    A line ends at a token with a '-' end marker or at the end of the locus row;
    uncertain ('?') consensus tokens are dropped after the line split."""
    data, _bad = stolfi.load_konsens(path)
    stats = {}
    for locus, toks in data.items():
        if _is_label_register(locus):
            continue
        line = []
        for i, t in enumerate(toks):
            line.append(t)
            if t["end"] != "-" and i != len(toks) - 1:
                continue
            _count_unit(stats, [x["word"] for x in line if not x["uncertain"]])
            line = []
    return stats


def gather_edge_stats_layer(transcriptor="H", unit="line"):
    """eva -> {total, initial, final} from the raw transcriber layer (certain tokens only)."""
    stats = {}
    for path in stolfi.corpus_files():
        # Fortsetzungszeilen (gleicher Locus, Text ueber mehrere Zeilen) zu
        # einer logischen Locus-Zeile zusammenfassen; '.'-Join ist neutral.
        merged = {}
        order = []
        for fol, locus, tr, text in stolfi.base_lines(path, transcriptor):
            key = (fol, locus)
            if key not in merged:
                merged[key] = []
                order.append(key)
            merged[key].append(text)
        for fol, locus in order:
            if _is_label_register(f"{fol}.{locus}"):
                continue
            text = ".".join(merged[(fol, locus)])
            for utoks in _units_of_line(text, unit):
                _count_unit(stats, [t for t in utoks if stolfi.is_certain(t)])
    return stats


def gather_edge_stats(source="konsens", transcriptor="H", unit="line"):
    if source == "konsens":
        return gather_edge_stats_konsens()
    return gather_edge_stats_layer(transcriptor, unit)


def find_stem(eva, stats, lexicon_evas, min_count):
    """A3: try <prefix>+<stem> splits (prefix length 1..3), return the attested lexicon stem
    with the lowest (most rand-neutral) edge ratio as (prefix, stem, stem_ratio) or None."""
    best = None
    for plen in range(1, min(MAX_PREFIX_LEN, len(eva) - MIN_STEM_LEN) + 1):
        stem = eva[plen:]
        if len(stem) < MIN_STEM_LEN or stem not in lexicon_evas:
            continue
        st = stats.get(stem)
        if not st or st["total"] < min_count:
            continue
        ratio = (st["initial"] + st["final"]) / st["total"]
        if best is None or ratio < best[2]:
            best = (eva[:plen], stem, ratio)
    return best


def classify(eva, s, stats, lexicon_evas, threshold, min_count, protect_min_count):
    """A2 (initial/final separately) + A3 (stem conditioning) + B (confinement).
    Returns a row dict, or None if neither edge exceeds the threshold."""
    initial_ratio = s["initial"] / s["total"]
    final_ratio = s["final"] / s["total"]
    tags = []
    if initial_ratio > threshold:
        tags.append("INITIAL")
    if final_ratio > threshold:
        tags.append("FINAL")
    if not tags:
        return None

    verdict, detail = "Kandidat", ""
    if "INITIAL" in tags:
        best = find_stem(eva, stats, lexicon_evas, min_count)
        if best and best[2] <= threshold:
            verdict = "MERGE/UMWIDMEN"
            detail = f"{best[0]}+{best[1]} (Stamm Rand={best[2]:.0%})"
    if verdict == "Kandidat" and s["total"] >= protect_min_count:
        verdict, detail = "REVIEW (geschuetzt)", f"n>={protect_min_count}"

    return {"eva": eva, "total": s["total"], "initial": s["initial"], "final": s["final"],
            "initial_ratio": initial_ratio, "final_ratio": final_ratio,
            "tags": tags, "verdict": verdict, "detail": detail}


def run_edge_check(evas, stats, threshold=0.6, min_count=5, protect_min_count=50):
    lexicon_evas = set(evas)
    rows = []
    for eva in evas:
        s = stats.get(eva)
        if not s or s["total"] < min_count:
            continue
        row = classify(eva, s, stats, lexicon_evas, threshold, min_count, protect_min_count)
        if row:
            rows.append(row)
    rows.sort(key=lambda r: max(r["initial_ratio"], r["final_ratio"]), reverse=True)
    return rows


def main():
    ap = argparse.ArgumentParser(
        description="Lexikon-Randartefakt-Check (OP-A/M2): initial-/final-Anteil jedes Lexikoneintrags "
                    "an Zeilen-Randpositionen, mit Stamm-Konditionierung und Verdict (spiegelt die App).",
        epilog="Beispiele:\n"
               "  %(prog)s\n"
               "  %(prog)s --threshold 0.5\n"
               "  %(prog)s --min-count 10\n"
               "  %(prog)s --source h-layer --unit phrase\n"
               "  %(prog)s --tsv > edge_check.tsv\n",
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    lexicon_source.add_argument(ap)
    ap.add_argument("--source", choices=["konsens", "h-layer"], default="konsens",
                     help="Zaehlbasis: 'konsens' = voynich_konsens.tsv wie die App (Default), "
                          "'h-layer' = Rohlayer aus voynich_layers_*.tsv")
    ap.add_argument("--transcriptor", default="H", help="nur --source h-layer (default: H)")
    ap.add_argument("--unit", choices=["line", "phrase"], default="line",
                     help="nur --source h-layer: 'line' = Locus-Zeile, 'phrase' = Stolfi-Phrase "
                          "('-' Phrasenende / '=' Paragraphenende) (default: line)")
    ap.add_argument("--threshold", type=float, default=0.6,
                     help="Anteil, ab dem initial bzw. final als Randlastig gilt (default: 0.6)")
    ap.add_argument("--min-count", type=int, default=5,
                     help="minimale Korpusbelegzahl, um Rauschen bei seltenen Einträgen "
                          "auszuschließen (default: 5)")
    ap.add_argument("--protect-min-count", type=int, default=50,
                     help="ab dieser Belegzahl bekommt eine Form ohne Merge-Urteil REVIEW "
                          "(geschuetzt) statt Kandidat (default: 50)")
    ap.add_argument("--tsv", action="store_true", help="maschinenlesbare TSV-Ausgabe")
    a = ap.parse_args()
    if a.source == "konsens" and a.unit != "line":
        ap.error("--unit phrase gibt es nur mit --source h-layer")

    evas = list(dict.fromkeys(parse_lexicon(a.lexicon)))
    stats = gather_edge_stats(a.source, a.transcriptor, a.unit)
    rows = run_edge_check(evas, stats, a.threshold, a.min_count, a.protect_min_count)

    if a.tsv:
        print("eva\ttotal\tinitial\tfinal\tinitial_ratio\tfinal_ratio\ttags\tverdict\tdetail")
        for r in rows:
            print(f"{r['eva']}\t{r['total']}\t{r['initial']}\t{r['final']}\t"
                  f"{r['initial_ratio']:.3f}\t{r['final_ratio']:.3f}\t{'+'.join(r['tags'])}\t"
                  f"{r['verdict']}\t{r['detail']}")
        return

    src = "Konsens" if a.source == "konsens" else f"{a.transcriptor}-Layer, Einheit={a.unit}"
    print(f"# Randartefakt-Check ({src}, min-count={a.min_count}, Schwelle={a.threshold:.0%})")
    if not rows:
        print("Keine Kandidaten über der Schwelle.")
        return
    w = max(len(r["eva"]) for r in rows)
    for r in rows:
        extra = f"  {r['detail']}" if r["detail"] else ""
        print(f"{r['eva']:<{w}}  n={r['total']:>4}  initial={r['initial']:>4} ({r['initial_ratio']:.0%})  "
              f"final={r['final']:>4} ({r['final_ratio']:.0%})  {'+'.join(r['tags']):<13}  {r['verdict']}{extra}")


if __name__ == "__main__":
    main()

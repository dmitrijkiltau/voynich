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
eigenstaendiges Morphem zu sein -> Kandidat fuer merge/umwidmen mit seinem
Stamm, oder (nur bei fehlendem Stammbezug und Unterschreiten der
Haeufigkeitsschwelle) Streichung (siehe scripts/README_AUDIT.md, Abschnitt H).

Schwelle (siehe audit.txt, M2): > 60 % Randpositionsanteil bei ausreichender
Belegzahl (Rauschfilter via --min-count).

Korrekturen (audit.txt, Stand v9.6.6):
  A1 - Doppelzaehlungs-Bug: Einzeltoken-Loci (Labels) sind per Konstruktion
       gleichzeitig Position 1 UND letzte Position einer Zeile (Beleg:
       `oram n=10 initial=1 final=10`). Label-/Marginalienregister (L./M.)
       und Einzeltoken-Zeilen werden deshalb komplett aus der Zaehlung
       ausgeschlossen - ein Label ist trivial "Rand" und sagt nichts ueber
       Allographen aus.
  A2 - initial% und final% werden getrennt ausgewiesen und getrennt gegen
       die Schwelle geprueft (INITIAL-lastig vs. FINAL-lastig), statt in
       einem kombinierten Rand% zwei gegenlaeufige Mechanismen zu mischen.
  A3 - Morphologie-Konditionierung statt pauschaler Streichung: Fuer eine
       randextreme Praefixform wird nach einem randneutralen Stamm im
       Lexikon gesucht (Praefixlaengen 1-3). Existiert er, lautet das
       Urteil MERGE/UMWIDMEN mit dem Stamm, keine Streichung.
       Hochfrequente Content-Lemmata (n >= --protect-min-count, z. B.
       `dam` n=89) erhalten nie ein Streichungsurteil.
  B  - Positions-Konfinierung: Anteil der Vorkommen einer Form, die
       zeileninitial stehen (z. B. `ychor` 16/16, `qotchor` 12/14). Ein
       echtes Proklitikon muesste auch zeilenmedial auftreten; hohe
       Konfinierung ist die Signatur eines Randallographen. Wird als
       Zusatzspalte ausgegeben.

Usage:
  python3 lexicon_edge_check.py                       # alle Kandidaten > 60%
  python3 lexicon_edge_check.py --threshold 0.5
  python3 lexicon_edge_check.py --min-count 10
  python3 lexicon_edge_check.py --tsv > edge_check.tsv
  python3 lexicon_edge_check.py --lexicon /path/to/lexicon-data.js
"""
import os, re, argparse
import stolfi

LEXICON = os.path.join(stolfi.CORPUS_DIR, "lexicon-data.js")
ENTRY_RE = re.compile(r'\{\s*eva:\s*"([^"]+)"(.*?)\}', re.S)

# Label-/Marginalienregister: triviale Randlage per Definition, kein OP-A-Signal (A1).
LABEL_REGISTERS = ("L", "M")

MAX_PREFIX_LEN = 3
MIN_STEM_LEN = 2


def parse_lexicon(path):
    src = open(path, encoding="utf-8").read()
    seen, out = set(), []
    for m in ENTRY_RE.finditer(src):
        eva = m.group(1)
        if eva not in seen:
            seen.add(eva)
            out.append(eva)
    return out


def gather_edge_stats(transcriptor="H", certain_only=True):
    """eva -> {total, initial, final} across the whole corpus.

    A1-Fix: Label-/Marginalienregister (L./M.-Loci) und Einzeltoken-Zeilen
    werden ausgeschlossen, bevor Positionen gezaehlt werden. Ohne diesen
    Ausschluss ist bei einer Einzeltoken-Zeile Position 0 zugleich die
    letzte Position, wodurch ein einzelnes Vorkommen sowohl initial als
    auch final gezaehlt wuerde (Beleg: `oram n=10 initial=1 final=10`,
    1+10 = 11 > 10 - eine unmoegliche Summe).
    """
    stats = {}
    for path in stolfi.corpus_files():
        cur_key = None
        cur = []
        for fol, locus, tr, text in stolfi.iter_locus_lines(path):
            if tr != transcriptor:
                continue
            if locus.startswith(LABEL_REGISTERS):
                continue
            toks = [t for t in stolfi.tokenize(text)
                    if (stolfi.is_certain(t) if certain_only else True)]
            if not toks:
                continue
            key = (fol, locus)
            if key != cur_key:
                cur_key = key
                cur = toks
            if len(cur) < 2:
                continue  # Einzeltoken-Zeile: kein Positionssignal (A1)
            last = len(cur) - 1
            for pos, tok in enumerate(cur):
                s = stats.setdefault(tok, {"total": 0, "initial": 0, "final": 0})
                s["total"] += 1
                if pos == 0:
                    s["initial"] += 1
                elif pos == last:
                    s["final"] += 1
    return stats


def find_stem(eva, stats, lexicon_evas, min_count):
    """A3: try <prefix>+<stem> splits (prefix length 1..MAX_PREFIX_LEN),
    return the attested lexicon stem with the lowest (most rand-neutral)
    edge ratio, or None if no such split exists.
    """
    best = None
    for plen in range(1, min(MAX_PREFIX_LEN, len(eva) - MIN_STEM_LEN) + 1):
        stem = eva[plen:]
        if len(stem) < MIN_STEM_LEN or stem not in lexicon_evas:
            continue
        stem_s = stats.get(stem)
        if not stem_s or stem_s["total"] < min_count:
            continue
        stem_ratio = (stem_s["initial"] + stem_s["final"]) / stem_s["total"]
        if best is None or stem_ratio < best[2]:
            best = (eva[:plen], stem, stem_ratio)
    return best


def classify(eva, s, threshold, protect_min_count, min_count, stats, lexicon_evas):
    """A2 (initial/final getrennt) + A3 (Morphologie-Konditionierung) + B
    (Konfinierung). Returns None if the form is not a candidate at all."""
    total = s["total"]
    initial_ratio = s["initial"] / total
    final_ratio = s["final"] / total

    tags = []
    if initial_ratio > threshold:
        tags.append("INITIAL")
    if final_ratio > threshold:
        tags.append("FINAL")
    if not tags:
        return None

    verdict, detail = "Streichung/Umwidmung pruefen", ""

    if "INITIAL" in tags:
        best = find_stem(eva, stats, lexicon_evas, min_count)
        if best and best[2] <= threshold:
            prefix, stem, stem_ratio = best
            verdict = "MERGE/UMWIDMEN"
            detail = (f"Praefix '{prefix}-' auf randneutralem Stamm '{stem}' "
                      f"(Stamm-Rand={stem_ratio:.0%}) -> Randallograph-Verdacht, keine Streichung")

    if verdict == "Streichung/Umwidmung pruefen" and total >= protect_min_count:
        verdict = "REVIEW (geschuetzt)"
        detail = f"hochfrequentes Content-Lemma (n={total}) -> kein Streichungsurteil"

    return tags, initial_ratio, final_ratio, verdict, detail


def main():
    ap = argparse.ArgumentParser(
        description="Lexikon-Randartefakt-Check (OP-A/M2): initial%/final% getrennt, "
                    "Positions-Konfinierung und Morphologie-Konditionierung (siehe audit.txt A1-A3, B).",
        epilog="Beispiele:\n"
               "  %(prog)s\n"
               "  %(prog)s --threshold 0.5\n"
               "  %(prog)s --min-count 10\n"
               "  %(prog)s --tsv > edge_check.tsv\n",
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    ap.add_argument("--lexicon", default=LEXICON,
                     help=f"Pfad zu lexicon-data.js (default: {LEXICON})")
    ap.add_argument("--transcriptor", default="H")
    ap.add_argument("--threshold", type=float, default=0.6,
                     help="initial%%/final%% ab dem eine Form als Kandidat gilt (default: 0.6)")
    ap.add_argument("--min-count", type=int, default=5,
                     help="minimale Korpusbelegzahl, um Rauschen bei seltenen Einträgen "
                          "auszuschließen (default: 5)")
    ap.add_argument("--protect-min-count", type=int, default=50,
                     help="ab dieser Belegzahl gilt eine Form als hochfrequentes "
                          "Content-Lemma und erhält nie ein Streichungsurteil (default: 50)")
    ap.add_argument("--all", action="store_true",
                     help="alle Lexikoneinträge auflisten, nicht nur Kandidaten über der Schwelle")
    ap.add_argument("--tsv", action="store_true", help="maschinenlesbare TSV-Ausgabe")
    a = ap.parse_args()

    evas = parse_lexicon(a.lexicon)
    lexicon_evas = set(evas)
    stats = gather_edge_stats(a.transcriptor)

    rows = []
    for eva in evas:
        s = stats.get(eva)
        if not s or s["total"] < a.min_count:
            continue
        result = classify(eva, s, a.threshold, a.protect_min_count, a.min_count, stats, lexicon_evas)
        if result is None:
            if not a.all:
                continue
            initial_ratio, final_ratio = s["initial"] / s["total"], s["final"] / s["total"]
            tags, verdict, detail = [], "-", ""
        else:
            tags, initial_ratio, final_ratio, verdict, detail = result
        rows.append((eva, s["total"], s["initial"], s["final"], initial_ratio, final_ratio, tags, verdict, detail))

    rows.sort(key=lambda r: max(r[4], r[5]), reverse=True)

    if a.tsv:
        print("eva\ttotal\tinitial\tfinal\tinitial_ratio\tfinal_ratio\tconfinement\tclass\tverdict\tdetail")
        for eva, total, initial, final, ir, fr, tags, verdict, detail in rows:
            print(f"{eva}\t{total}\t{initial}\t{final}\t{ir:.3f}\t{fr:.3f}\t{ir:.3f}\t"
                  f"{'|'.join(tags)}\t{verdict}\t{detail}")
    else:
        print(f"# Randartefakt-Check ({a.transcriptor}-Layer, min-count={a.min_count}, "
              f"Schwelle={a.threshold:.0%}, Label-/Einzeltoken-Zeilen ausgeschlossen)")
        if not rows:
            print("Keine Kandidaten über der Schwelle.")
            return
        w = max(len(r[0]) for r in rows)
        for eva, total, initial, final, ir, fr, tags, verdict, detail in rows:
            cls = f"  [{'/'.join(tags)}]" if tags else ""
            note = f"  -> {verdict}" + (f" ({detail})" if detail else "") if tags else ""
            print(f"{eva:<{w}}  n={total:>4}  initial={initial:>4} ({ir:.0%})  "
                  f"final={final:>4} ({fr:.0%})  confine={ir:.0%}{cls}{note}")


if __name__ == "__main__":
    main()

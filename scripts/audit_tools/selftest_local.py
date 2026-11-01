#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
selftest_local.py - Lauf der Skript-Basis gegen die ORIGINAL-Sammeldateien (offline, ohne API).

Prueft: Layers laden (Format, Duplikate), Folio-/Transkriptor-Inventar, Standalone-Grep,
Konsens-Export parsen und gegen stolfi.paragraph_consensus() abgleichen.

Usage:
  VOYNICH_DATA=<Ordner mit voynich_layers_*.tsv + voynich_konsens.tsv> python3 selftest_local.py
Exit-Code 1 bei harten Fehlern (kein Korpus, Format-Warnungen, unparsbare Konsens-Tokens).
Die Konsens-Abweichungen sind Messwerte, kein Fehler: sie werden ausgewiesen, nicht bewertet.
"""
import io, sys, contextlib, collections
import stolfi

def main():
    hard = 0
    err = io.StringIO()
    with contextlib.redirect_stderr(err):
        files = stolfi.corpus_files()
    warn = [l for l in err.getvalue().splitlines() if l.strip()]
    print(f"Datenquelle: {stolfi.CORPUS_DIR}")
    print(f"Layers-Dateien: {len(stolfi._layer_files())} | Folio-IDs: {len(files)}")
    print(f"stderr-Meldungen beim Laden: {len(warn)}" + ("" if not warn else "  <-- HART"))
    for w in warn[:5]: print("   ", w)
    hard += bool(warn)

    trc = collections.Counter(); loci = 0
    for p in files:
        for _, _, tr, _ in stolfi.iter_locus_lines(p):
            trc[tr] += 1; loci += 1
    print(f"Zeilen gesamt: {loci} | Transkriptoren: {dict(trc.most_common())}")
    print(f"Folios ohne H-Zeilen: " + ", ".join(stolfi.folio_id_of(p) for p in files
          if not any(t == 'H' for _, _, t, _ in stolfi.iter_locus_lines(p))) or "-")
    hits = stolfi.grep_token("qokeedy", files)
    print(f"Grep 'qokeedy': {len(hits)} Treffer, Erstbeleg {hits[0][0] if hits else '-'}")

    try:
        kons, bad = stolfi.load_konsens()
    except FileNotFoundError as e:
        print("Konsens-Export:", e); sys.exit(1)
    print(f"Konsens: {len(kons)} Loci | unparsbare Tokens: {len(bad)}" + ("" if not bad else "  <-- HART"))
    for b in bad[:5]: print("   ", b)
    hard += bool(bad)

    same = star = content = missing = 0
    ex = []
    for p in files:
        fol = stolfi.folio_id_of(p)
        for loc, v in stolfi.folio_locus_texts(fol).items():
            k = f"{fol}.{loc}"
            if k not in kons:
                missing += 1; continue
            mine = [(w, u) for w, u in stolfi.paragraph_consensus(v)]
            ref = [(t["word"], t["uncertain"]) for t in kons[k]]
            if mine == ref: same += 1
            elif [(w.replace("*", ""), u) for w, u in mine] == ref: star += 1
            else:
                content += 1
                if len(ex) < 8: ex.append(k)
    n = same + star + content
    print(f"Konsens-Abgleich ({n} Loci): identisch {same} | nur '*'-Schreibung {star} | inhaltlich {content}"
          f" | Layers-Locus ohne Konsenszeile {missing}")
    if ex: print("   Beispiele inhaltlich:", ", ".join(ex))
    print("HART-FEHLER" if hard else "OK (keine harten Fehler)")
    sys.exit(1 if hard else 0)

if __name__ == "__main__":
    main()

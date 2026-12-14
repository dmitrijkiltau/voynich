# Alphabet-Labor

Probiert Alternativlesungen der EVA-Zeichen am ganzen Korpus aus. Explorativ: nicht vorregistriert, keine Ergebnisse für App oder Testregister.

```bash
python3 scripts/alphabet_lab/lab.py                              # alle vorbereiteten Lesungen im Vergleich
python3 scripts/alphabet_lab/lab.py ch=cz t=qp                   # eine Lesung im Detail
python3 scripts/alphabet_lab/lab.py ch=cz t=qp --word chotchy    # zusätzlich ein Wort umschreiben
```

- Vorbereitete Lesungen: `voynich-svelte/src/lib/components/sections/validierung/alphabet-readings.json` (auch die App liest sie).
- Regeln `alt=neu` wirken in einem Durchgang, längste zuerst, ohne Verkettung.
- Bankgalgen (`cth ckh cph cfh`) bleiben ganz; eigene Regel möglich (`cth=...`).
- Basis: Ansicht `textCertain` aus `audit_tools/corpus.py`, Metriken aus `naibbe_cipher_test/metrics.py`.
- Die EVA-Spalte ist die eigene Baseline, nicht die Zahl aus der App (andere Korpusbasis).

## Was eine Lesung ändern kann

| Kennzahl | ändert sich |
|---|---|
| Zipf α, Hapax-Anteil, Wortzahl der Typen | nur, wenn die Lesung Wörter zusammenfallen lässt (`lost`) |
| H1, H2, Wortlänge | ja |
| Positionsbindung | ja, außer beim reinen Umbenennen einer Glyphe |

Nicht geprüft: ob die neuen Wörter in einer Sprache etwas bedeuten.

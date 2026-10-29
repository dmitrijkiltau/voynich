# Verbose hebräische Chiffre (Naibbe-Übertragung) – eingefrorenes Testdesign

**Design-Hash (SHA-256 von `frozen/design.json`):** `a2a07257e2cc97becda9fcb93092067118900f320d62f77aac2359f5e74bfe6c`

**Status:** eingefroren, **noch nicht gegen Voynich gemessen**. `run_test.py` bricht ab, wenn sich `design.json`, `naibbe_core.py`, `metrics.py` oder ein Klartext nach dem Einfrieren ändert.

## 1. Frage

Erzeugt hebräischer Klartext, durch dieselbe verbos-homophone Chiffre geschickt, die Voynich-Statistik genauso gut wie lateinischer Klartext? Oder besser, oder schlechter?

Der Test ist unabhängig vom Projektlexikon und von allen bisherigen Lesungen.

## 2. Chiffre

- **Implementierung:** Greshkos Naibbe-Chiffre, Version 1 (`naibbe.py`), in reinem Python nachgebaut (`naibbe_core.py`), mit Originaltabellen (`naibbe_tables.csv`).
- **Feste Parameter:**
  - 52-Karten-Deck, pro Zeile neu gemischt;
  - Respacing 17/36, d. h. der Klartext wird ohne Rücksicht auf Wortgrenzen in Uni- und Bigramme zerlegt;
  - Kollisionsprüfung gegen Unigramm-Glyphen.
- **Warum Version 1:** Die veröffentlichte Plinius-Chiffre stammt nachweislich aus Version 1.
  - Die Tabellennutzung entspricht genau dem 52-Karten-Deck: alpha 38,4 % gegenüber 38,5 % erwartet.
  - 247 der veröffentlichten Tokens wären unter Version 2 unmöglich.
- **Validierung des Nachbaus** gegen Greshkos veröffentlichte Plinius-Chiffre, 10 Seeds, ausschließlich Naibbe-Daten:

| Kennzahl | veröffentlicht | Nachbau (10 Seeds) |
|---|---|---|
| H1 | 3,868 | 3,862–3,870 |
| H2 | 2,001 | 2,003–2,014; mit Greshkos eigener Zerlegung 2,001–2,012 |
| Positionsbindung | 0,692 | 0,686–0,693 |
| Zipf α | 0,922 | 0,901–0,921, also systematisch etwa 0,01 niedriger |
| Hapax-Anteil | 0,409 | 0,403–0,419 |
| Ø Wortlänge | 5,234 | 5,220–5,248 |

Die kleine α-Abweichung bleibt bei allen Kartenvarianten bestehen: pro Zeile gemischt, durchgehend gemischt, unabhängige Ziehung. Vermutlich ist die veröffentlichte Datei eine einzelne Realisierung, eventuell aus der Excel-Fassung. Die Abweichung trifft Latein und Hebräisch gleich, weil beide durch denselben Code laufen.

## 3. Übertragung aufs Hebräische (ohne freie Parameter)

Jeder hebräische Buchstabe übernimmt alle 18 Tabellenfelder (Unigramm/Präfix/Suffix × 6 Tabellen) des lateinischen Buchstabens **mit demselben Häufigkeitsrang**.

- Die lateinischen Ränge stammen aus Greshkos Plinius-Klartext, die hebräischen aus dem Mischna-Klartext unten.
- Latein hat 23 Buchstaben, Hebräisch 22. Das seltenste lateinische Feld (`z`, 0,01 %) bleibt ungenutzt.

| Rang | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Hebräisch | ו | י | מ | א | ה | ל | ר | נ | ש | ב | ת |
| Anteil | 11,0 % | 10,3 % | 9,0 % | 7,5 % | 7,4 % | 7,0 % | 7,0 % | 5,8 % | 5,7 % | 5,2 % | 4,5 % |
| → lat. Feld | i | e | a | u | t | r | s | n | o | m | c |
| Anteil Latein | 11,7 % | 11,0 % | 10,0 % | 7,9 % | 7,6 % | 7,1 % | 7,0 % | 6,4 % | 5,4 % | 4,9 % | 4,3 % |

| Rang | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Hebräisch | ע | כ | ד | ח | פ | ק | צ | ז | ס | ט | ג |
| → lat. Feld | l | d | p | q | b | v | g | f | x | h | y |

Damit bekommt Hebräisch genau den Vorteil, den Latein durch Greshkos Tabellendesign hat: Häufige Buchstaben landen auf den Glyphenfolgen, die häufige Voynich-Wörter nachbilden. Am Voynich-Text wird nichts angepasst.

## 4. Klartexte (alle gleich lang: 52.641 Buchstaben)

| Kürzel | Text | Auswahl |
|---|---|---|
| `latin_pliny` | Plinius, *Naturalis historia* XVI (Bäume) | Greshkos Eingabetext, vollständig |
| `hebrew_mishnah` | Mischna, Konsonantentext | zusammenhängend ab Traktatbeginn Berakhot, kanonische Reihenfolge (Berakhot → Peah → Demai → Kilayim …) |
| `italian_dante` | Dante, *Divina Commedia* | zusammenhängend ab Inferno I, Kanto-Überschriften entfernt |
| `hebrew_mishneh_torah` | Maimonides, *Mischne Tora* | zusammenhängend ab Hilchot Jesodei haTora, dann Hilchot De'ot |

**Bereinigung:**
- Latein und Italienisch laufen über Greshkos `clean_line()`.
- Hebräisch:
  - Dateikopf bis zur ersten „Chapter“-Zeile verworfen;
  - Zeilen mit lateinischen Buchstaben, HTML-Tags und Klammerverweisen entfernt;
  - Abkürzungen (Geresch, Gerschajim) verworfen;
  - Niqqud und Kantillation entfernt;
  - Finalformen auf Grundformen gebracht.

Alle Texte werden in Zeilen zu je 50 Buchstaben geschnitten (= mittlere Zeilenlänge im Plinius-Text). Wortgrenzen spielen in der Chiffre ohnehin keine Rolle.

**Primärpaar:** Mischna gegen Plinius. Das ist mischnaisches Hebräisch, wie es die Projekthypothese annimmt.

**Robustheitspaar:** Mischne Tora gegen Dante. Ein zweiter lateinischer Text war nicht verfügbar: Wikisource ist aus dieser Umgebung gesperrt.

## 5. Messung

- **Läufe:** je Klartext 10 Seeds (0–9).
- **Tokens:** gemessen werden immer die ersten **34.000 Chiffre-Tokens**. Jeder Lauf liefert mindestens 34.585.
- **Sechs Kennzahlen** (`metrics.py`, Definitionen der Projekt-Toolkits):
  1. H1
  2. H2 (wortintern)
  3. Positionsbindung I(Glyphe; Position)
  4. Zipf α (Ränge 1–1000, f ≥ 2)
  5. Hapax-Anteil
  6. Ø Wortlänge
- **Voynich-Referenz:** 39.144 Konsens-Tokens, daraus 10 Zufallsstichproben zu 34.000 Tokens (Seeds 0–9), Mittelwert je Kennzahl.

## 6. Entscheidungsregel (vorab festgelegt)

Für jede Kennzahl gilt d = |Modell − Voynich|, über die 10 Seeds:

- Hebräisch **näher**, wenn max(d_Hebr) < min(d_Lat);
- **ferner**, wenn min(d_Hebr) > max(d_Lat);
- sonst **gleich**.

| Urteil (Primärpaar) | Bedingung | Bedeutung |
|---|---|---|
| **schlechter** | ferner bei ≥ 4 von 6 und näher bei ≤ 1 | spricht gegen die hebräische Hypothese |
| **besser** | näher bei ≥ 4 von 6 und ferner bei ≤ 1 | erster echter Punkt für die Hypothese, noch kein Beweis |
| **gleichwertig** | alles andere | die Statistik verrät die Klartextsprache nicht; Hypothese weder gestützt noch widerlegt |

Das Robustheitspaar wird mit derselben Regel ausgewertet. Ein Urteil gilt nur als belastbar, wenn beide Paare übereinstimmen.

## 7. Grenzen (vorab benannt)

- Greshkos Tabellen sind auf Voynich-Statistik hin entworfen worden. Beide Sprachen erben diesen Vorteil gleichermaßen. Ein gutes Abschneiden beider zeigt also, was die Chiffre leistet, nicht was die Sprache leistet.
- Die Übertragung über Häufigkeitsränge ist eine von mehreren denkbaren Regeln. Sie ist gewählt, weil sie keinen freien Parameter hat. Andere Regeln wären neue, eigens einzufrierende Tests.
- Die Voynich-Referenz ist eine Zufallsstichprobe, kein zusammenhängender Text. Das beeinflusst Hapax-Anteil und Zipf leicht, für alle Modelle gleich.
- Ein „besser“ würde den Text noch nicht lesbar machen. Dafür bräuchte es einen festen Schlüssel, der zurückgehaltene Folios in messbar hebräischen Text dekodiert.

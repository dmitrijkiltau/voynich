# Weg 3: Kopiermechanismen gegen die Wortfolge-Statistik des Manuskripts

Stand 23.11.2026 · Design vorab festgelegt (SHA-256 `a42d16cdc2e7028ba31376d6c37490378f00adf33b9e0dd0654acce58d3ccac9`), eine eingefrorene Messung · Skripte `run_test.py`, `posthoc_blocks.py`, `posthoc_edges.py`, Ergebnisse als `*result.json`

## Aufbau
Strom B (38.476 Token). Kalibrierung: Token 0 bis 14.999. Test (zurückgehalten): Token 15.000 bis 29.999 (N = 15.000). Basis: Token der Testhälfte, gemischt (erhält Lexikon, zerstört Wortfolge).
Mechanismen mit je einem Parameter, kalibriert nur auf die Rate unmittelbarer Wiederholungen der Kalibrierungshälfte (0,0119): E Echo (r = 0,0086), L lokale Kopie, Abstand geometrisch mit Mittel 3 (q = 0,0251). 20 Seeds.

## Eindeutige Befunde

**B1 (eingefroren): Weder Echo noch lokale Kopie reproduziert die Wortfolge-Statistik. 0 von 5 entscheidenden Kennzahlen.**

| Kennzahl (Testhälfte) | Manuskript | Shuffle S | Echo E | Lokale Kopie L |
|---|---|---|---|---|
| near10 | 0,0903 | 0,0419 | 0,0496 [0,0467 bis 0,0535] | 0,0648 [0,0603 bis 0,0703] |
| verschiedene Paare (bigr) | 0,8661 | 0,9151 | 0,9137 | 0,9134 |
| H(w \| Vorgänger) in bit (hcond) | 3,8286 | 3,9914 | 3,9907 | 3,9974 |
| G3 | −0,0482 | +0,0004 | −0,0009 | −0,0012 |
| G4 | −0,1607 | +0,0008 | −0,0039 | −0,0047 |
| rep1 (kalibriert) | 0,0116 | 0,0045 | 0,0128 (reproduziert) | 0,0130 (reproduziert) |

- Die Kopiermechanismen stellen die kalibrierte Wiederholungsrate her, aber nicht die Paar-Struktur (G3, G4) und nicht das Wiederauftreten innerhalb von 10 Positionen.
- Nebenwirkung: Der Hapax-Anteil sinkt auf 0,6616 (E) und 0,6512 (L) gegen 0,6665 im Manuskript, die Mechanik zerstört also etwas Lexikon.
- Vorhersage-Prüfung: E unterschätzt near10 (eingetroffen), L liegt näher (eingetroffen, aber noch außerhalb), G3 und G4 nicht reproduziert (eingetroffen).

**B2 (nachträglich, nicht eingefroren): Die unmittelbaren Wiederholungen entstehen auf Zeilenebene.** Gemischt wurde jeweils innerhalb von Einheiten der Testhälfte:

| Mischen innerhalb | rep1 | G1 | near10 |
|---|---|---|---|
| Manuskript | 0,0116 | 0,0071 | 0,0903 |
| gesamte Hälfte (S) | 0,0045 | 0,0001 | 0,0419 |
| Folio (65 Einheiten) | 0,0079 | 0,0035 | 0,0706 |
| Zeile (1.844 Einheiten) | 0,0108 [0,0085 bis 0,0119] | 0,0065 [0,0042 bis 0,0076] | 0,0888 [0,0876 bis 0,0899] |

- Mischen innerhalb der Zeile reproduziert rep1 und G1; near10 liegt knapp außerhalb des Bandes (0,0903 gegen Obergrenze 0,0899), mit festgehaltenen Zeilenrändern innerhalb (0,0893).
- Die Wörter wiederholen sich also nicht bevorzugt direkt hintereinander, sondern kommen innerhalb derselben Zeile mehrfach vor. Das ist Zeilen-Lexikon-Clustering und kein Echo.

**B3 (nachträglich): Rund 55 bis 62 % der Wortfolge-Information bleiben auch nach dem Zeilenmischen übrig.**

| | Manuskript | Zeile gemischt (LN) | Zeile gemischt, Ränder fest (LNE) |
|---|---|---|---|
| G3 | −0,0482 | −0,0201 | −0,0237 |
| G4 (bit) | −0,1607 | −0,0610 | −0,0716 |

- Anteil des G4-Abstands, den das Zeilen-Lexikon erklärt: 38 % (LN), 45 % (LNE); Folio-Lexikon allein 24 %.
- Dass das Festhalten von erstem und letztem Token kaum etwas ändert, spricht gegen einen reinen Randeffekt (vgl. Weg 1, B3). Übrig bleibt eine Abhängigkeit zwischen Wörtern im Zeileninneren.

## Einschränkungen
- Eine Testhälfte, ein Strom, 20 Seeds. B2 und B3 sind nach Sicht der eingefrorenen Ergebnisse entstanden, ohne Korrektur für mehrfache Vergleiche; Hinweise, keine Tests.
- Ob natürliche Texte mit Zeilenumbruch (Verse, Schreibzeilen) dieselbe Zeilen-Clusterung zeigen, habe ich nicht geprüft. Die Referenzkorpora haben keine passenden Schreibzeilen.
- Die Zeilen des Manuskripts sind Schreibzeilen; "Zeile" ist hier ein Layout, kein sprachlicher Begriff.
- Nur zwei Mechanismen mit je einem Parameter; mehrparametrige Modelle sind nicht getestet.

## Folgerung
Die Wortfolge des Manuskripts hat zwei Anteile: ein stark zeilengebundenes Lexikon und eine Restabhängigkeit zwischen benachbarten Wörtern im Zeileninneren. Kopier- und Echomodelle erzeugen keinen von beiden. Als Nächstes würde ich die Restabhängigkeit auf Morphemebene prüfen (letzter Slot des einen gegen erster Slot des nächsten Wortes, gegen die Zeilen-Shuffle-Null).

## Einschränkung nach der Differenzen-Messung (25.11.2026)
B2 („Die unmittelbaren Wiederholungen entstehen auf Zeilenebene“) stammt aus einem gemischten Strom. Getrennt gemessen (`section_replication_test/replication_contrasts/`, exakte Erwartungswerte, Folio-Jackknife) ist in Sprache B und Hand 2 kein Rest jenseits des Zeilenwortvorrats belegt. In Sprache A und Hand 1 (stark überlappend) bleiben etwa 33 bis 43 % des Überschusses als Rest, dessen Intervall 0 knapp ausschließt (nachträgliches Design, ohne Korrektur für Mehrfachvergleiche). Ein Hinweis, kein Befund; ob Echo oder Kopie dahintersteckt, ist nicht untersucht.

## Korrektur nach der Prosa-Kontrolle (26.11.2026)
„Zeilen-Lexikon-Clustering“ (B2, Folgerung) trägt so nicht. In `scribal_line_test/` bleibt die Wiederholungshäufung fast gleich, wenn die Zeilengrenzen um eine halbe Zeile verschoben werden (1,03); ein an die Zeile gebundener Wortvorrat derselben Stärke ergäbe in einer nachträglichen Probe 1,36, eine Häufung ohne Zeilenbezug 1,00. Das Mischen innerhalb der Zeile erhält die Häufung, weil sie örtlich ist, nicht weil sie an der Zeilengrenze endet. Die Messwerte oben bleiben gültig; „Zeile“ steht darin für die Größenordnung. Gegen eine örtliche Kopie mit längerer Reichweite als den hier getesteten (mittlerer Abstand 3) ist damit nichts gesagt.

## Ergänzung nach der Kopiermodell-Messung (26.11.2026)
B1 verwarf Kopie auf gemischten Token mit mittlerem Abstand 3. In `local_repetition_test/` (neues Design, Folio-Aufteilung) passt eine geometrische Kopie mit mittlerem Abstand 8 **auf dem Mischen innerhalb des Folios** zum Abstandsprofil der Wiederholungen weitgehend (5 von 7 Kennzahlen). G3 und G4 bleiben unerklärt, near10 trifft dort nur eine zeilengebundene Kopie. B1 gilt für die dort geprüfte Form, nicht für Kopie allgemein.

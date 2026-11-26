# Woher kommt die örtliche Wiederholung? Drei Kopiermodelle

Stand 26.11.2026 · eine Messung, Wiederholung byte-identisch · Design eingefroren (`DESIGN.md`, SHA-256 `c91b5f093a5ca6cdf8bcc12fedbb6b3b0c56c1f73688b6077f1782fdf545b461`, in `design.sha256`) · Export 9.16.0, Strom B, P-Loci, je 102 Folios Kalibrierung (17.171 Token) und Test (16.371) · Skripte `run_test.py`, `copymodels.py`, Ergebnis `result.json` · Registerurteil: **unentschieden**

## 1. Kurzfassung

- **Der größte Teil des Wiederholungsüberschusses liegt auf der Ebene von Folios und Abschnitten.** Schon das Mischen innerhalb jedes Folios lässt Paare gleicher Wörter in allen Abständen rund 2,1-mal so häufig wie der Zufall (Test-Folios). Das Manuskript liegt nur in der Nähe darüber: 3,34 beim direkten Nachbarn, 2,31 bei Abstand 11 bis 20, ab 51 praktisch gleich (1,98 gegen 2,03).
- **Eine geometrische Kopie** (ρ = 0,030, mittlerer Abstand 8) auf dem Folio-Mischen reproduziert 5 von 7 Kennzahlen der örtlichen Häufung, ein gleichverteiltes Fenster (ρ = 0,025, Länge 8) 4, die zeilengebundene Kopie 2. Kein Modell reproduziert alle sieben.
- **Kein Modell berührt die Wortfolge** (G3, G4): Mit Kopie liegen sie dort, wo das reine Folio-Mischen liegt (etwa 28 bis 30 % des Manuskriptwerts).
- **Korrektur am Prosa-Vergleich (nachträglich):** Die Häufung in Zeilen lag weit über der Prosa vor allem, weil die Voynich-Proben Abschnitte und Sprachen mischen. Die unmittelbaren Wiederholungen bleiben auch in homogenen Teilen weit außerhalb.

## 2. Ergebnisse (Test-Folios; Verhältnis zum Zufall; ● = im Band 2,5 bis 97,5 % von 100 Läufen)

| Kennzahl | Manuskript Test | Manuskript Kalibrierung | F (Folio gemischt) | G (geometrisch) | W (Fenster) | Z (Zeile) |
|---|---|---|---|---|---|---|
| Abstand 1 | 3,34 | 3,30 | 2,15 | 3,32 ● | 3,18 ● | 3,96 |
| Abstand 2 | 3,11 | 3,55 | 2,14 | 3,15 ● | 3,11 ● | 3,26 ● |
| Abstand 3–5 | 2,53 | 2,91 | 2,13 | 2,93 | 3,09 | 2,71 ● |
| Abstand 6–10 | 2,58 | 2,63 | 2,13 | 2,61 ● | 2,71 ● | 2,28 |
| Abstand 11–20 | 2,31 | 2,40 | 2,11 | 2,31 ● | 2,12 | 2,12 |
| line | 2,76 | 2,93 | 2,12 | 2,98 | 3,02 | 3,34 |
| shift | 1,012 | 1,035 | 1,003 ● | 1,011 ● | 1,007 ● | 1,181 |
| **örtlich (von 7)** | | | 1 | **5** | 4 | 2 |
| G3 | −0,036 | −0,042 | −0,010 | −0,011 | −0,011 | −0,011 |
| G4 (bit) | −0,109 | −0,131 | −0,027 | −0,030 | −0,030 | −0,031 |
| Hapax-Anteil | 0,678 | 0,674 | 0,678 ● | 0,658 | 0,661 | 0,666 |

Mischen innerhalb von Blöcken (deskriptiv, 20 Seeds): Blöcke von 5 Wörtern erhalten Abstand 1 bei 2,97, von 10 bei 2,86, von 40 bei 2,47, von 80 bei 2,35 (Folio: 2,15). Der Nahüberschuss verteilt sich also über Reichweiten bis etwa 40 Wörter und mehr.

## 3. Vorhersage gegen Messung

1. F reproduziert Abstand 1 und 2 nicht: eingetroffen.
2. W reproduziert line und shift: **nicht eingetroffen** (line verfehlt).
3. Z reproduziert shift nicht: eingetroffen.
4. G reproduziert Abstand 1, nicht alle fünf: eingetroffen.
5. Das bessere von G und W mindestens 5 von 7, keines alle 7: eingetroffen.
6. Kein Modell reproduziert G3 oder G4: eingetroffen.
7. Fensterlänge zwischen 4 und 24: eingetroffen (8).

Sechs von sieben Teilen eingetroffen.

## 4. Nachträgliche Prüfungen (`posthoc_baselines.py`, nicht eingefroren)

**Zerlegung auf den Test-Folios** (Abstand 1): Zufall 1,0; Mischen innerhalb von Abschnitt und Sprache 1,50; innerhalb des Folios 2,12; Manuskript 3,34. Bei Abstand 51–200: 1,50; 2,03; Manuskript 1,98.

**Homogene Teile** (ein Abschnitt, eine Sprachklasse, P-Loci, mindestens 3.000 Wörter), gegen den Bereich der 22 Prosatexte aus `scribal_line_test` (rep 0,07 bis 0,39; line 0,94 bis 1,77):

| Teil | Wörter | rep | line | shift |
|---|---|---|---|---|
| Kräuter / A | 7.896 | 1,98 | 1,63 | 0,97 |
| nur Text / B | 6.764 | 2,61 | 2,13 | 1,02 |
| Biologie / B | 6.262 | 1,79 | 1,75 | 1,06 |
| ohne Angabe / B | 5.045 | 2,63 | 2,09 | 1,13 |
| Kräuter / B | 3.456 | 1,72 | 1,76 | 0,97 |

- **rep** bleibt in allen Teilen weit außerhalb (mindestens 1,72 gegen höchstens 0,39).
- **line** liegt in drei von fünf Teilen im Prosabereich oder an seinem oberen Rand, in zwei darüber. Die Aussage „Häufung in Zeilen weit außerhalb“ aus `scribal_line_test` gilt so nicht.
- **shift** bleibt nahe 1; „ohne Angabe / B“ liegt mit 1,13 höher (eine Probe, nicht weiter untersucht).
- Die Teile sind kleiner als die 11.000 Wörter der Prosaproben.

## 5. Kritische Prüfung

- Das Band misst nur die Modellstreuung. Die beiden Manuskripthälften unterscheiden sich bei Abstand 2 um 0,44, bei 3–5 um 0,38, bei line um 0,17. Die Fehlschläge von G (3–5: 2,93 gegen 2,53; line: 2,98 gegen 2,76) liegen in dieser Größe; G ist auf die Kalibrierungshälfte angepasst und liegt dort nah (3–5: 2,91; line: 2,93).
- Die Modelle beginnen mit den Wörtern der Test-Folios; die Ebene Folio ist vorgegeben und nicht erklärt. Warum Folios eigenen Wortschatz haben (Thema, Schreibsitzung, Verfahren), ist offen.
- Ein Treffer zeigt, dass eine Kopie zu den Zahlen passt, nicht, dass kopiert wurde.
- Die Kopie senkt den Hapax-Anteil (0,66 gegen 0,68).
- Eine Aufteilung, ein Strom, Mehrfachvergleiche ohne Korrektur.

## 6. Korrekturen an früheren Befunden

- **`scribal_line_befunde.md`:** „line liegt weit außerhalb“ ist durch die Mischung von Abschnitten und Sprachen aufgebläht. Absatz angehängt. rep außerhalb und shift nahe 1 bleiben.
- **`copy_mechanism_befunde.md`:** Dort wurde Kopie auf gemischten Token mit mittlerem Abstand 3 verworfen. Auf dem Folio-Mischen mit Abstand 8 passt eine geometrische Kopie zum Abstandsprofil weitgehend; G3 und G4 bleiben auch hier unerklärt, near10 trifft nur die zeilengebundene Kopie.

## 7. Dateien

`DESIGN.md`, `design.sha256`, `copymodels.py`, `run_test.py`, `result.json`, `posthoc_baselines.py`, `posthoc_baselines_result.json`, `local_repetition_befunde.md`

# Zeilenmaße des Manuskripts gegen Prosa mit Schreibzeilen

Stand 26.11.2026 · eine Messung, Wiederholung byte-identisch · Design eingefroren (`DESIGN.md`, SHA-256 `9c861c7e18f0e0bddf441658bbf79ec31e8c71084cf91d42dbb525ec445268e7`, in `design.sha256`) · Voynich: Export 9.16.0, Strom B, P-Loci · Vergleich: 22 Prosa-Handschriften aus ReM 2.1 (CC BY-SA 4.0) · Skripte `run_test.py`, `measures.py`, Ergebnis `result.json` · Registerurteil: **unentschieden**

## 1. Kurzfassung

- **Die Hapax-Häufung an den Zeilenrändern liegt im Bereich handgeschriebener Prosa** (Zeilenanfang, Zeilenende, Zeilenmitte: alle „innen“). Am Zeilenende hat die Prosa im Median sogar so viel oder mehr (1,53 und 1,63 gegen 1,53).
- **Unmittelbare Wiederholungen und örtliche Häufung liegen weit außerhalb:** Das Manuskript wiederholt Wörter direkt 2,9-mal so oft wie der Zufall, alle 22 Prosatexte seltener als der Zufall (0,07 bis 0,39). Die Häufung innerhalb von Zeilen ist 2,49 gegen höchstens 1,77.
- **Die Häufung ist nicht an die Zeile gebunden** (nachträglich geprüft): Verschiebt man die Zeilengrenzen, bleibt sie fast gleich (1,03; Prosa 0,90 bis 1,19). Ein Zeilenwortvorrat derselben Stärke ergäbe 1,36. Das korrigiert die frühere Deutung als „Zeilen-Lexikon“.

## 2. Ergebnisse (11.000 Wörter je Probe; Manuskript: Median [min; max] über 9 überlappende Fenster)

| Kennzahl | Manuskript | Prosa as_written: Median [min; max] | Prosa joined: Median [min; max] | Urteil (22 Texte) |
|---|---|---|---|---|
| E_first (Hapax am Zeilenanfang) | 1,37 [1,18; 1,41] | 1,09 [0,94; 1,41] | 0,95 [0,77; 1,24] | innen |
| E_last (Zeilenende) | 1,53 [1,24; 1,62] | 1,53 [1,19; 1,99] | 1,63 [1,39; 2,04] | innen |
| E_mid (Zeilenmitte) | 0,84 [0,82; 0,85] | 0,89 [0,79; 0,95] | 0,89 [0,79; 0,96] | innen |
| rep (unmittelbare Wiederholung) | 2,86 [2,50; 3,10] | 0,18 [0,08; 0,39] | 0,19 [0,07; 0,37] | **außerhalb (darüber)** |
| line (Häufung in Zeilen) | 2,49 [2,05; 2,79] | 1,45 [0,95; 1,73] | 1,46 [0,94; 1,77] | **außerhalb (darüber)** |
| shift (echte gegen verschobene Grenzen) | 1,03 [0,97; 1,09] | 0,98 [0,92; 1,16] | 0,98 [0,90; 1,19] | innen |

- Alle 26 Texte (mit den vorab ausgeschlossenen): dieselben Urteile.
- Kontrolle, Manuskriptwörter gemischt: alle sechs zwischen 0,996 und 1,024.
- Medizinischer Text M302 (joined): E_last 1,61, rep 0,09, line 0,94.
- E_first liegt am oberen Rand: In as_written erreicht nur 1 von 22 Texten den Manuskriptmedian, in joined keiner; nach der Regel „innen“, weil das niedrigste Fenster (1,18) unter dem höchsten Prosawert liegt.

## 3. Vorhersage gegen Messung

1. Mediane von E_first und E_last in joined zwischen 0,9 und 1,15: **nicht eingetroffen** (E_last 1,63).
2. Mediane in as_written höher als in joined: **nicht eingetroffen** (nur E_first).
3. E_first nicht außerhalb: eingetroffen.
4. E_last nicht außerhalb: eingetroffen.
5. E_mid in joined darunter: **nicht eingetroffen** (innen).
6. rep außerhalb: eingetroffen.
7. line außerhalb: eingetroffen.
8. shift außerhalb: **nicht eingetroffen** (innen).

Vier von acht Teilen eingetroffen.

## 4. Nachträgliche Prüfungen (nach Sicht des Ergebnisses, nicht eingefroren)

**Geteilte Wörter** (`posthoc_divided.py`, Lesart joined, 22 Texte): Im Median enden 15,7 % der Zeilen mit einem geteilten Wort. Dort ist die Anreicherung hoch (2,67 [2,11; 4,59]). Zeilen, die mit einem vollständigen Wort enden, haben 1,44 [1,22; 1,86]; der Manuskriptwert 1,53 liegt darin. Die Auswahl verzerrt eher nach unten (geteilt werden lange Wörter, übrig bleiben kurze). Die Anreicherung am Prosa-Zeilenende hängt also nicht nur an der Worttrennung. Woran sonst (Kürzungen, Platzausgleich), ist nicht untersucht.

**Trennschärfe von shift** (`posthoc_shift_power.py`, synthetischer Text auf den Zeilenlängen des ersten Fensters, 40 Seeds, Häufung auf den Manuskriptwert eingestellt):

| Modell | line | shift | rep |
|---|---|---|---|
| Wortvorrat je Zeile | 2,47 [2,34; 2,64] | 1,36 [1,32; 1,43] | 3,01 |
| Häufung ohne Zeilenbezug (Fenster einer mittleren Zeilenlänge) | 2,50 [2,29; 2,66] | 1,00 [0,95; 1,06] | 2,61 |
| Manuskript (9 Fenster) | 2,49 [2,05; 2,79] | 1,03 [0,97; 1,09] | 2,86 |

Bei `shift` passt das Manuskript zur Häufung ohne Zeilenbezug und liegt weit unter dem Wortvorrat je Zeile; bei `rep` liegt es zwischen beiden (knapp über dem Fenstermodell). Ein Wortvorrat je Zeile als alleinige Erklärung ist damit nicht vereinbar. Ein kleiner zeilengebundener Anteil ist nicht ausgeschlossen; Mischformen wurden nicht gerechnet.

## 5. Kritische Prüfung

- **Eine Vergleichssprache.** Mittelhochdeutsch, 11. bis 14. Jahrhundert, überwiegend religiös und rechtlich. „Innen“ heißt: Diese Prosa erreicht die Werte. „Außerhalb“ heißt nur: diese Prosa nicht; andere Sprachen und Gattungen sind nicht geprüft. Für die unmittelbare Wiederholung passt der Befund zu den 13 Referenztexten des früheren Wort-Codebuch-Tests.
- **E_first hängt an der Absatzregel.** Die Regel nahm Absatzanfänge im Manuskript aus, ReM-Zeilenanfänge enthalten aber Absatzanfänge (dort nicht markiert). Mit Absatzanfängen läge das Manuskript bei 1,61 [1,53; 1,85] und damit über dem Prosabereich (höchstens 1,41). Der Vergleich ist am Zeilenanfang deshalb nicht gleichartig; die Entscheidung bleibt wie vorab festgelegt, das Gegenteil ist möglich.
- Der Bereich über 22 Texte ist weit (Einzelwerte streuen um rund 0,09); „innen“ ist keine Gleichheit.
- Die 9 Fenster überlappen stark und mischen Abschnitte und Sprachen.
- Auch in joined entsteht ein Randeffekt durch die Zählweise: Ein geteiltes Wort zählt am Ende der Anfangszeile (siehe 4).
- `shift` verschiebt um eine halbe Zeile; die verschobenen Zeilen teilen sich den Inhalt zur Hälfte mit den echten. Die Trennschärfe-Probe verwendet zwei einfache Modelle; Mischformen sind nicht angepasst.
- Mehrfachvergleiche ohne Korrektur.

## 6. Korrekturen an früheren Befunden

- **`copy_mechanism_befunde.md` (Weg 3):** „Zeilen-Lexikon-Clustering“ ist zu ersetzen durch örtliche Häufung in der Größenordnung einer Zeile. Das Mischen innerhalb der Zeile erhält die Häufung, belegt aber keine Bindung an die Zeilengrenze. Absatz angehängt. Spätere Läufe, die „Zeilenlexikon“ oder „Zeilenwortvorrat“ nennen (Wege 5 bis 7, Replikationen, Generator-Tests), behalten ihre Messwerte; der Name meint die Häufung, nicht einen an die Zeile gebundenen Vorrat.
- **Randbefunde zu Hapaxen** (Weg 1, Replikationen, Generator): Die Häufung an den Zeilenrändern ist als Messung bestätigt, aber nicht manuskriptspezifisch. Der Absatzanfang ist durch diese Kontrolle nicht geprüft.

## 7. Dateien

`DESIGN.md`, `design.sha256`, `measures.py`, `run_test.py`, `result.json`, `posthoc_divided.py`, `posthoc_divided_result.json`, `posthoc_shift_power.py`, `posthoc_shift_power_result.json`, `scribal_line_befunde.md`

## 8. Einschränkung nach der Kopiermodell-Messung (26.11.2026, nachträglich)

Die Voynich-Proben (9 Fenster zu 11.000 Wörtern) mischen Abschnitte und Sprachen, jede Prosaprobe ist ein Text. Innerhalb homogener Teile des Manuskripts (ein Abschnitt, eine Sprachklasse, 3.500 bis 7.900 Wörter) liegt `line` bei 1,63 bis 2,13 gegen 0,94 bis 1,77 in der Prosa: drei von fünf Teilen im Prosabereich oder an dessen oberem Rand. Das Urteil „line außerhalb“ bleibt als Ergebnis des festgelegten Verfahrens stehen, trägt aber die Aussage „die Häufung liegt weit außerhalb handgeschriebener Prosa“ nicht. `rep` bleibt in allen Teilen weit außerhalb (1,72 bis 2,63 gegen höchstens 0,39). Details: `local_repetition_test/local_repetition_befunde.md`.

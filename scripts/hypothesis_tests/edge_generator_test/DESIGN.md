# Randmechanismen für den Generator: Glyphen-Schicht oder eigene Wortquelle (Design, vor der Messung festgelegt)

Stand 26.11.2026 · eine Messung, Seeds fest (siehe Skript) · Folge von `section_generator_test` (Design-Hash `0e2e3dc6…`) · Konsens-Export 9.16.0, Strom B · Registerurteil: unentschieden

## 1. Frage
Im Generator-Test entstand die Hapax-Anreicherung am Absatzanfang (Manuskript 3,31), am Zeilenende (1,44) und die Verarmung der Zeilenmitte (0,82) in keinem Modell. Entsteht sie, wenn die Ränder anders gebildet werden: (a) durch eine orthographische Schicht, die ein Wort aus der Zeilenmitte am Rand um eine Glyphe ergänzt oder ändert (Prüfung der Randallograph-Deutung von OP-A), oder (b) durch eine eigene Wortquelle je Randposition?

## 2. Stellung dieses Tests
Nach Sicht der Ergebnisse entworfen, auf denselben Folios, dieselbe Aufteilung in Kalibrierung und Test. Alle Parameter werden nur auf den Kalibrierungs-Folios geschätzt. Die Hapax-Anreicherung selbst wird nicht kalibriert; geschätzt werden Glyphen-Häufigkeiten und Wortketten je Position. Keine unabhängige Prüfung der Idee.

## 3. Daten und Positionen
Wie `section_generator_test`. Positionen im Fließtext (P-Loci): para (erstes Token eines Absatzes), first (erstes Token einer anderen Zeile), last (letztes Token), mid. Zeilen anderer Loci (other) werden wie im Basismodell erzeugt.

## 4. Modelle
Code: `edges.py` (SHA-256 `75573c410ff5f22c15b8caf559dc11d6617f09677a67216ba95a8568ac3946b9`) auf dem Basismodell `section_generator_test/generator.py` (SHA-256 `eca7506077caf3fff1e0ab3760995d49ea5a5ccb50fc1e26153359b102a0cac7`), vor dem Einfrieren auf synthetischen Daten geprüft. Alle mit Zeilenwortvorrat und Kopplung je Abschnitt; ρ je Modell auf dieselbe Zielgröße kalibriert wie bisher.
- **B** (Kontrolle): Modell M3 des Generator-Tests, unverändert. Seine Werte müssen mit `section_generator_test/result.json` übereinstimmen, sonst Abbruch.
- **E0** (nur Mittenquelle): Wörter im Fließtext aus Ketten je Abschnitt, die nur auf Wörtern der Zeilenmitte gelernt sind; keine Randregel (Zeilenanfang mit der bisherigen Anfangsverteilung).
- **E1** (Schicht): Wie E0, aber Zeilen- und Absatzanfang beginnen wie ein Wort der Mitte; dann wird mit Wahrscheinlichkeit E_pos eine Einheit vorangestellt (para, first) oder die letzte Einheit ersetzt (last). E_pos ist die Summe der Mehranteile der Einheiten an der Position gegenüber der Zeilenmitte (erste bzw. letzte Einheit), die Einheit wird proportional zum Mehranteil gezogen. Auch wiederholte Wörter an Randpositionen durchlaufen die Schicht.
- **E2** (eigene Quelle): Wie E0, aber Absatzanfang und Zeilenanfang kommen aus je einer Kette, die auf den Wörtern dieser Position gelernt ist (über alle Abschnitte); am Zeilenende wählt die Kopplung die erste Einheit, das Wort kommt aus der Zeilenende-Kette (Rückfall: Mittenquelle).

## 5. Kennzahlen (Testteil, alle gleich berechnet)
- Primär (4): Hapax-Anreicherung am Absatzanfang, Zeilenanfang, Zeilenende und in der Zeilenmitte (enr_para_start, enr_line_first, enr_line_last, enr_middle aus `replication_a_b`).
- Die 12 entscheidenden Kennzahlen des Generator-Tests und seine 4 Abschnittszellen.
- Deskriptiv (Plausibilität der Kalibrierung): Anteil der Absatzanfänge mit Galgenanfang, der Zeilenenden auf m, der Zeilenanfänge mit y.

## 6. Entscheidungsregeln
- Je Modell 100 Läufe (Seeds 1000 bis 1099). Reproduziert, wenn der Testwert im Band 2,5 bis 97,5 % liegt.
- „Randmechanismus ausreichend“ für ein Modell: alle 4 primären Kennzahlen reproduziert.
- „Verbessert“: mittlerer absoluter Fehler der 4 primären Kennzahlen (|Manuskript − Modellmittel|) kleiner als bei E0. Der Vergleich mit B wird mitberichtet.
- Zusätzlich wird je Modell gezählt, wie viele der 12 entscheidenden Kennzahlen reproduziert sind.
- Registerurteil: unentschieden.

## 7. Vorhersage (vor der Messung, Vertrauen niedrig)
1. E0 reproduziert weder die Anreicherung am Absatzanfang noch am Zeilenende noch die in der Zeilenmitte.
2. E1 hebt die Anreicherung am Absatzanfang über E0, reproduziert sie aber nicht (bleibt unter 3,31).
3. E2 hebt die Anreicherung am Absatzanfang höher als E1.
4. Weder E1 noch E2 reproduziert alle vier.
5. E1 und E2 haben beide einen kleineren mittleren Fehler als E0.
6. Mindestens eines von E1 und E2 reproduziert die Anreicherung am Zeilenende.
7. E1 und E2 reproduzieren je mindestens 5 der 12 entscheidenden Kennzahlen.

## 8. Grenzen
- Wie im Generator-Test: Das Band misst nur die Zufallsstreuung des Modells; eine Aufteilung; Wortketten aus dem Manuskript selbst gelernt.
- Die Schicht ist die einfachste Form: genau eine Einheit, vorangestellt oder ersetzt; andere Randregeln (Anhängen, mehrere Einheiten, Abkürzung) sind nicht geprüft. Ein Fehlschlag widerlegt nur diese Form.
- Absatzanfänge sind selten (wenige hundert im Kalibrierungsteil); die Absatzketten in E2 sind dünn und erzeugen neue Formen schon deshalb.
- Mehrfachvergleiche ohne Korrektur.

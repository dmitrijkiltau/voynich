# Woher kommt die örtliche Wiederholung? Drei Kopiermodelle (Design, vor der Messung festgelegt)

Stand 26.11.2026 · eine Messung, Seeds fest (siehe Skript) · Folge von `scribal_line_test` und `copy_mechanism_test` · Konsens-Export 9.16.0, Strom B · Registerurteil: unentschieden

## 1. Frage
Die Wörter des Manuskripts häufen sich örtlich, weit über handgeschriebener Prosa, und nicht erkennbar an die Zeile gebunden. Erzeugt ein einfaches Kopiermodell mit längerer Reichweite als im früheren Test (mittlerer Abstand 3) diese Häufung über alle Abstände, und erzeugt es auch die Wortfolge-Statistik?

## 2. Stellung dieses Tests
Nach Sicht früherer Ergebnisse auf demselben Korpus entworfen. Die zwei Parameter je Modell werden nur auf Kalibrierungs-Folios bestimmt und auf zurückgehaltenen Folios geprüft. Die Modelle beginnen mit den gemischten Wörtern der Test-Folios: Sie sagen nicht die Wörter voraus, sondern nur ihre Anordnung.

## 3. Daten
Zeilen der Absatz-Loci (P) von Strom B, nach Folios. Aufteilung wie in `section_generator_test`: je Abschnittsgruppe die Folios in Stromreihenfolge abwechselnd Kalibrierung und Test.

## 4. Modelle und Kennzahlen
Code: `copymodels.py` (SHA-256 `023ffd65d9e4732ff211f4e4e7bbc6ddc1f30fd9391b5f89152de75ed43957a0`), `scribal_line_test/measures.py` (SHA-256 `afc0c2202e8412e07789bd68e156ad7ffdf55f437bc32bf32dc097f1af3e436b`), `section_replication_test/replication_contrasts/expect.py` (SHA-256 `1741461ebcf4dfe316714967d0cc0f596f715f589fc2c0a0e10c079b82319e63`), die Modelle vorab auf synthetischem Text geprüft.
- **F** (Grundlinie): Wörter jedes Folios gemischt, Zeilenlängen erhalten. Alle anderen Modelle beginnen damit.
- **G** (geometrisch): Mit Wahrscheinlichkeit ρ wird ein Wort durch das Wort im Abstand d davor ersetzt (d = 1 + geometrisch verteilt, Mittel `span`), innerhalb des Folios.
- **W** (Fenster): mit Wahrscheinlichkeit ρ durch eines der `span` vorangehenden Wörter, gleichverteilt, innerhalb des Folios.
- **Z** (zeilengebunden, Gegenmodell): mit Wahrscheinlichkeit ρ durch ein früheres Wort derselben Zeile.
- Abstandsprofil: Anteil gleicher Wortpaare im Abstand d (1; 2; 3–5; 6–10; 11–20; 21–50; 51–200) innerhalb eines Folios, geteilt durch die Zufallsrate der ganzen Probe.
- line, shift, rep wie in `scribal_line_test`. near10, G3, G4, Hapax-Anteil wie in `copy_mechanism_test`.

## 5. Kalibrierung
ρ aus 0,005 bis 0,100 (Schritt 0,005), `span` aus {1, 2, 3, 4, 6, 8, 12, 16, 24, 32} (Z nur ρ). Gewählt wird die Kombination mit der kleinsten Summe der quadrierten Differenzen von log(Profil) zwischen Modellmittel (10 Seeds) und Manuskript, über die fünf Abstände bis 20, auf den Kalibrierungs-Folios. Liegt die Wahl am Rand des Gitters, wird das genannt.

## 6. Entscheidungsregeln (auf den Test-Folios)
- Je Modell 100 Läufe (Seeds 1000 bis 1099). Eine Kennzahl ist reproduziert, wenn der Manuskriptwert im Band 2,5 bis 97,5 % liegt.
- Örtliche Häufung (7 entscheidende Kennzahlen): d1, d2, d3_5, d6_10, d11_20, line, shift. Ein Modell „reproduziert die örtliche Häufung“, wenn alle sieben reproduziert sind.
- Wortfolge getrennt: G3 und G4.
- Bestes Modell: die meisten der sieben; bei Gleichstand der kleinere mittlere Betrag von log(Modellmittel / Manuskript) über die fünf Abstände.
- Deskriptiv ohne Regel: d21_50, d51_200, rep, near10, Hapax-Anteil; Manuskript-Kalibrierungsteil; die Test-Folios nach Mischen innerhalb von Blöcken zu 5, 10, 20, 40, 80 Wörtern (20 Seeds): welche Blockgröße die Häufung erhält.
- Registerurteil: unentschieden.

## 7. Vorhersage (vor der Messung, Vertrauen niedrig)
1. F reproduziert d1 und d2 nicht.
2. W reproduziert line und shift.
3. Z reproduziert shift nicht.
4. G reproduziert d1, aber nicht alle fünf Abstände.
5. Das bessere von G und W reproduziert mindestens 5 der 7; kein Modell alle 7.
6. Kein Modell reproduziert G3 oder G4.
7. Die gewählte Fensterlänge von W liegt zwischen 4 und 24.

## 8. Grenzen
- Das Band misst nur die Zufallsstreuung des Modells, nicht die Folio-Auswahl; die Unterschiede zwischen den Manuskripthälften werden mitberichtet.
- Eine Aufteilung, ein Strom; innerhalb eines Folios, keine Kopie über Seiten.
- Drei einfache Formen mit zwei Parametern. Ein Fehlschlag widerlegt nur sie; ein Treffer zeigt nur, dass sie zu den Zahlen passen, nicht, dass kopiert wurde. Themenfelder mit eigenem Wortvorrat ergäben ähnliche Profile.
- Mehrfachvergleiche ohne Korrektur.

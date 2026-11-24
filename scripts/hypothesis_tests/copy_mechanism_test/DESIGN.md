# Weg 3: Erzeugen Kopiermechanismen die Wortfolge-Statistik des Manuskripts? (Design, vor der Messung festgelegt)

Stand 23.11.2026 · Folgetest zu Weg 2 · eine Messung, Seeds 0 bis 19

## 1. Frage
Weg 2: Das Manuskript wiederholt gleiche Wörter unmittelbar häufiger als der Zufall (G1 +0,0083), natürliche Texte seltener. Reicht ein Kopiermechanismus
mit einem freien Parameter, um die gesamte Wortfolge-Statistik des Manuskripts zu erzeugen, wenn das Lexikon vorgegeben ist?
Getestet wird nur die Wortfolge. Hapax-Anteil, α und Heaps stammen aus dem Lexikon des Manuskripts selbst und werden nicht erklärt.

## 2. Aufbau
- Strom: Konsens-Export 9.16.0, Strom B wie in Weg 1 und 2 (38.476 Token, Dateireihenfolge).
- Kalibrierung: Token 0 bis 14.999. Test (zurückgehalten): Token 15.000 bis 29.999, N = 15.000.
- Basis jedes Modells: die Token der Testhälfte, gemischt (Seed s). Das erhält Lexikon und Häufigkeiten, zerstört die Wortfolge.
- Mechanismen auf der gemischten Basis, Position i von links nach rechts:
  - E (Echo): mit Wahrscheinlichkeit r wird das Token des Vorgängers der Ausgabe wiederholt, sonst Basis-Token i.
  - L (lokale Kopie): mit Wahrscheinlichkeit q wird die Ausgabe an Position i−d kopiert, d geometrisch verteilt mit Mittel 3 (mindestens 1, begrenzt auf die bisherige Länge), sonst Basis-Token i.
  - S (Kontrolle): keine Mechanik, nur Shuffle.
- Kalibrierung des einen Parameters (r oder q): Bisektion (12 Schritte, 5 Seeds je Schritt) auf die Rate unmittelbarer Wiederholungen rep1 der Kalibrierungshälfte des Manuskripts (Basis dort: gemischte Kalibrierungshälfte). Danach kein weiterer Parameter.

## 3. Kennzahlen (Testhälfte, N = 15.000; Definitionen wie Weg 2)
rep1, near10, bigr, hcond, G1, G3, G4. Zusatz (nicht entscheidend): Hapax-Anteil, α, Heaps nach der Mechanik.
Kalibriert sind rep1 und damit praktisch G1. Entscheidend sind near10, bigr, hcond, G3, G4 (fünf Kennzahlen).

## 4. Entscheidungsregeln
- R1: Eine Kennzahl gilt als reproduziert, wenn der Manuskriptwert der Testhälfte in [min, max] über die 20 Seeds des Modells liegt.
- R2: Ein Mechanismus erklärt die Wortfolge, wenn er alle fünf entscheidenden Kennzahlen reproduziert; teilweise, wenn mindestens drei; sonst nicht.
- Registerurteil: unentschieden.

## 5. Vorhersage (vor der Messung)
E unterschätzt near10, L trifft near10 besser. Weder E noch L reproduzieren G3 und G4 (keine Wortverbindungen im Modell). Vertrauen niedrig.

## 6. Grenzen
Eine Testhälfte des Manuskripts (gemischte Themen und Sprachen A/B); nur zwei Mechanismen mit je einem Parameter; geometrischer Mittelwert 3 für L ist gesetzt, nicht getunt; das Lexikon ist vorgegeben, eine Entstehung des Lexikons wird nicht erklärt; Modelle mit mehreren Parametern sind nicht getestet.

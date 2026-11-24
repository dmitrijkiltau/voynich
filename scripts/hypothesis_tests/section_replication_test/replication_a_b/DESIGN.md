# Weg 6: Replikation der Befunde aus Weg 1 bis 4 nach Sprache A/B und Schreiberhand (Design, vor der Messung festgelegt)

Stand 23.11.2026 · eine Messung, Seeds fest (siehe Skript), Folio-Bootstrap 40 Züge je Teilmenge

## 1. Frage
Die Befunde aus Weg 1 bis 4 stammen aus einem gemischten Strom. Gelten sie auch getrennt nach Sprache A und B und nach Schreiberhand, und unterscheiden sich die Teilmengen?

## 2. Teilmengen (Konsens-Export 9.16.0, Strom B, Zuordnung über `voynich_folio_meta.json`)
- A: `languageClass` = A (11.380 Token). B: `languageClass` = B (23.966 Token). Gleichgroß: erste 11.000 Token der Teilmenge in Dateireihenfolge.
- H1: `writerHand` = 1 (7.259 Token). H2: `writerHand` = 2 (9.913 Token). Gleichgroß: erste 7.000 Token.
- Hände 3, 4, 5, X, Y und Folios ohne Zuordnung sind zu klein oder unklar und werden nicht ausgewertet.
- Die Teilmengen überlappen (Hand 1 und Sprache A sind nicht unabhängig, siehe `language_split_test`). Unterschiede lassen sich nicht einer der beiden Größen zuschreiben.
- Unsicherheit: Folio-Bootstrap (Folios einer Teilmenge mit Zurücklegen ziehen, bis N Token erreicht, auf N kürzen), 40 Züge; Konfidenzintervall 2,5 bis 97,5 %.

## 3. Kennzahlen je Stichprobe (Definitionen wie Weg 1 bis 4)
- K1: G1 = rep1 − rep1 des Fenster-Shuffles (5 Shuffles).
- K2: E1 = Anteil dieses Überschusses, den der Zeilen-Shuffle (5 Shuffles) erzeugt: (rep1_LN − rep1_S) / (rep1 − rep1_S).
- K3: G4 = hcond − hcond des Fenster-Shuffles; share4 = (hcond_LN − hcond_S) / G4.
- K4: Überschuss der Information (letzte Einheit → erste Einheit des Folgewortes) über dem Zeilen-Shuffle (20 Züge) und Anteil des Paares y → q an dieser Information.
- K5: Verhältnis Grenz-Information zu Wortinnen-Information.
- K6: Anreicherungsverhältnis beobachtet / Positions-Shuffle-Mittel (20 Züge) für den Hapax-Anteil (Hapax = Typ mit einem Vorkommen in der Stichprobe) an Absatzanfang, Zeilenanfang, Zeilenende, Zeilenmitte (nur P-Loci).

## 4. Entscheidungsregeln
- R1: G1 > 0 und das Bootstrap-Intervall schließt 0 aus.
- R2: E1 in [0,5; 1,5].
- R3: G4 < 0 und share4 in [0,15; 0,65].
- R4: Überschuss K4 > 0 mit Intervall ohne 0, und Anteil y → q mindestens 0,20.
- R5: K6: Absatzanfang > 2, Zeilenanfang > 1, Zeilenende > 1, Zeilenmitte < 1 (Punktschätzung).
- R6: Teilmengen A gegen B und H1 gegen H2 unterscheiden sich in einer Kennzahl, wenn das Bootstrap-Intervall der Differenz 0 ausschließt.
- Lesart: Ein Befund gilt als repliziert, wenn seine Regel in allen vier Teilmengen erfüllt ist. Registerurteil: unentschieden.

## 5. Vorhersage (vor der Messung)
R1, R2, R4 und R5 sind in allen vier Teilmengen erfüllt; R3 im Anteil share4 schwankt und fällt in mindestens einer Teilmenge aus dem Bereich; A und B unterscheiden sich in mindestens einer Kennzahl. Vertrauen niedrig.

## 6. Grenzen
Kleine Teilmengen; Bootstrap über Folios nimmt Unabhängigkeit der Folios an (Themen innerhalb eines Folios bleiben zusammen, das ist gewollt); Hand 1/2 überlappen mit A/B; Intervalle bei 40 Zügen grob; Regelgrenzen gesetzt, nicht getunt; Absatz- und Zeilenzuordnung nach Konsens-Export.

# Generator mit Zeilenwortvorrat und abschnittsabhängiger Kopplung (Design, vor der Messung festgelegt)

Stand 26.11.2026 · eine Messung, Seeds fest (siehe Skript) · Konsens-Export 9.16.0, Strom B · Registerurteil: unentschieden

## 1. Frage
Erzeugt ein Modell ohne Klartext, aus einer Wortform-Quelle je Abschnitt, einem Zeilenwortvorrat und Übergängen vom Wortende zum nächsten Wortanfang, zugleich die sechs Kennzahlen des Modellvergleichs und die Wortfolge-Statistik des Manuskripts? Muss die Kopplung dafür je Abschnitt verschieden sein?

## 2. Stellung dieses Tests
Der Aufbau des Modells ist durch die früheren Befunde (Weg 1 bis 7 und die Folgeläufe) auf demselben Korpus begründet. Alle Parameter werden aber nur auf Kalibrierungs-Folios geschätzt und auf zurückgehaltenen Folios gemessen. Eine unabhängige Prüfung der Modellidee ist das nicht.

## 3. Daten
- Zeilen: alle Token eines Locus. Abschnitt = `subject` der Folio-Metadaten, in sechs Gruppen: herbal; biological; text (`unknown (text only)`); pharmaceutical; astro (cosmological, astronomical, zodiac, stars); unlabelled (keine Angabe).
- Aufteilung: Innerhalb jeder Gruppe die Folios in Stromreihenfolge abwechselnd: gerade Positionen (0, 2, …) Kalibrierung, ungerade Test.
- Das Modell erzeugt für den Testteil dieselbe Zeilenfolge mit denselben Abschnitten und Zeilenlängen.

## 4. Modell
Code: `generator.py` (SHA-256 `eca7506077caf3fff1e0ab3760995d49ea5a5ccb50fc1e26153359b102a0cac7`), vor dem Einfrieren auf synthetischen Daten mit bekannter Kopplung geprüft. Glyph-Einheiten wie im Projekt; `f` = erste, `l` = letzte Einheit eines Worts.
- Wortform-Quelle: Glyph-Markov-Kette zweiter Ordnung je Abschnitt (Klasse `Chain` aus `mechanism_test`), Ersatz: Kette aller Abschnitte, falls der Abschnitt kein Wort mit dem Anfang `f` kennt.
- Wortanfang: am Zeilenanfang aus der Zeilenanfangs-Verteilung des Abschnitts, sonst Randverteilung des Abschnitts mal Lift(l, f).
- Zeilenwortvorrat: mit Wahrscheinlichkeit ρ wird ein früheres Wort derselben Zeile wiederholt, gewichtet mit dem Lift. ρ ist der einzige kalibrierte Parameter je Modell: Bisektion, bis der Anteil der Token, die schon früher in derselben Zeile standen, den Wert der Kalibrierungs-Folios trifft.
- Glättung aller Rückfallstufen mit Gewicht 20 (gesetzt, nicht getunt).
Vier verschachtelte Modelle: **M0** ohne Zeilenwortvorrat (ρ = 0) und ohne Kopplung; **M1** mit Zeilenwortvorrat; **M2** zusätzlich eine Lift-Tabelle für alle Abschnitte; **M3** zusätzlich eine Lift-Tabelle je Abschnitt (Rückfall auf die gemeinsame). M2 und M3 haben dieselben Randverteilungen und Wortketten je Abschnitt und unterscheiden sich nur in der Kopplung.

## 5. Kennzahlen (auf dem Testteil, Manuskript und jeder Modelllauf gleich berechnet)
Entscheidend (12):
- Sechs Kennzahlen (`naibbe_cipher_test/metrics.py`, gleiche Tokenzahl): H1, H2, posMI, zipf_alpha, hapax_share, mean_len.
- Wortfolge: G1, near10, G3, G4 (`copy_mechanism_test`, 10 Shuffles); I_excess und yq_share (`replication_a_b`).
Abschnitte (Frage zur Kopplung): I_excess und yq_share je für biological und herbal (4 Zellen).
Deskriptiv ohne Regel: E1, share4, Hapax-Anreicherung an Zeilenanfang, Zeilenende, Zeilenmitte und Absatzanfang; dieselben Kennzahlen auf dem Kalibrierungsteil des Manuskripts als Anhaltspunkt, wie stark sich zwei Manuskript-Hälften unterscheiden.

## 6. Entscheidungsregeln
- Je Modell 100 Läufe (Seeds 1000 bis 1099). Eine Kennzahl ist **reproduziert**, wenn der Testwert des Manuskripts im Band 2,5 bis 97,5 % der Läufe liegt.
- Urteil je Modell über die 12 entscheidenden Kennzahlen: „erklärt“ bei 12, „teilweise“ ab 6, sonst „nicht“.
- Abschnittsfrage: „Abschnittsabhängige Kopplung nötig und ausreichend für y → q“, wenn M3 yq_share in biological **und** herbal reproduziert und M2 in mindestens einem der beiden nicht. Zusätzlich: „Abschnittskopplung verbessert“, wenn der mittlere absolute Fehler (|Manuskript − Modellmittel|) über die 4 Zellen bei M3 kleiner ist als bei M2.
- Registerurteil: unentschieden.

## 7. Vorhersage (vor der Messung, Vertrauen niedrig)
1. M0 reproduziert keine der sechs Wortfolge-Kennzahlen.
2. M1 reproduziert G1, aber nicht I_excess.
3. M3 reproduziert I_excess, M2 nicht.
4. M3 reproduziert yq_share in biological und herbal, M2 in mindestens einem nicht.
5. Kein Modell reproduziert G3 und G4 zugleich.
6. Kein Modell reproduziert mehr als 3 der sechs Kennzahlen.
7. Kein Modell erklärt (12 von 12); das beste erreicht höchstens 6.
8. Die Abschnittskopplung verbessert den mittleren Fehler der 4 Zellen.

## 8. Grenzen
- Das Band misst nur die Zufallsstreuung des Modells. Die Stichprobenunsicherheit des Manuskript-Testteils (Folio-Auswahl) geht nicht ein; „nicht reproduziert“ ist deshalb streng, bei kleinen Abweichungen mit dem Abstand zur zweiten Manuskript-Hälfte zu lesen.
- Eine Aufteilung, ein Strom. Abschnitt fällt mit Lage, Hand und Sprache zusammen.
- Der Zeilenwortvorrat ist die einfachste Form (Wiederholung eines früheren Worts); keine Folio-Ebene, keine Zeilenend-Regel, keine Abhängigkeit über mehr als ein Nachbarwort.
- Die Lift-Tabellen kleiner Abschnitte sind dünn und stark zur gemeinsamen Tabelle zurückgezogen.
- Beim Zusammensetzen eines Worts kann die erste Einheit mit der zweiten zu einer längeren Glyph-Einheit verschmelzen.
- Mehrfachvergleiche ohne Korrektur.

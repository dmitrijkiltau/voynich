# Weg 1: Erklären Kopf-Token (Labels, Absatzanfänge) den Hapax-Überschuss?

Stand 23.11.2026 · Datenbasis: Export 9.16.0 · Skripte: `weg1_head_removal.py`, `explore_edges.py`, `edge_natural.py` (Ergebnisse als `*_result.json`)

## Eindeutige Befunde

**B1 (vorab festgelegt): Das Herausnehmen der Kopf-Token schließt die Lücke zu natürlichen Texten nicht.**

| Strom B (Konsens-Export, 38.476 Token, wie im Gleichgroßen-Test) | Hapax-Anteil (30.000 Token) | α |
|---|---|---|
| Gesamtstrom | 0,6765 | 1,005 |
| ohne 713 Absatzanfänge | 0,6764 | 1,014 |
| Zufallsentfernung von 713 Token (500 Züge): Median, 95-%-Band | 0,6791 (0,6773 bis 0,6811) | 1,003 (1,001 bis 1,005) |
| höchster natürlicher Text im Gleichgroßen-Test (Greek) | 0,645 | – |

- Die Lücke zu 0,645 beträgt 0,0315. Das Herausnehmen schließt davon 0,0001 (0,3 %).
- Gegenüber Zufallsentfernung liegt der Wert 0,0027 niedriger. Regel D1 ist damit formal erfüllt, Regel D2 (≤ 0,645) nicht. Der Effekt ist praktisch ohne Gewicht.
- Das Nullmodell liegt über dem Gesamtstrom, weil nach dem Entfernen später im Manuskript liegende Token ins 30.000-Fenster rücken. Der Vergleich mit dem Nullmodell ist deshalb der richtige, nicht der mit dem Gesamtstrom.
- Bei 10.000 Token (Median der drei Kacheln) sinkt der Wert von 0,682 auf 0,677; ein Nullmodell habe ich dort nicht gerechnet. Bei dieser Größe liegt das Manuskript ohnehin schon im natürlichen Bereich (bis 0,702, Vergil), die Lücke besteht nur bei 30.000 Token.
- Strom A (Lesebasis, sichere Token, mit Labels, 1.033 Kopf-Token): 0,6619 gegen 0,6561, Zufallsentfernung 0,6615. Auch hier bleibt der Wert über 0,645. Absolute Werte von A sind mit den eingefrorenen natürlichen Werten nicht vergleichbar (andere Basis).

**B2: Der Überschuss liegt im Fließtext, nicht in einem getrennten Namensstrom.** Folge von B1: Ein Mischmodell aus Fließtext und separatem Kopf-/Namens-Strom erklärt die Lücke nicht.

**B3 (explorativ, nach Sicht der B1-Zahlen): Hapaxe sind über die Zeilenposition ungleich verteilt.** Anteil der Token, deren Typ im ganzen Strom nur einmal vorkommt (Strom B, P-Loci), gegen Positions-Shuffle derselben Token (200 Mischungen):

| Position | n | beobachtet | Shuffle-Band 2,5 bis 97,5 % |
|---|---|---|---|
| Absatzanfang | 713 | 0,453 | 0,098 bis 0,149 |
| erstes Token der Zeile | 3.194 | 0,162 | 0,115 bis 0,136 |
| letztes Token der Zeile | 3.903 | 0,195 | 0,116 bis 0,134 |
| Zeilenmitte | 25.732 | 0,099 | 0,122 bis 0,126 |

- Die Zeilenmitte ist an Hapaxen verarmt, beide Zeilenränder sind angereichert (Faktor 1,3 und 1,6 gegenüber dem Shuffle-Mittel).
- Entfernt man Absatzanfänge und beide Zeilenränder (7.810 Token, 20 %), sinkt der Hapax-Anteil auf 0,6667 (Zufallsentfernung: Median 0,6768, Band 0,6715 bis 0,6817). α steigt auf 1,050 (Zufall: 1,004, Band 0,998 bis 1,009). Der Wert bleibt über 0,645.
- Auch die reine Zeilenmitte erreicht also den natürlichen Bereich nicht.

**B4 (explorativ): Die Anreicherung am Zeilenende ist nicht Voynich-spezifisch, die am Zeilenanfang bisher schon.** Verhältnis beobachtet zu Shuffle-Mittel in Versen mit echten Zeilenumbrüchen:

| Text | Zeilenanfang | Zeilenende |
|---|---|---|
| Manuskript (Bandmitte des Shuffles als Nenner) | 1,29 | 1,56 |
| Dante, Commedia (96.601 Token) | 0,73 | 2,62 (Reim) |
| Macer Floridus (13.967 Token) | 0,87 | 1,15 |

## Einschränkungen (kritisch gelesen)

- Nur ein Manuskriptfenster bei 30.000 Token; die natürlichen Werte (0,645 Greek, 0,635 Dante) stammen aus dem eingefrorenen Gleichgroßen-Test, ich habe sie nicht neu berechnet.
- B3 und B4 sind nachträglich entstanden und nicht eingefroren; es gibt keine Korrektur für mehrfache Vergleiche. Sie sind Hinweise, keine Tests.
- B4 vergleicht mit nur zwei Verstexten. Dort sind Zeilenumbrüche metrisch und gereimt, im Manuskript sind sie Schreibumbrüche. Ein Prosatext mit Schreibzeilen fehlt in den Referenzkorpora. Für die Verstexte habe ich eine eigene einfache Tokenisierung verwendet, daher nur Verhältnisse, keine absoluten Raten.
- Das Manuskript mischt Themen und Sprachen A und B in Dateireihenfolge (siehe Gleichgroßen-Test, Abschnitt 6).
- Nicht getestet: ob der Kopf-Token von der Abbildung abhängt. Dafür fehlen Bildmerkmale der Pflanzen in den lokalen Daten.
- Baseline-Kontrolle: Gesamtstrom B reproduziert die eingefrorenen Werte (0,677 und 1,005, 38.476 Token, 713 Absatzanfänge); der Namenstest reproduziert 29,1 %, 40,4 % und 21,4 % gegen 10,3 %.

## Folgerung für das weitere Vorgehen

Der Hapax-Überschuss ist kein Randeffekt von Namen. Das spricht dafür, als Nächstes die Wort-Codebuch-Hypothese (Weg 2) oder die Zeilenstruktur als eigene Erzeugungsebene zu testen.

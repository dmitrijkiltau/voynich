# Weg 2: Wortebenen-Invarianten gegen die Wort-Codebuch-Hypothese

Stand 23.11.2026 · Design vorab festgelegt (SHA-256 `e33a2c15423aa9681508146fbe986dbc510459202878fc7d306266bbcc8515a9`), eine Messung · Skript `run_test.py`, Ergebnis `result.json`

## Frage
Wenn jedes Manuskriptwort das Codewort genau eines Klartextworts wäre (bijektiv), blieben Wortidentität und Wortfolge des Klartexts erhalten. Das Manuskript müsste dann bei solchen Kennzahlen im Bereich irgendeines natürlichen Textes liegen. Geprüft gegen die 13 Referenztexte des Gleichgroßen-Tests, 30.000 Token.

## Eindeutige Befunde

**B1: Unmittelbare Wiederholungen gleicher Wörter sind im Manuskript über dem Zufall, in allen 13 natürlichen Texten darunter.**
Die Kennzahl G1 ist der Anteil unmittelbar wiederholter Token minus dem Mittel über 10 Shuffles desselben Fensters.

| | Wert |
|---|---|
| Manuskript (30.000 Token) | +0,0083 (Überlappungsfenster +0,0079 bis +0,0083) |
| Natürliche Texte | −0,0179 (Hawaiisch) bis −0,0005 (Mishna), alle negativ |

- Roh-Anteil unmittelbarer Wiederholungen: Manuskript 0,0117 gegen natürlich 0,0000 bis 0,0048 (Hawaiisch).
- 352 Wiederholungen im Fenster, nur 12 über Locus-Grenzen, 150 verschiedene Typen, vor allem häufige: `daiin` 23, `chol` 22, `ol` 14, `dy` 12, `qokedy` 12, `shedy` 10, `chedy` 10.
- Das ist also kein Grenzartefakt zwischen Zeilen.
- Trennschärfe: Das gemischte Manuskript liegt mit Lücke 0 selbst außerhalb des natürlichen Bereichs, die Kennzahl unterscheidet also. Für die Rohrate allein (M1) gilt das nicht: Naibbe und gemischtes Manuskript liegen innerhalb des natürlichen Bereichs.
- Lesart nach Design: Ein bijektives Wortcodebuch über einem dieser 13 Texte erklärt das Wiederholungsmuster nicht.

**B2: Die Wirkung der Wortfolge auf die Zahl verschiedener Paare ist im Manuskript schwächer als in allen 13 Texten, aber knapp.**
G3 (verschiedene Paare, Fenster minus Shuffle): Manuskript −0,0470 (Überlappungsfenster −0,0500 bis −0,0455), natürlich −0,2711 bis −0,0497 (Vergil). Abstand zur Grenze 0,0027, die Sensitivität berührt die Grenze. Nur ein Hinweis.

**B3: Weitere Kennzahlen liegen im natürlichen Bereich.**

| Kennzahl | Manuskript | natürlich (min bis max) |
|---|---|---|
| Rückkehr innerhalb 10 Positionen (M2) | 0,0848 | 0,0208 bis 0,2316 |
| verschiedene Paare / Paare (M3) | 0,8612 | 0,2657 bis 0,9313 |
| H(w \| Vorgänger) in bit (M4) | 4,2195 | 2,7410 bis 4,2890 |
| Heaps-Steigung (M5) | 0,7443 | 0,5543 bis 0,8058 |
| Wortfolge-Effekt auf M4 (G4) | −0,1627 | −1,3270 bis −0,1172 |

- M4 liegt nahe der Obergrenze, G4 am schwachen Ende (nur Vergil schwächer).
- Zusammen mit B2: Die Wortfolge trägt im Manuskript auffallend wenig Information, ohne dass ein einzelner Wert den natürlichen Bereich klar verlässt.

**B4: Kontrolle gegen den Gleichgroßen-Test.** Hapax-Anteil 0,6765 und α 1,005 im Fenster, wie eingefroren (0,677 und 1,005).

## Vorhersage-Prüfung
Vorhergesagt: M1 über dem natürlichen Maximum (eingetreten), G3 und G4 am unteren Rand oder darunter (eingetreten, G3 knapp), übrige Kennzahlen innen (eingetreten).

## Einschränkungen
- Ein Manuskriptfenster, 13 Texte als Bequemlichkeitssatz, Dateireihenfolge mischt Themen und Sprachen A und B.
- Für M2 und M5 habe ich die Shuffle-Kontrolle nicht berechnet. Ihre Trennschärfe stützt sich nur auf Naibbe (innen), sie gelten daher als nicht trennscharf. Das weicht von der Design-Idee ab, ändert aber keine Entscheidung.
- Nicht-bijektive Codes (Homophone, Varianten, Auslassungen, Silben- oder Buchstabentoken) sind nicht getestet. Homophone würden unmittelbare Wiederholungen eher senken. Mehr Wiederholungen passen eher zu Kopiermechanismen oder zu Token, die kleinere Einheiten als Wörter kodieren; das ist eine Hypothese, kein Befund.
- Die Referenztexte haben keine markierten Zeilenumbrüche im Strom, das Manuskript ebenso.

## Folgerung
Wortidentität und Wortfolge sprechen nicht für ein bijektives Wort-Codebuch über natürlichem Text. Offen bleibt, ob eine Codierung unterhalb der Wortebene (Silben oder Buchstaben, wie die Naibbe-Familie) oder ein Kopiermechanismus die Wiederholungen erklärt. Dein `mechanism_test` hat Kopier- und Mutationsmodelle schon gegen Hapax-Anteil und α geprüft, aber nicht gegen G1.

## Korrektur nach Weg 3 (23.11.2026)
B1 bleibt als Vergleich mit dem Fenster-Shuffle richtig. Seine Deutung als Kopier- oder Echo-Effekt ist durch Weg 3 überholt: Mischen innerhalb der Zeile erzeugt dieselbe Wiederholungsrate (0,0108 gegen 0,0116), und echte Echo- oder Kopiermodelle erzeugen die Paar-Struktur nicht. Die Überschuss-Wiederholung entsteht, weil Wörter innerhalb einer Zeile mehrfach vorkommen. Die Folgerung zu Kopiermechanismen oben gilt nicht mehr (siehe `copy_mechanism_befunde.md`).

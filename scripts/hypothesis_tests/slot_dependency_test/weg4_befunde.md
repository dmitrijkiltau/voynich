# Weg 4: Abhängigkeit zwischen benachbarten Wörtern auf Slot-Ebene

Stand 23.11.2026 · Design vorab festgelegt (SHA-256 `4904465cb9d4e2add05f5bdc0fee387b36ee970500fd03a0e4dd5f3800510e40`), eine eingefrorene Messung · Skripte `run_weg4.py`, `posthoc_boundary.py`, Ergebnisse `result.json`, `posthoc_boundary_result.json`

## Aufbau
Strom B, nur Paare innerhalb einer Zeile (4.397 Zeilen mit mindestens 2 Token, 33.444 Paare). Einheiten: Glyph-Einheiten des Toolkits. Gegenseitige Information I (Plug-in) zwischen erster (f) oder letzter (l) Einheit zweier aufeinanderfolgender Wörter. Nullmodell: Shuffle innerhalb der Zeile, 200 Züge. Teilmenge R: beide Wörter Typen mit höchstens 10 Vorkommen (Formelfilter).

## Eindeutige Befunde

**B1 (eingefroren): Die Restabhängigkeit läuft über das Wortende des einen und den Wortanfang des nächsten Wortes.**

| Paarung | I beobachtet | Null (Mittel) | Überschuss | z | Teilmenge R: Überschuss (z) |
|---|---|---|---|---|---|
| letzte → erste (l1, f2) | 0,1994 | 0,0230 | +0,1763 | 160 | +0,1273 (21,2) |
| erste → erste (f1, f2) | 0,0991 | 0,0430 | +0,0562 | 40 | +0,0395 (5,0) |
| letzte → letzte (l1, l2) | 0,0324 | 0,0215 | +0,0110 | 11 | +0,0378 (6,6) |
| erste → letzte (f1, l2) | 0,0249 | 0,0233 | +0,0016 | 1,5 (nicht signifikant) | +0,0138 (2,1, knapp) |

- R1 ist für drei der vier Paarungen erfüllt. R2 (Bestand auf seltenen Wörtern) gilt für (l1, f2), (f1, f2) und (l1, l2); (f1, l2) liegt dort genau an der Schwelle.
- Die Abhängigkeit ist also nicht nur ein Effekt fester Wortpaare. Vorhersage-Prüfung: eingetroffen.

**B2 (nachträglich): Ein großer Teil von (l1, f2) kommt aus einem Paar.** Beiträge zur gesamten Information von 0,1994 bit:
- `y → q`: 0,0874 bit (3.510 beobachtet, 1.970 erwartet), also 44 %.
- Danach `r → a` (583 gegen 200), `y → l`, `aiin → o`, `r → aiin`, `s → aiin`.
- Unterdrückt: `y → ch` (1.750 gegen 2.380), `y → sh`, `y → o`, `r → q`.

**B3 (nachträglich): Das Verhältnis Wortgrenze zu Wortinneres liegt im natürlichen Bereich.**
Rohe Information über die Wortgrenze (l1, f2) geteilt durch die Information benachbarter Einheiten im Wort:

| Text | Grenze | Wortinneres | Verhältnis |
|---|---|---|---|
| Manuskript | 0,1994 | 1,3808 | 0,144 |
| 13 natürliche Texte | | | 0,038 (Gesta) bis 0,343 (Onkelos) |
| Naibbe-Chiffretext | 0,0098 | 1,5716 | 0,006 |

- Der absolute Überschuss (0,176 bit) liegt über allen 13 Texten (0,016 bis 0,135), aber im Verhältnis zur starken Bindung im Wortinneren (Slot-Grammatik) ist das Manuskript unauffällig (Dante 0,132, Judeo-Arabisch 0,146).
- Wären die Leerzeichen willkürlich in einen durchgehenden Glyphenstrom gesetzt, läge das Verhältnis nahe 1. Mit 0,144 sind die Wortgrenzen real.

## Einschränkungen
- Ein Strom, Zeilen sind Schreibzeilen. B2 und B3 sind nach Sicht der eingefrorenen Ergebnisse entstanden, ohne Korrektur für mehrfache Vergleiche.
- Referenztexte: Zeichen statt Glyph-Einheiten, Pseudo-Zeilen aus 8 Token (Dante echte Verszeilen). Alphabete unterscheiden sich, Rohwerte sind nur Kontext, das Verhältnis in B3 ist die vergleichbarere Größe.
- Plug-in-Information ist verzerrt; in der Null gleichartig, der Überschuss ist die Aussage. In B3 sind Rohwerte ohne Null verglichen.
- Der Formelfilter (≤ 10 Vorkommen) ist gesetzt, nicht getunt. Auch seltene Wörter können Teil einer Formel sein, wenn Teile gleich enden oder anfangen.
- Kein Befund über Bedeutung: Die Abhängigkeit ist mit morphologischer oder phonotaktischer Verknüpfung vereinbar, aber auch mit einer Regel, die ein Chiffrierer oder Schreiber gesetzt hat.

## Korrektur nach Weg 6 (23.11.2026)
B2 gilt nur für Sprache B und Schreiberhand 2. Getrennt gemessen (Weg 6, je 11.000 bzw. 7.000 Token) beträgt der Anteil von `y → q` an der Information (l1, f2): Sprache A 0,18, Sprache B 0,41, Hand 1 0,16, Hand 2 0,37. Die Zahl 44 % oben spiegelt den größeren B-Anteil im gemischten Strom und ist keine allgemeine Eigenschaft des Manuskripts. Die Slot-Abhängigkeit selbst (Überschuss über Zeilen-Shuffle > 0) besteht in allen vier Teilmengen, ist aber in A und Hand 1 etwa halb so groß (0,10 bis 0,11 gegen 0,23). B3: Das Verhältnis Grenze zu Wortinneres liegt in A bei 0,122 und in B bei 0,174, beide innerhalb des natürlichen Bereichs von oben (0,038 bis 0,343); die kleineren Stichproben machen den Vergleich mit 0,144 nur grob. Sprache und Hand lassen sich wegen der Überlappung nicht trennen.

**Weiter eingeschränkt nach Weg 7 (24.11.2026):** Der hohe `y → q`-Anteil hängt am Abschnitt, nicht an Sprache oder Hand. Biologie-Seiten (B, Hand 2): 0,44; Kräuterseiten in B: 0,15 (Hand 2: 0,12) und in A: 0,14, also bei Kräuterseiten kein Unterschied zwischen den Sprachen (Differenz −0,010, Intervall −0,091 bis +0,053, N = 3.400). Auch der Anteil `q`-anlautender Wörter und die Kopplung nach `y` (log2 RR 2,80 gegen 1,24) unterscheiden sich innerhalb von B/Hand 2 zwischen Biologie und Kräutern. Die 44 % in B2 stammen damit aus einem Mix, in dem Biologie-Seiten einen großen Teil ausmachen.

## Folgerung
Zeilenlexikon (Weg 3) und eine Slot-Abhängigkeit zwischen Wortende und Folgewort-Anfang, vor allem `y → q` (abschnittsabhängig: stark auf Biologie-Seiten, schwach auf Kräuterseiten beider Sprachen, siehe Korrekturen), sind die beiden messbaren Quellen der Wortfolge-Struktur. Ein Erzeugungsmodell müsste beides leisten. Nächster Schritt: ein Modell mit Zeilen-Lexikon und einer Übergangsmatrix (letzte → erste Einheit) gegen die Kennzahlen aus Weg 2 und 3 testen.

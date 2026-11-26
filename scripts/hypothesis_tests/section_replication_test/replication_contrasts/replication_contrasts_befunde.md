# Replikation mit Differenzen statt Quotienten: Zeilenanteil und Rest

Stand 25.11.2026 · eine Messung · Design eingefroren (`DESIGN.md`, SHA-256 `00b1d64d86093d85e9c1e7f23ef972975fb55ce63009f327d057bdac8848d0b2`, in `design.sha256`) · Konsens-Export 9.16.0, Strom B · Skripte `run_test.py`, `expect.py`, Ergebnis `result.json` · Registerurteil: **unentschieden**

**Nach Sicht der Ergebnisse aus `replication_intervals` entworfen, auf denselben Daten. Keine unabhängige Bestätigung; die Grade von R2 und R3 werden nicht angehoben.**

## 1. Kurzfassung

- Ein großer Teil der Intervallbreite war Rauschen aus dem Mittel über 5 Shuffles. Mit exakten Erwartungswerten (Wiederholungen) und 100 Shuffles (Entropie) schrumpft der Standardfehler von E1 von 0,17 / 0,18 / 0,22 / 0,25 auf 0,095 / 0,12 / 0,11 / 0,16 (A, B, H1, H2), der von share4 von 0,11 / 0,06 / 0,18 / 0,06 auf 0,055 / 0,037 / 0,083 / 0,039.
- Der Zeilenwortvorrat erzeugt Wiederholungen (N1) und erklärt einen Teil der Wortfolge (N3, in A eingeschränkt); ein Teil der Wortfolge bleibt nach dem Mischen innerhalb der Zeile (N4, in allen vier stark).
- **Neu (Hinweis):** In A und H1 bleibt auch bei den Wiederholungen ein Rest jenseits des Zeilenwortvorrats (RS_r, etwa 33 % bzw. 43 % des Überschusses), Intervall ohne 0, aber knapp. In B und H2 ist kein Rest belegt (0 % bzw. −6 %). A und H1 überlappen stark, das ist eine Beobachtung, nicht zwei.
- 19 von 20 Zellen sind brauchbar (nicht: LP_h in A).

## 2. Ergebnisse (Punktwert [Intervall 95 %], d = 20 % der Folios, 200 Züge)

| Größe | A | B | H1 | H2 |
|---|---|---|---|---|
| LP_r (Zeilenanteil, ×1000) | 4,51 [3,65; 5,38] | 7,24 [5,63; 8,85] | 3,77 [2,61; 4,93] | 7,49 [5,37; 9,61] |
| RS_r (Rest, ×1000) | 2,23 [0,41; 4,05] | 0,01 [−1,71; 1,73] | 2,80 [0,28; 5,32] | −0,39 [−2,41; 1,63] |
| D_r (×1000) | 2,28 [0,40; 4,16] | 7,24 [4,41; 10,06] | 0,97 [−1,44; 3,39] | 7,88 [4,48; 11,29] |
| LP_h (bit) | −0,0324 [−0,0399; −0,0249] (nicht brauchbar) | −0,0587 [−0,0750; −0,0423] | −0,0227 [−0,0313; −0,0140] | −0,0456 [−0,0644; −0,0268] |
| RS_h (bit) | −0,0385 [−0,0517; −0,0253] | −0,1137 [−0,1382; −0,0893] | −0,0333 [−0,0498; −0,0168] | −0,0925 [−0,1210; −0,0641] |
| E1 (deskriptiv) | 0,67 [0,48; 0,85] | 1,00 [0,76; 1,24] | 0,57 [0,35; 0,79] | 1,06 [0,74; 1,37] |
| share4 (deskriptiv) | 0,46 [0,35; 0,57] | 0,34 [0,27; 0,41] | 0,41 [0,24; 0,57] | 0,33 [0,25; 0,41] |

Grade (stark / schwach / nein):

| Regel | A | B | H1 | H2 |
|---|---|---|---|---|
| N1 LP_r > 0 | stark | stark | stark | stark |
| N2 D_r > 0 | stark (am Rand, siehe 4) | stark | schwach | stark |
| N3 LP_h < 0 | schwach (nicht brauchbar; d = 10 %: stark) | stark | stark | stark |
| N4 RS_h < 0 | stark | stark | stark | stark |

Alle übrigen Grade sind im Robustheitslauf (d = 10 %) gleich. Volle Teilmengen (deskriptiv, B 23.966 und H2 9.913 Token): gleiche Grade, außer N4 in B (schwach, weil RS_h dort die Brauchbarkeit verfehlt; das Intervall schließt 0 aus). RS_r bleibt auf den vollen Teilmengen und bei d = 10 % in A und H1 ohne 0, in B und H2 mit 0.

## 3. Vorhersage gegen Messung

1. N1 überall stark: eingetroffen.
2. N2 in A und H1 nicht stark: **nicht eingetroffen** für A (stark), eingetroffen für H1.
3. N3 überall stark: **nicht eingetroffen** (A schwach, Zelle nicht brauchbar).
4. N4 überall stark: eingetroffen.
5. RS_r schließt überall 0 ein: **nicht eingetroffen** (A und H1 nicht).
6. E1 mit exakten Erwartungswerten weicht um weniger als ein früheres se ab: eingetroffen.
7. Mindestens 18 von 20 Zellen brauchbar: eingetroffen (19).

Vier von sieben Teilen eingetroffen.

## 4. Kritische Prüfung

- **Der Grad von N2 in A hängt an der Formulierung.** D_r > 0 ist dieselbe Aussage wie E1 > 0,5, aber das E1-Intervall derselben Daten reicht bis 0,48. Normalintervalle für Quotient und Differenz fallen am Rand verschieden aus. Das ist keine belastbare Verschärfung gegenüber R2.
- **R2 und R3 bleiben, wie in `replication_intervals`.** Deskriptiv und ohne Regel: share4 liegt mit den schmaleren Intervallen jetzt in allen vier Teilmengen ganz in [0,15; 0,65]; E1 reicht in A und H1 weiter unter 0,5.
- **Rest der Wiederholungen:** untere Grenzen 0,0004 (A) und 0,0003 (H1), vier Teilmengen ohne Korrektur für Mehrfachvergleiche, Regel dafür war keine festgelegt. Ein Hinweis, kein Befund. Woraus der Rest besteht (Echo, lokale Kopie, Wortpaare, Position in der Zeile), ist nicht untersucht.
- Frühere Aussage, die damit einzugrenzen ist: In `copy_mechanism_test` reproduzierte das Mischen innerhalb der Zeile die Wiederholungsrate (0,0108 [0,0085; 0,0119] gegen 0,0116). Das war ein gemischter Strom (Token 15.000 bis 29.999) mit einer Shuffle-Band-Prüfung; es gilt dort, aber nicht nachweislich für A und Hand 1 allein.
- LP_h in A verfehlt die Brauchbarkeit, weil die Entropie von der Größe abhängt (Mittel der Züge −0,027 gegen Punktwert −0,032).
- Grenzen wie in `replication_intervals`: Jackknife-Näherung, Folios nicht streng austauschbar, Hand 1 und Sprache A überlappen, Regeln nachträglich formuliert.
- Ablauf: Der erste Startversuch brach vor Beginn ab, weil der Ordner für die Protokolldatei fehlte; es entstand kein Ergebnis. Design und Skripte blieben unverändert, der zweite Start ist die Messung.

## 5. Korrekturen an früheren Befunden

- **`copy_mechanism_befunde.md`:** B2 („Die unmittelbaren Wiederholungen entstehen auf Zeilenebene“) ist für Sprache B und Hand 2 gedeckt; für Sprache A und Hand 1 gibt es einen Hinweis auf einen zusätzlichen Rest. Absatz „Einschränkung nach der Differenzen-Messung“ wurde dort angehängt.
- Alle anderen Befunde bleiben unverändert.

## 6. Dateien

`DESIGN.md`, `design.sha256`, `run_test.py`, `expect.py`, `result.json`, `replication_contrasts_befunde.md`

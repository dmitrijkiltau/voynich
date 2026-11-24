# Replikation mit gültigen Intervallen: Delete-d-Jackknife statt Folio-Bootstrap

Stand 24.11.2026 · eine Messung · Design eingefroren (`DESIGN.md`, SHA-256 `42791b0cd1b75bc323bc445a38b0ea59b52154aa1d4783bdc4121ec766e98ee6`, in `design.sha256`) · Konsens-Export 9.16.0, Strom B · Skript `run_test.py`, Ergebnis `result.json` · Registerurteil: **unentschieden**

## 1. Kurzfassung

- Die Punktwerte aus `replication_a_b` stimmen exakt (der Lauf bricht sonst ab); neu ist nur die Unsicherheit. Die Ursache des unbrauchbaren Bootstraps ist bestätigt: Doppelte Folios verschieben die Kennzahlen systematisch (altes Bootstrap-Mittel von E1 in A: 6,9 gegen Punktwert 0,725; Jackknife-Mittel: 0,685).
- 43 von 44 Zellen (Kennzahl × Teilmenge) sind brauchbar. Die eine Ausnahme ist G4 in A (Verzerrung 0,0094 gegen se 0,0091, knapp). Alle Grade sind gegen d = 10 % statt 20 % stabil.
- **Stark in allen vier Teilmengen** (A, B, Hand 1, Hand 2): R1 (G1 > 0, Intervalle 0,003 bis 0,010) und R5 (Hapax-Anreicherung an Absatzanfang, Zeilenanfang und Zeilenende über, in der Zeilenmitte unter dem Shuffle; alle Intervalle auf der richtigen Seite).
- **Nur teilweise stark:** R2 (Anteil des Zeilen-Shuffles an den Wiederholungen, E1 in [0,5; 1,5]) ist nur in B stark; in A, H1 und H2 liegt der Punktwert im Bereich, das Intervall reicht darüber hinaus (A [0,39; 1,06], H1 [0,16; 1,04], H2 [0,69; 1,68]). R3 (G4 < 0 und share4 in [0,15; 0,65]) ist in B und H2 stark, in A und H1 schwach (share4: A [0,28; 0,70], H1 [0,11; 0,81]). G4 < 0 selbst hält in allen vier Teilmengen (obere Grenzen −0,138 bis −0,033; in A mit der genannten Einschränkung).
- **R4:** I_excess > 0 ist überall stark (untere Grenzen 0,086 bis 0,203). Der y → q-Anteil ≥ 0,20 gilt nur in B und H2 (Intervalle [0,34; 0,48] und [0,26; 0,48]), in A (0,181) und H1 (0,159) nicht. R4 bleibt damit nicht repliziert, wie in Weg 6.
- **R6:** A und B unterscheiden sich in I_excess (−0,123 [−0,157; −0,089]), y → q-Anteil (−0,230 [−0,313; −0,147]) und Grenz-/Innen-Verhältnis (−0,052 [−0,081; −0,023]); H1 und H2 ebenso, dazu in G4 (0,085 [0,035; 0,135]). Kein Unterschied belegt in G1, E1, share4 und den vier Hapax-Anreicherungen. Wegen Weg 7 sind die Unterschiede dem Abschnittsmix zuzuschreiben, nicht Sprache oder Hand.

## 2. Ergebnisse (Punktwert [Jackknife-Intervall 95 %], d = 20 % der Folios, 200 Züge)

| Kennzahl | A (112 Folios, d 22) | B (51, d 10) | H1 (84, d 17) | H2 (37, d 7) |
|---|---|---|---|---|
| G1 | 0,006 [0,004; 0,009] | 0,006 [0,004; 0,009] | 0,006 [0,003; 0,010] | 0,007 [0,004; 0,010] |
| E1 | 0,725 [0,392; 1,058] | 1,051 [0,709; 1,393] | 0,596 [0,158; 1,035] | 1,189 [0,694; 1,684] |
| G4 | −0,072 [−0,090; −0,054] (nicht brauchbar) | −0,172 [−0,207; −0,138] | −0,056 [−0,079; −0,033] | −0,141 [−0,185; −0,096] |
| share4 | 0,488 [0,279; 0,698] | 0,337 [0,222; 0,453] | 0,463 [0,114; 0,812] | 0,352 [0,227; 0,478] |
| I_excess | 0,111 [0,094; 0,127] | 0,233 [0,203; 0,264] | 0,102 [0,086; 0,118] | 0,225 [0,195; 0,255] |
| y → q-Anteil | 0,181 [0,135; 0,228] | 0,411 [0,342; 0,480] | 0,159 [0,103; 0,216] | 0,373 [0,262; 0,483] |
| Zeilenanfang | 1,267 [1,118; 1,415] | 1,429 [1,240; 1,617] | 1,404 [1,250; 1,558] | 1,359 [1,156; 1,562] |
| Zeilenende | 1,347 [1,218; 1,476] | 1,386 [1,201; 1,572] | 1,218 [1,067; 1,368] | 1,274 [1,066; 1,481] |
| Zeilenmitte | 0,833 [0,805; 0,861] | 0,834 [0,800; 0,869] | 0,821 [0,785; 0,857] | 0,866 [0,827; 0,905] |

Grade (stark / schwach / nein, Primärlauf; der Robustheitslauf ergibt dieselben):

| Regel | A | B | H1 | H2 |
|---|---|---|---|---|
| R1 | stark | stark | stark | stark |
| R2 | schwach | stark | schwach | schwach |
| R3 | schwach | stark | schwach | stark |
| R4 | nein | stark | nein | stark |
| R5 | stark | stark | stark | stark |

## 3. Vorhersage gegen Messung

1. Punktwerte wie Weg 6: eingetroffen (erzwungen).
2. Mindestens 36 von 44 Zellen brauchbar: eingetroffen (43).
3. R1 überall stark: eingetroffen.
4. R2 nicht überall stark: eingetroffen (nur B).
5. G4 < 0 in B und H2 stark, share4 nicht überall stark: eingetroffen.
6. R4 nicht repliziert: eingetroffen.
7. R5 nicht überall stark: **nicht eingetroffen** (stark in allen vier, auch Zeilenanfang und Zeilenende).
8. A und B unterscheiden sich in I_excess und y → q-Anteil, nicht in G1: eingetroffen (dazu das Grenz-/Innen-Verhältnis).

Sieben von acht Teilen eingetroffen.

## 4. Kritische Prüfung

- Das Jackknife setzt austauschbare Folios voraus; sie sind verschieden lang und nach Abschnitten geordnet. Die Intervalle gelten für „Folios dieser Teilmenge“, nicht für das Manuskript.
- Delete-d mit d ≈ 0,2 · n ist eine Näherung, die Normalannahme ist für Anteile (share4, y → q-Anteil) grob. Der Robustheitslauf mit d = 10 % ändert keinen Grad, das prüft die Methode nur begrenzt.
- Die Brauchbarkeitsprüfung (Verzerrung höchstens ein se) ist gesetzt, nicht getunt. G4 in A fällt knapp durch; die Differenz A − B in G4 ist deshalb nicht beurteilbar.
- E1 und share4 haben breite Intervalle (kleiner Nenner). „Schwach“ heißt hier: Der Punktwert liegt im weit gefassten Bereich, die Daten schließen Werte außerhalb nicht aus. Es heißt nicht, dass der Befund fehlt.
- Die Shuffles in `metrics()` (feste Seeds, 5 bzw. 20 Züge) tragen eigenes Rauschen bei; die Intervalle sind deshalb eher weit.
- Hand 1 und Sprache A überlappen stark. Mehrfachvergleiche ohne Korrektur (4 Teilmengen, 11 Kennzahlen).
- Der Abschnittsmix (Weg 7) ist nicht Teil dieses Laufs: Die A/B-Unterschiede in I_excess, y → q-Anteil und Grenz-/Innen-Verhältnis bleiben ohne Zuschreibung zu Sprache oder Hand.

## 5. Korrekturen an früheren Befunden

- **`replication_a_b_befunde.md`:** Abschnitt 4 Punkt 1 (Bootstrap unbrauchbar, Ursache „nicht geprüft“) ist erledigt: Die Ursache sind doppelte Folios, die Regeln R2 und R3 sind jetzt mit Intervallen beurteilt (siehe Abschnitt 1 oben). Absatz „Korrektur nach der Intervall-Wiederholung“ wurde dort angehängt.
- Alle anderen Befunde bleiben unverändert.

## 6. Dateien

`DESIGN.md`, `design.sha256`, `run_test.py`, `result.json`, `replication_intervals_befunde.md`

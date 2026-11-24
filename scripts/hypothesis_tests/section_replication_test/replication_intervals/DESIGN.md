# Replikation mit gültigen Unsicherheitsintervallen: Delete-d-Jackknife statt Folio-Bootstrap (Design, vor der Messung festgelegt)

Stand 24.11.2026 · eine Messung, Seeds fest (siehe Skript) · Folge von `replication_a_b` (Weg 6, Design-Hash `c6c56057…`). Ändert keine eingefrorene Messung: Teilmengen, Punktschätzungen und Kennzahlen sind unverändert, nur die Unsicherheit wird anders bestimmt. Registerurteil: unentschieden.

## 1. Frage
Der Folio-Bootstrap in Weg 6 war für E1, G4 und share4 unbrauchbar (Punktwert außerhalb des Intervalls seiner eigenen Züge, z. B. share4 in A 0,49 gegen [0,154; 0,202]). Die Regeln R2 und R3 stützten sich deshalb nur auf Punktschätzungen. Halten R1 bis R5 und die Unterschiede R6 mit einem Intervall, das gültig ist?

## 2. Warum der Bootstrap versagt (Ursache, aus dem Code von Weg 6 abgeleitet)
Ziehen mit Zurücklegen erzeugt doppelte Folios. Das stört die Kennzahlen systematisch: (a) doppelte Folios teilen dieselben Zeilenkennungen, der Zeilen-Shuffle mischt dann Zeilen verschiedener Kopien; (b) doppelte Token können keine Hapaxe sein, die Hapax-Anreicherung bricht ein; (c) doppelte Bigramme senken die bedingte Entropie des Originals gegen den Shuffle (G4, G3). Das Verfahren hier zieht deshalb ohne Zurücklegen.

## 3. Verfahren
- Teilmengen und Stichproben exakt wie in Weg 6 (`languageClass` A und B zu je 11.000 Token, `writerHand` 1 und 2 zu je 7.000 Token, jeweils die ersten N Token in Dateireihenfolge, Strom B, Export 9.16.0). Die Folios dieser Stichproben sind die Einheiten: A 112, B 51, H1 84, H2 37.
- Punktschätzung: dieselbe Funktion `metrics()` wie in Weg 6 auf der vollen Stichprobe. Kontrolle: Alle Punktwerte müssen mit `replication_a_b/result.json` (Feld `point`) übereinstimmen, sonst bricht der Lauf ab.
- Delete-d-Jackknife (Shao und Wu 1989): In jedem Zug werden d zufällige Folios der Stichprobe weggelassen (d = Rundung von 0,2 · Anzahl Folios: A 22, B 10, H1 17, H2 7), die übrigen Folios bleiben vollständig und in Dateireihenfolge, es wird nicht aufgefüllt. `metrics()` wird auf dem Rest gerechnet. 200 Züge je Teilmenge (Primär).
- Varianz: v = ((n − d) / d) · (1/R) · Σ (θ_r − θ̄)², n = Folios der Stichprobe, R = Züge, θ̄ = Mittel der Züge. se = √v. Intervall: Punktwert ± 1,96 · se.
- Brauchbarkeit je Zelle (Kennzahl × Teilmenge): |θ̄ − Punktwert| ≤ se. Sonst gilt die Zelle als „nicht beurteilbar“ (Größeneffekt oder Verzerrung); ihr Grad ist höchstens „schwach“. Zellen mit undefinierten Werten (None) in mehr als 5 % der Züge ebenso.
- Robustheit: derselbe Ablauf mit d = Rundung von 0,1 · Folios und 100 Zügen. Ein Grad gilt als stabil, wenn er in beiden Läufen gleich ist; maßgeblich ist der Primärlauf.
- Differenzen (R6): Δ = Punktdifferenz, se_Δ = √(v₁ + v₂) (die Teilmengen A und B sowie H1 und H2 bestehen aus verschiedenen Folios, die Züge sind unabhängig). „Unterschied“, wenn |Δ| > 1,96 · se_Δ und beide Zellen brauchbar sind.
- Deskriptiv, ohne Regel: Mittel und Median der 40 alten Bootstrap-Züge je Kennzahl gegen den Punktwert (aus `replication_a_b/result.json`), als Beleg für die Ursache aus Abschnitt 2.

## 4. Kennzahlen
Unverändert aus Weg 6: G1, E1, G4, share4, I_excess, yq_share, ratio (Grenz-/Innen-Information), enr_para_start, enr_line_first, enr_line_last, enr_middle.

## 5. Entscheidungsregeln (Grad je Regel und Teilmenge: stark, schwach, nein)
Die Bereiche sind die von Weg 6, nicht angepasst.
- R1: G1 > 0. Stark: untere Grenze > 0. Schwach: nur der Punktwert > 0.
- R2: E1 in [0,5; 1,5]. Stark: das ganze Intervall liegt im Bereich. Schwach: nur der Punktwert.
- R3: G4 < 0 und share4 in [0,15; 0,65]. Stark: obere Grenze von G4 < 0 und das ganze Intervall von share4 im Bereich. Schwach: nur die Punktwerte. Der Grad ist der niedrigere der beiden Teile.
- R4: I_excess > 0 und yq_share ≥ 0,20. Stark: untere Grenze von I_excess > 0 und untere Grenze von yq_share ≥ 0,20. Schwach: nur die Punktwerte. Niedrigerer Grad zählt.
- R5: enr_para_start > 2, enr_line_first > 1, enr_line_last > 1, enr_middle < 1. Stark: jedes Intervall liegt ganz auf der richtigen Seite. Schwach: nur die Punktwerte. Niedrigster Grad der vier zählt.
- R6: Teilmengen A gegen B und H1 gegen H2 unterscheiden sich in einer Kennzahl, wenn die Differenz nach Abschnitt 3 „Unterschied“ ist.
- Lesart: Ein Befund gilt als belastbar repliziert, wenn sein Grad in allen vier Teilmengen „stark“ ist, als nur nach Punktschätzung repliziert, wenn er überall mindestens „schwach“ ist. Nicht beurteilbare Zellen werden gezählt und genannt.
- Registerurteil: unentschieden.

## 6. Vorhersage (vor der Messung, Vertrauen niedrig)
1. Alle Punktwerte stimmen mit Weg 6 überein.
2. Mindestens 36 von 44 Zellen sind brauchbar.
3. R1 ist in allen vier Teilmengen stark.
4. R2 ist nicht überall stark (E1 hat einen kleinen Nenner, das Intervall wird breit).
5. R3: G4 < 0 ist in B und H2 stark; share4 ist nicht in allen vier Teilmengen stark.
6. R4 bleibt nicht repliziert (yq_share in A und H1 unter 0,20, wie in Weg 6).
7. R5 ist nicht überall stark (Zeilenanfang und Zeilenende liegen bei 1,2 bis 1,4).
8. R6: A und B unterscheiden sich in I_excess und yq_share, nicht in G1.

## 7. Grenzen
- Das Jackknife setzt voraus, dass die Folios austauschbare Einheiten sind. Sie sind verschieden lang und thematisch geordnet (Abschnitte); die Intervalle gelten für „Folios dieser Teilmenge“, nicht für das Manuskript.
- Delete-d mit d ≈ 0,2 · n ist eine Näherung; die Normalannahme ist für beschränkte Größen (share4, Anteile) grob. Der Robustheitslauf prüft nur, ob der Grad sich mit d ändert.
- Der Rest hat 80 % der Token, einige Kennzahlen hängen schwach von der Größe ab; das prüft die Brauchbarkeitsregel.
- Die Shuffles innerhalb von `metrics()` (5 bzw. 20 Züge, feste Seeds) tragen eigenes Rauschen zur Streuung der Züge bei, das macht die Intervalle eher weit.
- Hand 1 und Sprache A überlappen stark; Unterschiede lassen sich nicht einer der beiden Größen zuschreiben. Mehrfachvergleiche ohne Korrektur.
- Die Regelgrenzen sind aus Weg 6 übernommen, nicht getunt; sie sind weit gefasst (R2, R3 sagen wenig über Effektgrößen).

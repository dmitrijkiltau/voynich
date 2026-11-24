# Weg 6: Replikation der Befunde aus Weg 1 bis 4 nach Sprache A/B und Schreiberhand

Stand 23.11.2026 · eine Messung · Design eingefroren (`DESIGN.md`, SHA-256 `c6c56057467d25a86ba684fe27b39ed91fb2f1f14f5214c6a26800270805a5de`, im Ergebnis-JSON identisch) · Konsens-Export 9.16.0, Strom B · Registerurteil: **unentschieden**

## 1. Kurzfassung

- Die Befunde zu Wiederholung und Zeilenlexikon (R1, R2), zu Wortfolge-Information innerhalb der Zeilen (R3) und zur Hapax-Anreicherung an Zeilen- und Absatzrändern (R5) gelten in allen vier Teilmengen (A, B, Hand 1, Hand 2).
- Der Befund „Slot-Abhängigkeit letzte → erste Einheit, getragen von y → q" (Weg 4, R4) **repliziert nur zur Hälfte**. Die Abhängigkeit selbst besteht überall. Der Anteil von y → q liegt in A bei 0,18 und in Hand 1 bei 0,16, also unter der Schwelle 0,20. In B (0,41) und Hand 2 (0,37) liegt er darüber.
- Sprache A/B und Hand 1/2 unterscheiden sich deutlich in drei Kennzahlen: Überschuss der Grenz-Information, y → q-Anteil, Grenz-/Innen-Verhältnis. In allen drei ist B/Hand 2 höher.
- Drei Kennzahlen (E1, G4, share4) lassen sich mit dem Bootstrap nicht beurteilen, weil der Punktwert außerhalb des eigenen Intervalls liegt (siehe 4). Ihre Regeln R2 und R3 sind nach Punktschätzung erfüllt, die Intervalle und die zugehörigen R6-Differenzen zähle ich nicht als Befund.

## 2. Ergebnisse (Punktschätzung [Bootstrap 2,5 bis 97,5 %, 40 Züge])

| Kennzahl | A (11.000) | B (11.000) | H1 (7.000) | H2 (7.000) |
|---|---|---|---|---|
| G1 | 0,0065 [0,005; 0,009] | 0,0064 [0,005; 0,009] | 0,0062 [0,005; 0,011] | 0,0067 [0,005; 0,010] |
| E1 | 0,72 | 1,05 | 0,60 | 1,19 |
| G4 | −0,072 | −0,172 | −0,056 | −0,141 |
| share4 | 0,49 | 0,34 | 0,46 | 0,35 |
| I_excess | 0,111 [0,108; 0,141] | 0,234 [0,220; 0,266] | 0,102 [0,098; 0,136] | 0,225 [0,210; 0,291] |
| y → q-Anteil | 0,181 | 0,411 | 0,160 | 0,373 |
| Grenz/Innen | 0,122 | 0,174 | 0,125 | 0,180 |
| Hapax-Anr. Absatzanfang | 3,06 | 3,61 | 2,79 | 3,54 |
| Hapax-Anr. Zeilenanfang | 1,27 | 1,43 | 1,40 | 1,36 |
| Hapax-Anr. Zeilenende | 1,35 | 1,39 | 1,22 | 1,27 |
| Hapax-Anr. Zeilenmitte | 0,83 | 0,83 | 0,82 | 0,87 |

Das Grenz-/Innen-Verhältnis liegt in A und B (0,122 und 0,174) innerhalb des natürlichen Bereichs aus Weg 4 (0,038 bis 0,343); die Stichproben sind kleiner als dort, der Vergleich ist nur grob.

Intervalle für E1, G4, share4 und die Hapax-Anreicherung sind in `result.json` und der Auswertung enthalten; für E1, G4 und share4 sind sie nicht verwertbar (siehe 4).

## 3. Entscheidungsregeln

| Regel | A | B | H1 | H2 | repliziert (alle vier)? |
|---|---|---|---|---|---|
| R1 G1 > 0, Intervall ohne 0 | ja | ja | ja | ja | **ja** |
| R2 E1 in [0,5; 1,5] | ja | ja | ja (0,60, knapp) | ja | **ja** (Punktschätzung) |
| R3 G4 < 0 und share4 in [0,15; 0,65] | ja | ja | ja | ja | **ja** (Punktschätzung) |
| R4 I_excess > 0 (Intervall ohne 0) und y → q ≥ 0,20 | **nein** (0,18) | ja | **nein** (0,16) | ja | **nein**: I_excess-Teil ja, y → q-Teil nein |
| R5 Anreicherung (Absatzanfang > 2, Zeilenanfang > 1, Zeilenende > 1, Mitte < 1) | ja | ja | ja | ja | **ja** |

R6, Unterschiede nach Bootstrap-Intervall der Differenz (alle 1.600 Paare, Punktdifferenz A−B bzw. H1−H2):

| Kennzahl | A−B | H1−H2 |
|---|---|---|
| I_excess | −0,123 [−0,150; −0,093] **Unterschied** | −0,123 [−0,163; −0,080] **Unterschied** |
| y → q-Anteil | −0,230 [−0,296; −0,143] **Unterschied** | −0,213 [−0,337; −0,142] **Unterschied** |
| Grenz/Innen | −0,052 [−0,083; −0,026] **Unterschied** | −0,054 [−0,080; −0,007] **Unterschied** |
| G1, share4, Hapax-Anreicherungen | kein Unterschied | kein Unterschied |
| E1, G4 | formal Unterschied, **nicht verwertbar** (Intervall liegt auf der anderen Seite der Punktdifferenz) | kein Unterschied |

## 4. Kritische Prüfung der eigenen Messung

1. **Bootstrap für E1, G4, share4 unbrauchbar.** Der Punktwert liegt außerhalb des Intervalls seiner eigenen Bootstrap-Züge. Beispiele: share4 in A 0,49 gegen [0,154; 0,202], G4 in A −0,07 gegen [−0,96; −0,63], E1 in A 0,72 gegen [5,3; 11,5]. Die Differenzen A−B für G4 und E1 haben im Intervall das umgekehrte Vorzeichen der Punktdifferenz. Wahrscheinliche Ursache (nicht geprüft): Das Ziehen von Folios mit Zurücklegen erzeugt doppelte Zeilen, und das verschiebt Wiederholungs- und Bigramm-Statistiken systematisch, außerdem ist der Nenner von E1 und G4 klein. Folge: Die Regeln R2 und R3 stützen sich nur auf Punktschätzungen aus je einer Stichprobe (so war es für R2/R3 im Design vorgesehen), und ihre Schwankung ist **unbekannt**. Das Ergebnis „R2 und R3 erfüllt" ist deshalb schwach.
2. **R2/R3 sind weit gefasst.** E1 in [0,5; 1,5] und share4 in [0,15; 0,65] sind breite Bereiche. H1 liegt bei E1 = 0,60 nahe der Untergrenze. Dass die Regeln erfüllt sind, sagt wenig über die Größe der Effekte.
3. **R1 und R4 (I_excess) sind sauber** (Punktwert liegt im Intervall, Intervalle schließen 0 aus), nur A und H1 liegen bei I_excess nahe an der Untergrenze ihres Intervalls.
4. **Quantile.** Mit 40 Zügen ist die Untergrenze der 2.-kleinste, die Obergrenze der größte Zug (`int(0,975·40)` = Index 39). Das Intervall ist grob und oben etwas weiter als symmetrisch. Keine der Regelentscheidungen hängt daran.
5. **Keine unabhängige Replikation nach Sprache und Hand.** Hand 1 und Sprache A überlappen stark. A−B und H1−H2 zeigen praktisch dasselbe, sodass Sprache und Hand nicht getrennt werden können. Aussagen wie „es ist die Hand" oder „es ist die Sprache" sind nicht gedeckt.
6. **A ist fast vollständig** (11.000 von 11.380 Token), die Punktschätzung für A hat also kaum Stichprobenvariation außer der Wahl der Reihenfolge. Der Bootstrap-Unterschied zu B beschreibt daher vor allem, wie stark die Folio-Zusammensetzung die Kennzahl bewegt.
7. **Nicht untersucht:** warum y → q in A so viel schwächer ist (z. B. andere Wortbildung, andere Themen, andere Abschreibregeln). Das ist offen.

## 5. Vorhersage gegen Messung

- R1, R2, R4, R5 in allen vier erfüllt: R1, R2, R5 stimmen, **R4 nicht** (y → q in A und H1).
- share4 fällt in mindestens einer Teilmenge aus dem Bereich: **nein**, alle vier liegen in [0,34; 0,49].
- A und B unterscheiden sich in mindestens einer Kennzahl: **ja**, in drei verwertbaren.

Zwei von drei Teilen der Vorhersage waren falsch.

## 6. Korrekturen an früheren Befunden

- **`slot_dependency_befunde.md`:** Die Aussage „Slot-Abhängigkeit wird von y → q dominiert (44 %)" ist nur für Sprache B und Hand 2 richtig. In A und Hand 1 liegt der Anteil bei 0,16 bis 0,18, und die Gesamt-Zahl spiegelt den größeren B-Anteil im gemischten Strom. Die Abhängigkeit selbst besteht in allen Teilmengen. Entsprechender Absatz „Korrektur nach Weg 6" wurde dort angehängt.
- Alle anderen Befunde aus Weg 1 bis 3 bleiben unverändert, soweit sie hier geprüft wurden (R1, R2, R3, R5). Das Audit-Schema (`AUDIT.md`) muss nicht geändert werden.

## 7. Korrektur nach Weg 7 (24.11.2026)

Die Unterschiede zwischen A und B sowie H1 und H2 in I_excess, y → q-Anteil und Grenz-/Innen-Verhältnis (Abschnitt 3, R4 und R6) sind durch den Abschnittsmix der Teilmengen mitbestimmt. Sprache A besteht zu 70 % aus Kräuterseiten und enthält keine Biologie-Seiten, B zu 27 % aus Biologie-Seiten. Beim Vergleich nur der Kräuterseiten (je 3.400 Token) ist der y → q-Anteil in A und B gleich (0,138 gegen 0,148, Differenz −0,010, Intervall −0,091 bis +0,053), und Biologie gegen Kräuter innerhalb von B/Hand 2 unterscheidet sich stärker (0,441 gegen 0,120) als A gegen B. Die Aussage „B und Hand 2 haben höhere Werte" bleibt als Messung am gemischten Material richtig, die Zuschreibung zu Sprache oder Hand ist nicht gedeckt. Details in `section_split_befunde.md`.

## 8. Korrektur nach der Intervall-Wiederholung (24.11.2026)

Die Ursache des unbrauchbaren Bootstraps (Abschnitt 4, Punkt 1) ist geklärt: Das Ziehen von Folios mit Zurücklegen erzeugt doppelte Folios, die Zeilen-Shuffle, Hapax-Zählung und Bigramm-Entropie verfälschen. Mit einem Delete-d-Jackknife (Folios ohne Zurücklegen weglassen, neues Design `replication_intervals/`) sind die Intervalle brauchbar (43 von 44 Zellen). R1 und R5 gelten in allen vier Teilmengen stark. R2 ist nur in B, R3 nur in B und H2 stark; in den übrigen Teilmengen liegen die Punktwerte im Bereich, die Intervalle reichen darüber hinaus. R4 bleibt nicht repliziert (y → q-Anteil in A und H1 unter 0,20). Die Aussagen „R2 und R3 erfüllt“ aus Abschnitt 3 gelten damit nur nach Punktschätzung. Details: `replication_intervals/replication_intervals_befunde.md`.

## 9. Dateien

`DESIGN.md`, `design.sha256`, `run_test.py`, `result.json`, `analyse6.py`, `replication_a_b_befunde.md`

# Weg 7: Warum ist `y → q` in Sprache A schwächer als in B?

Stand 24.11.2026 · eine Messung · Design eingefroren (`DESIGN.md`, SHA-256 `6a93f01ad7643661a1d17dc0a55fb538179db114ac4960352cd14eb4e49bb38a`, im Ergebnis-JSON identisch) · Konsens-Export 9.16.0, Strom B · Registerurteil: **unentschieden**

## 1. Kurzfassung

- Die Lücke aus Weg 6 (y → q-Anteil A 0,18 gegen B 0,41) **verschwindet, wenn man nur Kräuterseiten vergleicht** (A 0,14 gegen B 0,15, Differenz −0,01, Intervall −0,09 bis +0,05). Sie hängt am Seitenthema, nicht (nachweisbar) an Sprache A/B.
- Innerhalb von Sprache B und Hand 2 ist der Unterschied zwischen Biologie-Seiten und Kräuterseiten **größer als der Unterschied zwischen A und B**: y → q-Anteil 0,44 gegen 0,12; Anteil `q`-anlautender Wörter 0,25 gegen 0,10; Kopplungsstärke log2(RR) 2,80 gegen 1,24.
- Beide Ursachen wirken im gemischten Vergleich A gegen B gleichzeitig: weniger `q`-Wörter (Häufigkeit) und schwächere Kopplung nach `y` (R3 „beides"). Beides folgt aber dem Themenmix der Teilmengen: B enthält viele Biologie-Seiten, A fast keine.
- Die Aussagen von Weg 6 (R4, R6) und die Korrektur in `slot_dependency_befunde.md` („y → q nur in B und Hand 2") sind damit **zu eng gefasst**. Korrektur siehe 6.
- Nicht ausgeräumt: Innerhalb der Kräuterseiten hat B weiter mehr `y → q`-Paare (0,070 gegen 0,041) und höhere Grenz-Information (0,266 gegen 0,193 bit). Ein Sprachunterschied unterhalb der y→q-Quote bleibt möglich.

## 2. Ergebnisse (Punktschätzung; Bootstrap 2,5 bis 97,5 %, 200 Züge)

| Stichprobe | N | pq | pyq | P(q\|y) | log2(RR) | I (bit) | y → q-Anteil |
|---|---|---|---|---|---|---|---|
| A | 11.000 | 0,092 | 0,044 | 0,140 | 1,02 | 0,150 | 0,181 |
| B | 11.000 | 0,188 | 0,158 | 0,315 | 2,37 (\*) | 0,285 | 0,411 |
| AH (A, herbal) | 3.400 | 0,075 | 0,041 | 0,118 | 1,17 | 0,193 | 0,138 |
| BH (B, herbal) | 3.400 | 0,101 | 0,070 | 0,150 | 1,35 | 0,266 | 0,148 |
| Bbio (B, biologisch) | 2.700 | 0,250 | 0,223 | 0,414 | 2,80 | 0,367 | 0,441 |
| BHh2 (B, herbal, Hand 2) | 2.700 | 0,097 | 0,066 | 0,138 | 1,24 | 0,283 | 0,120 |
| AH2 (A, herbal) | 2.400 | 0,068 | 0,034 | 0,099 | 0,97 | 0,206 | 0,093 |
| Aph (A, pharmazeutisch) | 2.400 | 0,126 | 0,068 | 0,218 | 1,37 | 0,237 | 0,227 |

pq = Anteil der Paare mit `q` am Anfang des Folgewortes; pyq = Anteil der Paare `y → q`; RR = relatives Risiko für `q` nach `y` gegenüber `q` nach anderem Ende. (\*) Der Punktwert liegt außerhalb seines eigenen Bootstrap-Intervalls [1,83; 2,31], Intervall für diese Kennzahl nicht beurteilbar.

Differenzen (erste minus zweite Stichprobe), Punkt [Intervall]; „kein 0" = Intervall schließt 0 aus:

| Vergleich | pq | log2(RR) | pyq | I | y → q-Anteil |
|---|---|---|---|---|---|
| C1 A − B | −0,097 [−0,110; −0,060] kein 0 | −1,35 [−1,40; −0,78] kein 0 | −0,114 kein 0 | −0,135 kein 0 | −0,230 [−0,294; −0,147] kein 0 |
| C2 AH − BH (herbal) | −0,026 [−0,041; +0,005] | −0,18 [−0,86; +0,12] | −0,030 [−0,045; −0,013] kein 0 | −0,073 [−0,134; −0,039] kein 0 | −0,010 [−0,091; +0,053] |
| C3 Bbio − BHh2 (Thema in B/Hand 2) | +0,154 [+0,108; +0,196] kein 0 | +1,57 [+0,81; +1,86] kein 0 | +0,157 kein 0 | +0,084 [−0,041; +0,101] | +0,321 [+0,239; +0,408] kein 0 |
| C4 AH2 − Aph (Thema in A) | −0,058 [−0,071; −0,014] kein 0 | −0,40 [−0,87; +0,29] | −0,034 kein 0 | −0,031 [−0,103; +0,019] | −0,134 [−0,165; +0,017] |

## 3. Entscheidungsregeln

- **R0 Lücke besteht:** C1 ja (y → q-Anteil −0,23, kein 0). C2 **nein** (−0,01, Intervall enthält 0).
- **R1 Häufigkeit (pq):** C1 ja. C2 nein (Intervall enthält 0, knapp).
- **R2 Kopplung (log2 RR):** C1 ja (der Punktwert liegt am unteren Rand des Differenzintervalls, B-Intervall allein nicht beurteilbar). C2 nein (Intervall breit, enthält 0).
- **R3 Ursache:** C1 „beides". C2 keine Ursache feststellbar, da R0 nicht erfüllt.
- **R4 Thema:** Die Lücke **bleibt bei gleichem Thema nicht** (C2): bei gleichem Thema nicht nachweisbar, kein Beweis für Fehlen (siehe 4).
- **R5 Themeneffekt:** C3 pq, log2(RR) und y → q-Anteil verschieben sich deutlich (Intervalle ohne 0). C4 pq und pyq verschieben sich, log2(RR) und y → q-Anteil nicht belegbar (y → q-Anteil: Intervall −0,165 bis +0,017, knapp).

## 4. Kritische Prüfung der eigenen Messung

1. **Kein Beweis, dass die Sprache keine Rolle spielt.** C2 hat N = 3.400 und Intervalle der Differenz von etwa ±0,07 beim y → q-Anteil. Ein Sprachunterschied bis etwa −0,09 ist damit verträglich. Außerdem ist in C2 die Differenz von pyq und I weiter von 0 verschieden: B-Kräuterseiten haben mehr y → q-Paare und höhere Grenz-Information.
2. **„Thema" ist hier die Abschnittsangabe der Folio-Metadaten** (`subject`) und fällt mit Lage, Schreibsitzung und Texttyp zusammen. C3 vergleicht dieselbe Sprache und Hand 2, aber verschiedene Abschnitte; was genau den Unterschied macht (Illustrationsthema, Textgattung, Lage), ist nicht getrennt. Bbio besteht aus 19, Aph aus 16 Folios, die Kennzahlen hängen an wenigen Seiten.
3. **Reihenfolgeeffekt.** AH (erste 3.400 von 7.931 Token) und AH2 (erste 2.400) bestehen aus denselben frühen Folios und liefern doch y → q-Anteile von 0,138 und 0,093. Der Unterschied von 0,045 gibt eine Vorstellung von der Streuung allein durch die Auswahl der ersten N Token. Die Bootstrap-Intervalle (AH: 0,054 bis 0,174) decken das ab, die Punktwerte nicht.
4. **Bootstrap-Beurteilbarkeit.** Von 56 Punktwert-Intervall-Paaren verfehlt eines die Prüfung (B, log2 RR); alle 28 Differenzintervalle bestehen sie.
   **Themenmix:** Sprache A besteht zu 70 % aus Kräuter-, zu 22 % aus Pharmazie- und zu 7 % aus Sternseiten, ohne Biologie. Sprache B besteht zu 27 % aus Biologie, 14 % Kräuter, 5 % Kosmologie, 32 % „nur Text" und 22 % ohne Abschnittsangabe. Der Themenmix von B ist also zu mehr als der Hälfte nicht klassifiziert; dass die Biologie-Seiten den B-Wert treiben, ist damit wahrscheinlich, aber nicht für alle B-Seiten gezeigt.
5. **R2 in C1 ist ein Randfall:** der Punktwert −1,35 liegt nur knapp innerhalb des Intervalls [−1,40; −0,78]. Das Wort „beides" in R3 ist deshalb nur für den gemischten Vergleich zu lesen und wird durch C2 relativiert.
6. **Mehrere Vergleiche, keine Korrektur** für mehrfaches Testen (4 Vergleiche, 7 Kennzahlen). I in Weg 7 ist die rohe Plug-in-Information, nicht der Überschuss über dem Zeilen-Shuffle wie in Weg 6; Werte beider Wege sind nicht direkt vergleichbar.
7. **Vorhersage:** R0 in C1 ja (eingetroffen). „Nur R1, nicht R2" in C1: falsch, beide gelten. Lücke bleibt in C2: falsch. Themeneffekte kleiner als Sprachunterschied: falsch (C3: pq +0,154 gegen C1 −0,097). Drei von vier Teilen falsch.
8. Nicht untersucht: warum Biologie-Seiten viele `q`-Wörter und eine starke `y → q`-Kopplung haben (Wortgattung, Zeilenposition, Satzmuster); die Schreiberhände 3 bis 5 und weitere Abschnitte (Kosmologie, Zodiak, Sterne).

## 5. Folgerung

Die Befunde von Weg 4 und Weg 6 zur Slot-Abhängigkeit `y → q` beschreiben vor allem Seiten bestimmter Abschnitte (Biologie, in A auch Pharmazie) und nicht eine Eigenschaft von Sprache B oder Hand 2 insgesamt. Ein Erzeugungsmodell, das `y → q` abbildet, sollte die Kopplung abschnittsabhängig vorsehen; ein globaler Parameter für „Sprache B" wäre nach diesen Daten falsch gewählt.

## 6. Korrekturen an früheren Befunden

- **`replication_a_b_befunde.md`:** Die Lesart „B und Hand 2 haben höhere Werte als A und Hand 1" (Kurzfassung, R4, R6) ist durch den Abschnittsmix mitbestimmt. Bei Kräuterseiten allein verschwindet der Unterschied im y → q-Anteil. Absatz „Korrektur nach Weg 7" wurde angehängt. R4 in Weg 6 bleibt als Messung bestehen, die Ursachenzuschreibung zu Sprache und Hand ist nicht gedeckt.
- **`slot_dependency_befunde.md`:** Korrektur nach Weg 6 ergänzt um Weg 7: Der hohe y → q-Anteil (44 %) kommt aus den Biologie-Seiten (B, Hand 2: 0,44), bei Kräuterseiten liegt er in beiden Sprachen bei 0,09 bis 0,15.
- Weg 1 bis 3 und Weg 5 bleiben unverändert. Das Audit-Schema (`AUDIT.md`) muss nicht geändert werden.

## 7. Dateien

`DESIGN.md`, `design.sha256`, `run_test.py`, `result.json`, `analyse7.py`, `section_split_befunde.md`

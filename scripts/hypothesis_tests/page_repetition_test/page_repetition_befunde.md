# Wiederholung je Seite: Manuskript gegen Prosa, Kapitel je Seite und Naibbe

Stand 28.11.2026 · eine Messung, Wiederholung byte-identisch · Design eingefroren (`DESIGN.md`, SHA-256 `38b4c092c3f7da10e4c47555ba76b69e75136512b78bf3b5b618caaafeaa57f1`, in `design.sha256`; Commit `4ca712d` vor dem Lauf) · Konsens-Export 9.16.0, Strom B, P-Loci, fünf Teile · Skripte `run_test.py`, `pages.py`, Ergebnis `result.json` (SHA-256 `30c93a72992fa05acbd8c0b570f1d5f735d47111d06899b0fb19185d37df37eb`) · Registerurteil: **unentschieden**

## 1. Kurzfassung

- **Naibbe in der veröffentlichten Form erreicht unmittelbare Wiederholung, Zeilenhäufung und Seitenwortschatz in keinem der fünf Teile,** auch nicht aus Klartext mit einem Kapitel je Seite (`page` im Median 0,99 bis 1,03 gegen 1,26 bis 1,47). Das hielt in allen nachträglichen Prüfungen.
- **Fortlaufender natürlicher Text erreicht die unmittelbare Wiederholung in keinem Teil** (Manuskript 1,72 bis 2,63; höchste von 35 Proben je Teil 0,58 bis 0,77). Mit einem Kapitel je Seite lautet das Urteil „gemischt“: Nur Mischna-Kapitel kommen heran.
- **Seitenwortschatz (`page`) und Nähe (`near`) werden nach Regel erreicht,** von fortlaufendem Text und von Kapiteltext. Bei `near` liegt das Manuskript in allen Teilen unter dem Median der fortlaufenden Texte.
- **Zeilenhäufung (`line`) wird nach Regel erreicht, hängt aber an drei formelhaften hebräischen Texten** (WLC, dessen Probe mit den Genealogien der Chronik beginnt, Mischna, Mischne Tora). Ohne sie: fortlaufend „gemischt“, Kapiteltext „erreicht nicht“ (nachträglich).

## 2. Ergebnisse

Verhältnisse zum Zufall der Probe. Manuskript mit 95-%-Intervall (Jackknife über Seiten; alle 20 Zellen brauchbar, keine „zu schwach“).

| Teil | `rep` | `line` | `page` | `near` |
|---|---|---|---|---|
| Kräuter / A | 1,98 [1,52; 2,45] | 1,63 [1,42; 1,85] | 1,44 [1,34; 1,55] | 1,07 [1,02; 1,12] |
| nur Text / B | 2,61 [1,88; 3,34] | 2,13 [1,87; 2,39] | 1,47 [1,34; 1,59] | 1,24 [1,13; 1,34] |
| Biologie / B | 1,79 [1,48; 2,10] | 1,75 [1,53; 1,96] | 1,26 [1,21; 1,31] | 1,23 [1,15; 1,30] |
| ohne Angabe / B | 2,63 [1,92; 3,33] | 2,09 [1,67; 2,52] | 1,43 [1,27; 1,58] | 1,25 [1,11; 1,39] |
| Kräuter / B | 1,72 [1,19; 2,25] | 1,76 [1,43; 2,09] | 1,39 [1,25; 1,53] | 1,15 [1,06; 1,24] |

Kontrollen, Spanne über die fünf Teile: Median der Proben; in Klammern das Maximum.

| Arm | `rep` | `line` | `page` | `near` |
|---|---|---|---|---|
| A fortlaufend | 0,13–0,16 (0,58–0,77) | 1,28–1,53 (5,70–6,51) | 1,16–1,49 (2,14–4,19) | 1,16–1,38 (1,52–3,15) |
| B Kapitel je Seite | 0,00–0,22 (0,93–2,02) | 0,95–1,13 (7,72–9,16) | 1,24–1,33 (3,28–7,62) | 1,13–1,22 (1,45–3,09) |
| C1 Naibbe | 0,37–0,39 (0,60–0,79) | 0,79–0,85 (0,97–1,11) | 1,00–1,01 (1,04–1,10) | 0,97–0,98 (1,07–1,10) |
| C2 Naibbe, Kapitel | 0,29–0,35 (0,50–0,74) | 0,76–0,86 (0,97–1,09) | 0,99–1,03 (1,08–1,15) | 0,97–1,00 (1,07–1,11) |
| N2 Markov-2, obere Bandgrenze | 1,22–1,41 | 1,10–1,21 | 1,02–1,06 | 1,05–1,09 |

Urteile nach Regel (Teile darüber / erreicht / offen):

| Arm | `rep` | `line` | `page` | `near` |
|---|---|---|---|---|
| A | **erreicht nicht** (5/0/0) | erreicht (0/5/0) | erreicht (0/5/0) | erreicht (0/5/0) |
| B | gemischt (1/2/2) | erreicht (0/5/0) | erreicht (0/5/0) | erreicht (0/5/0) |
| C1 | **erreicht nicht** (5/0/0) | **erreicht nicht** (5/0/0) | **erreicht nicht** (5/0/0) | gemischt (3/0/2) |
| C2 | **erreicht nicht** (5/0/0) | **erreicht nicht** (5/0/0) | **erreicht nicht** (5/0/0) | gemischt (3/1/1) |

Abstandsprofil (deskriptiv):

| Abstand | Manuskript | A Median (max) | B Median | C1, C2 Median |
|---|---|---|---|---|
| 1 | 1,73–2,63 | 0,13–0,15 (0,58–0,77) | 0,00–0,21 | 0,29–0,39 |
| 2 | 1,74–3,11 | 1,08–1,18 (10,7–12,2) | 0,75–0,98 | 0,77–0,89 |
| 3–5 | 1,61–1,99 | 1,73–1,85 | 1,24–1,34 | 0,91–1,01 |
| 6–10 | 1,63–1,79 | 1,80–1,88 | 1,55–1,74 | 0,97–1,03 |

## 3. Deutung nach den vorab festgelegten Regeln

- C1 und C2: Naibbe in der veröffentlichten Form erzeugt `rep`, `line` und `page` nicht. Das zählt gegen diese Prozedur bei diesen Kennzahlen, nicht gegen verbose Chiffren allgemein. Für `near` gibt es keine Aussage.
- B erreicht `page`: Der Seitenwortschatz trennt das Manuskript nach dieser Regel nicht von natürlichem Text mit einem Thema je Seite (Einschränkung in Abschnitt 5).
- Die Regel zu A (`page` oder `line` nicht erreicht) greift nicht, die zu B `near` und `rep` auch nicht (`rep` ist „gemischt“).
- Kein Ausgang sagt, ob der Text Sinn trägt.

## 4. Vorhersage gegen Messung

1. A `rep` „erreicht nicht“: eingetroffen (informiert).
2. A `line` „erreicht“ oder „gemischt“: eingetroffen (informiert).
3. A `page` „gemischt“: **nicht eingetroffen** (erreicht).
4. B `page` „erreicht“: eingetroffen.
5. B `rep` „erreicht nicht“: **nicht eingetroffen** (gemischt).
6. B `near` „erreicht“: eingetroffen.
7. C1 `page` und `near` „erreicht nicht“: **nicht eingetroffen** (`near` gemischt).
8. C1 und C2 `rep` „erreicht nicht“: eingetroffen.
9. C2 `page` im Median über C1, höchstens zwei Teile erreicht: **nicht eingetroffen** (in vier von fünf Teilen höher, um 0,004 bis 0,026, in Kräuter / B niedriger; erreicht in keinem Teil).
10. Mindestens 18 Zellen zählen: mit der Null vor dem Einfrieren entschieden (20).

Fünf von neun an der Messung geprüften Teilen eingetroffen.

## 5. Nachträgliche Prüfungen (`posthoc_sources.py`, nach Sicht des Ergebnisses, nicht eingefroren)

Sie ändern kein Urteil.

**Quellen weglassen** (Teile darüber / erreicht / offen):

| Variante | `rep` | `line` | `page` | `near` |
|---|---|---|---|---|
| A ohne WLC, Mischna, Mischne Tora | erreicht nicht (5/0/0) | gemischt (0/3/2) | erreicht (0/4/1) | erreicht (0/5/0) |
| B ohne Mischna | erreicht nicht (5/0/0) | **erreicht nicht** (5/0/0) | gemischt (0/3/2) | erreicht (0/5/0) |
| B nur Mischna | gemischt (1/2/2) | erreicht | erreicht | erreicht |

C1 und C2 ändern sich dabei nicht.

**95. Perzentil statt Maximum:** A unverändert; B `rep` wird „erreicht nicht“ (4/0/1), `line` und `page` bleiben erreicht, weil die Mischna ein Drittel der Kapitelproben stellt; C1 `near` wird „erreicht nicht“ (4/0/1). Die Urteile hängen an den Quellen, weniger an der Wahl des Maximums.

**Bezug auf den Zufall.** Die Zufallsrate unterscheidet sich stark: Manuskript 0,0033 bis 0,0089, Mischna-Kapitel 0,0020 bis 0,0026, Gesta 0,0047 bis 0,0051, Dioskurides 0,012 bis 0,014. Niedrige Raten vergrößern Verhältnisse, hohe verkleinern sie. Als absoluter Überschuss (Rate minus Zufall):

- `page`: Manuskript 0,0014 bis 0,0028. In jedem Teil erreicht mindestens eine Dioskurides- oder Gesta-Probe den Wert (in zwei Teilen nur knapp, 1 von 20). In Arm A erreichen ihn 26 bis 80 % der Proben.
- `line`: Manuskript 0,0033 bis 0,0067. Dioskurides, Gesta und Macer erreichen ihn nur in Kräuter / B (2 von 20, Dioskurides). In Arm A erreichen ihn 9 bis 43 % der Proben, in B die Mischna.
- `rep`: keine Probe irgendeines Arms erreicht den absoluten Überschuss.

**Lage.** `page` mit Zufall je Lage statt je Teil: Kräuter / A 1,28 statt 1,44, nur Text / B 1,37 statt 1,47, Kräuter / B 1,17 statt 1,39; Biologie und ohne Angabe liegen je in einer Lage. Ein Teil des Seitenwortschatzes in den gemischten Teilen ist also Unterschied zwischen Lagen. In nur Text / B liegt `rep` in Lage XIV (1.208 Wörter) bei 0,94, in Lage XVIII (5.556) bei 2,82.

**Echte Schreibzeilen (ReM, 22 Texte, gleiche Größe):** `line` im Median 1,32 bis 1,37, höchstens 1,73 bis 1,97. Den Manuskriptwert erreichen 5, 0, 1, 0 und 0 Texte (Teile in Tabellenreihenfolge).

## 6. Kritische Prüfung

- **Die Regel „höchste Probe“ ist nachgiebig,** wie im Design genannt. „Erreicht“ heißt: Mindestens eine Quelle dieser Auswahl kommt heran, nicht, dass typische Texte es tun. Bei `line` kommen in zwei Teilen nur die drei hebräischen Texte heran.
- **Die drei Texte sind echt, kein Ladefehler** (nach Sicht geprüft): Listen, Parallelformeln, niedrige Zufallsrate. Mischna und Mischne Tora enthalten in Arm A je Datei den doppelten hebräischen Titel (wenige Wörter je Datei).
- **Zwei Teile teilen sich Lage XVIII** (ohne Angabe / B ganz, nur Text / B zu 82 %). Die fünf Teile sind eher vier.
- `line` enthält die direkten und nahen Wiederholungen (synthetische Prüfung). Ob nach `rep` und Abstand 2 etwas Zeilengebundenes übrig bleibt, ist hier nicht getrennt; `shift` liegt beim Manuskript zwischen 0,97 und 1,12.
- Arm B nimmt Kapitelanfänge in zufälliger Zuteilung, drei bis vier Quellen.
- Naibbe: nur die veröffentlichte Prozedur. Dass zufällige Tabellenwahl gleiche Klartextwörter auf verschiedene Chiffrewörter verteilt, macht den Ausgang bei `page` erwartbar (Deutung); eine Variante mit festgehaltener Wahl ist nicht getestet.
- Nach Sicht früherer Ergebnisse auf demselben Korpus entworfen; `rep` und `line` des Manuskripts waren bekannt. Vier Arme, vier Kennzahlen, keine Korrektur für Mehrfachvergleiche.

## 7. Folgerung und Folgen für frühere Befunde

- Das Besondere liegt vor allem bei **Abstand 1** (und schwächer bei 2). Ab Abstand 3 liegt das Manuskript in der Größenordnung fortlaufender Prosa.
- Der **Seitenwortschatz** allein verlangt nach diesem Test keinen eigenen Mechanismus; fortlaufender natürlicher Text erreicht ihn auch ohne Kapitelzuschnitt. Warum das Manuskript ihn hat, ist damit nicht erklärt.
- `local_repetition_befunde.md` nannte den größten Teil des Überschusses eine Eigenschaft von Folios und Abschnitten. Das bleibt als Messung; es unterscheidet das Manuskript nach dem vorliegenden Vergleich nicht von natürlichem Text.
- `scribal_line_befunde.md`: „`line` außerhalb“ gilt in homogenen Teilen gegen diese breitere Textauswahl nicht nach Regel; gegen Texte ohne die drei formelhaften hebräischen bleibt es in zwei Teilen offen (nachträglich). `rep` außerhalb ist für fortlaufenden Text bestätigt.
- Für Modelle: Ein Verfahren muss die Wiederholung im Abstand 1 und 2 **und** den Seitenwortschatz erzeugen. Naibbe in veröffentlichter Form tut beides nicht.

## 8. Dateien

`DESIGN.md`, `design.sha256`, `pages.py`, `run_test.py`, `synthetic_check.py`, `null_result.json`, `result.json`, `posthoc_sources.py`, `posthoc_sources_result.json`, `page_repetition_befunde.md`

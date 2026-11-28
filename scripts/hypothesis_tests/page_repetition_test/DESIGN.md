# Wiederholung je Seite: Manuskript gegen Prosa, Kapitel je Seite und Naibbe (Design, vor der Messung festgelegt)

Stand 28.11.2026 · **eingefroren (`design.sha256`), noch nicht gemessen** · Konsens-Export 9.16.0, Strom B, P-Loci · Registerurteil: unentschieden

## 1. Frage
Die Wörter des Manuskripts wiederholen sich unmittelbar und häufen sich auf Seiten und im Nahbereich. Erreichen das, in homogenen Teilen und bei gleichem Seiten- und Zeilenbild,

- **A** fortlaufender natürlicher Text,
- **B** natürlicher Text mit einem Kapitel je Seite (Thema je Seite, wie in einem Kräuterbuch),
- **C** Naibbe-Chiffretext, fortlaufend (C1) und mit einem Klartext-Kapitel je Seite (C2)?

## 2. Stellung dieses Tests
Folge von `scribal_line_test` und `local_repetition_test`. Dort mischten die vorab festgelegten Manuskriptproben Abschnitte und Sprachklassen, was `line` aufgebläht hat. Auf demselben Korpus entworfen, nach Sicht dieser Ergebnisse.

**Schon gesehen:**
- `rep`, `line`, `shift` der fünf Manuskriptteile (`posthoc_baselines.py`): informiert, keine unabhängige Prüfung der Manuskriptseite.
- Abstandsprofil und Folio-Mischen der gepoolten Testfolios (`local_repetition_test`).
- Bereiche von `rep` und `line` für 22 ReM-Texte bei 11.000 Wörtern mit echten Schreibzeilen.
- Unmittelbare Wiederholungsraten der 13 Referenztexte und des veröffentlichten Naibbe-Chiffretexts (`word_codebook_test`, Rohrate ohne Bezug auf Seiten).

**Neu:** `page` und `near` für alle Arme und die Manuskriptteile; Arm B; C1 und C2 auf dem Seitenbild des Manuskripts.

**Offenlegung, vor dem Einfrieren gelaufen:**
- Aufbaugrößen ausgezählt: Wörter, Seiten, Zeilen, Hände, Lagen, Kapitelzahlen und -längen.
- `synthetic_check.py`: nur synthetischer Text.
- `run_test.py --check`: Zuteilbarkeit der Kapitel und Zahl der Chiffre-Token je Seite, keine Kennzahlen.
- `run_test.py --smoke`: ganzer Ablauf auf erfundenen Wörtern an Stelle aller Texte, wenige Ziehungen.
- `run_test.py --null`: Kennzahlen des global gemischten Manuskripts (Abschnitt 5). Sie enthalten keine Wortfolge.

Keine Kennzahl wurde auf dem Manuskript in seiner Reihenfolge oder auf einem Kontrolltext berechnet.

## 3. Daten
### 3.1 Manuskript
Zeilen der Absatz-Loci (P) von Strom B. Teil = Abschnittsgruppe (`GROUP` aus `section_generator_test`) und Sprachklasse, mindestens 3.000 Wörter. Seite = Folioseite (z. B. `f1r`).

| Teil | Wörter | Seiten | Wörter je Seite: Median (min–max) | Zeilen | Hand (Wörter) | Lagen (Beinecke) |
|---|---|---|---|---|---|---|
| Kräuter / A | 7.896 | 95 | 82 (40–152) | 1.209 | 1: 7.012; 4: 593; ohne: 291 | I–VII, XV, XVI |
| nur Text / B | 6.764 | 15 | 453 (334–567) | 675 | 3: 1.208; X: 2.784; Y: 763; ohne: 2.009 | XIV, XVIII |
| Biologie / B | 6.262 | 19 | 320 (210–445) | 719 | 2: 6.262 | XIII |
| ohne Angabe / B | 5.045 | 11 | 449 (333–612) | 502 | ohne: 5.045 | XVIII |
| Kräuter / B | 3.456 | 32 | 102,5 (67–163) | 372 | 2: 2.785; 5: 552; ohne: 119 | IV–VIII, XVI |

Nicht dabei: Pharma / A (2.368 Wörter) und kleinere Teile. Nur Biologie / B ist zugleich in Hand und Lage einheitlich.

### 3.2 Gemeinsames Seitenbild
Jede Kontrolle wird je Teil in dessen Seiten- und Zeilenbild gegossen: gleiche Seitenzahl, gleiche Zeilenzahl, gleiche Wortzahl je Zeile. Echte Umbrüche der Kontrolltexte zählen nicht.

### 3.3 Arm A: fortlaufender Text
35 Texte, je die ersten N Wörter (N = Größe des Teils): die 22 Primärtexte aus `scribal_line_test` (ReM 2.1, Lesart `joined`, Lader `rem_lines.py`) und die 13 Referenztexte aus `word_codebook_test` (`SOURCES`: WLC, Mischna, Mischne Tora, Onkelos, Arabisch, Judäo-Arabisch, Dante, Boccaccio, Caesar, Vergil, Gesta, Hawaiisch, Dioskurides; Teile in Lader-Reihenfolge verkettet).

### 3.4 Arm B: ein Kapitel je Seite
| Quelle | Kapitel | in Frage für |
|---|---|---|
| Dioskurides, *De materia medica* (Kräuterbuch, griechisch) | 835 | alle fünf Teile |
| Mischna | 519 | alle fünf Teile |
| Gesta Romanorum (lateinisch) | 181 | alle fünf Teile |
| Macer Floridus (Kräuterbuch, lateinische Verse) | 77 | nur Kräuter / B |

- Reinigung wie in den Ladern von `reference_texts.py`. Kapitelgrenzen: Dioskurides `subtype="chapter"` (jedes Stück bis zur nächsten Kapitelgrenze), Mischna Zeilen `Chapter N` je Datei, Gesta `Cap. N.`, Macer mindestens zwei Leerzeilen hintereinander.
- Zuteilung: Seiten absteigend nach Wortzahl; jede erhält zufällig ein noch unbenutztes Kapitel mit mindestens so vielen Wörtern und davon den Anfang. Danach Manuskriptreihenfolge. 20 Ziehungen je Quelle und Teil (Seeds 0–19).
- Eine Quelle kommt für einen Teil in Frage, wenn die Zuteilung für alle Seiten aufgeht (geprüft mit `--check`, wie in der Tabelle).

### 3.5 Arm C: Naibbe
Chiffre, Tabellen und Buchstabenzuordnung wie eingefroren in `naibbe_cipher_test` und `mechanism_test` (Version 1, 52 Karten, Deck je Klartextzeile zu 50 Buchstaben neu).
- **C1:** die vier Klartexte aus Test 1 (Plinius, Mischna, Dante, Mischne Tora), Seeds 0–9, je die ersten N Chiffre-Token, ins Seitenbild gegossen. 40 Proben je Teil.
- **C2:** die Kapitelzuteilung aus Arm B für Mischna, Gesta und (wo möglich) Macer, 20 Ziehungen. Je Seite wird der Anfang desselben Kapitels verschlüsselt, bis die Seite voll ist (Chiffre-Seed = Ziehung × 1000 + Seitennummer). Dioskurides entfällt: keine Tabellen für Griechisch. Reicht ein Kapitel nicht für die Seite, bricht der Lauf ab. Geprüft mit `--check`: Jede Seite jeder Ziehung wird voll, das knappste Kapitel liefert das 2,35-Fache der nötigen Token.
- Die hebräischen Klartexte sind hier Eingaben eines Chiffre-Modells, keine Lesung des Manuskripts.

### 3.6 Nullkontrollen
- **N1:** Wörter des Teils global gemischt, 200 Seeds.
- **N2:** Glyphen-Markov-2 (`mech.Chain`), auf dem Teil gelernt, 100 Seeds, gleiches Seitenbild.

## 4. Kennzahlen
Alle ohne Zufall berechnet; „Zufall“ = Wahrscheinlichkeit, dass zwei verschiedene Token der Probe dasselbe Wort sind.

| Name | Definition | Stand |
|---|---|---|
| `rep` | Rate unmittelbarer Wiederholungen / Zufall (`measures.py`) | informiert |
| `line` | erwartete Wiederholungsrate beim Mischen innerhalb der Zeilen / Zufall (`measures.py`) | informiert |
| `page` | Anteil gleicher Wortpaare unter allen Paaren derselben Seite, über alle Seiten summiert / Zufall | neu |
| `near` | Anteil gleicher Paare im Abstand 2 bis 20 innerhalb der Seite / Erwartungswert desselben Anteils beim Mischen innerhalb jeder Seite | neu |

`page` misst den eigenen Wortschatz der Seite, `near` die Nähe darüber hinaus. `near` lässt Abstand 1 aus.

**Deskriptiv, ohne Regel:** Abstandsprofil d1 bis d51_200 (`copymodels.profile`); `shift`; `line / page`; absoluter Überschuss (Rate minus Zufall) zu allen vier; `page_q` (Zufall je Lage statt je Teil, nur Manuskript); nur Text / B getrennt nach Lage; `line` der ReM-Texte auf ihren echten Schreibzeilen bei Größe N; Ergebnisse je Quelle.

## 5. Unsicherheit und Teststärke
- **Manuskript:** Delete-d-Jackknife über Seiten wie in `replication_intervals` (d = 20 % der Seiten, gerundet; 200 Züge; Seed 7000 + Nummer des Teils; 95-%-Intervall). Brauchbar, wenn das Mittel der Züge höchstens einen Standardfehler vom Punktwert liegt.
- **Null zuerst (vor dem Einfrieren):** nur N1. Eine Zelle (Teil × Kennzahl) ist **zu schwach** und zählt nicht, wenn die obere Bandgrenze (97,5 %) der Null über 1,25 liegt (`page`, `near`, `line`) oder über 1,60 (`rep`). Diese Grenzen stehen vor dem Lauf fest und werden nicht angepasst.

**Ergebnis der Null (200 Mischungen, Band 2,5 bis 97,5 %; `null_result.json`, SHA-256 `c85eebcf6dfb1e57499be9bed0bd4c64bcbdec1bc1b3d675c00ca228a4dfbc4d`):** keine Zelle ist zu schwach, alle 20 zählen. Am nächsten an der Grenze liegen Kräuter / B bei `rep` (1,52 von 1,60) und `line` (1,215 von 1,25).

| Teil | `rep` | `line` | `page` | `near` |
|---|---|---|---|---|
| Kräuter / A | 0,741–1,242 | 0,874–1,133 | 0,959–1,044 | 0,947–1,049 |
| nur Text / B | 0,652–1,426 | 0,838–1,167 | 0,978–1,027 | 0,921–1,079 |
| Biologie / B | 0,751–1,216 | 0,897–1,103 | 0,978–1,021 | 0,933–1,055 |
| ohne Angabe / B | 0,537–1,492 | 0,795–1,189 | 0,973–1,037 | 0,914–1,114 |
| Kräuter / B | 0,529–1,521 | 0,805–1,215 | 0,933–1,075 | 0,895–1,113 |

## 6. Entscheidungsregeln
Je Arm (A, B, C1, C2), Teil und Kennzahl; Kontrollbereich = Minimum bis Maximum aller Proben des Arms für diesen Teil.
- **darüber:** Manuskriptzelle brauchbar und untere Intervallgrenze über dem Maximum.
- **erreicht:** Punktwert höchstens so groß wie das Maximum.
- **offen:** Punktwert über dem Maximum, Intervall überlappt es, oder Manuskriptzelle nicht brauchbar bei Punktwert darüber.

Urteil je Arm und Kennzahl, bei mindestens 3 zählenden Teilen:
- **„erreicht nicht“:** darüber in mindestens 80 % der zählenden Teile.
- **„erreicht“:** erreicht in mindestens 80 % der zählenden Teile.
- sonst **„gemischt“**.

Bei weniger als 3 zählenden Teilen gibt es kein Urteil.

Dazu je Zelle, ohne Regel: Anteil der Kontrollproben mit mindestens dem Manuskriptwert und Anteil der Teile, in denen das Manuskript unter dem Kontrollminimum liegt.

**Bedeutung, vorab festgelegt:**
- A erreicht `page` oder `line` nicht: Die Häufung liegt auch ohne Mischung von Abschnitten und Sprachen über fortlaufendem Text dieser Auswahl.
- B erreicht `page`: Der Seitenwortschatz trennt das Manuskript nicht von natürlichem Text mit einem Thema je Seite. B erreicht ihn nicht: Er ist stärker als in diesen Kapiteltexten.
- B erreicht `near` oder `rep` nicht: Thema je Seite allein genügt dafür nicht.
- C1 und C2 erreichen eine Kennzahl nicht: **Naibbe in der veröffentlichten Form** erzeugt sie nicht, auch nicht aus thematisch geordnetem Klartext. Das zählt gegen diese Prozedur bei dieser Kennzahl, nicht gegen verbose Chiffren allgemein.
- Kein Ausgang sagt, ob der Text Sinn trägt. Registerurteil: unentschieden.

## 7. Vorhersage (vor der Messung, Vertrauen niedrig bis mittel; * = informiert)
1.* A: `rep` „erreicht nicht“.
2.* A: `line` „erreicht“ oder „gemischt“.
3. A: `page` „gemischt“.
4. B: `page` „erreicht“.
5. B: `rep` „erreicht nicht“.
6. B: `near` „erreicht“.
7. C1: `page` und `near` „erreicht nicht“.
8. C1 und C2: `rep` „erreicht nicht“.
9. C2: `page` liegt im Median über C1, ist aber in höchstens zwei Teilen „erreicht“.
10. Mindestens 18 der 20 Zellen sind nicht „zu schwach“. (Mit der Null vor dem Einfrieren entschieden: eingetroffen, 20.)

## 8. Grenzen
- Die fünf Teile sind nicht unabhängig: gleiche Schrift, teils gleiche Hand und Lage. Zwei Teile enthalten mehrere Hände oder Lagen; das kann `page` erhöhen.
- Der Bereich von Minimum bis Maximum über viele Proben ist weit und begünstigt „erreicht“. Eine einzelne wiederholungsreiche Quelle kann ihn bestimmen; deshalb Ergebnisse je Quelle.
- Arm B nimmt Kapitelanfänge, nicht ganze Seiten eines historischen Buchs. Kapitel stehen zufällig, nicht in Buchreihenfolge. Drei bis vier Quellen.
- Das Seitenbild des Manuskripts wird den Kontrollen aufgezwungen; Schreibzeilen der Kontrollen gehen verloren.
- Mittelhochdeutsche Schreibvarianten und die Wortdefinition der Transkription (Strom B: alle Token aus Buchstaben, auch unsicher gelesene) beeinflussen den Zufallsbezug.
- Naibbe ohne Änderung: keine über mehrere Wörter festgehaltene Tabellenwahl, keine Silben- oder Wortcodes. Eine solche Variante wäre ein neues Design.
- Die sechs Standardkennzahlen (AUDIT.md, Track D) werden nicht neu gemessen; dieser Test fügt Wiederholungsmaße hinzu.
- Die Kennzahlen sind nicht unabhängig (synthetische Prüfung): Seitenwörter heben `rep`, `line` und `page`; direkte Kopien heben `rep` und `line`; Kopien aus Abstand 2 bis 20 heben `near` und `line`. Nur `near` blieb von reinen Seitenwörtern unberührt.
- Vier Arme, vier Kennzahlen, keine Korrektur für Mehrfachvergleiche.

## 9. Ablauf
1. Entwurf geprüft (erledigt).
2. Code auf synthetischem Text geprüft (erledigt, alle Prüfungen bestanden): Zufallstext ergibt für alle vier Kennzahlen im Mittel 1, auch bei 15 Seiten; eingebaute Seitenwörter heben `page` und lassen `near` bei 1; eingebaute Nachbarschaft hebt `near`.
3. Null N1 gelaufen, Zuteilbarkeit geprüft (erledigt).
4. Eingefroren: Hashes in Abschnitt 10, `design.sha256` (erledigt).
5. Ein Lauf von `run_test.py` ohne Argumente (`result.json`), danach Bericht. Registereintrag und Abbildungen erst danach.

## 10. Dateien und Hashes
`DESIGN.md`, `design.sha256`, `pages.py`, `run_test.py`, `synthetic_check.py`, `null_result.json`; nach dem Lauf `result.json`, `page_repetition_befunde.md`. Reproduktion: `VOYNICH_REPRO_OUT=<Ordner>` (siehe `word_order_paths.py`).

`run_test.py` prüft vor der Messung diesen Text gegen `design.sha256` und jede Eingabe gegen die folgende Tabelle (SHA-256; bei mehreren Dateien über die Inhalte in Pfadreihenfolge).

| Eingabe | SHA-256 |
|---|---|
| `pages.py` | `4685ad7f2a8507e50858040f2e3fe2a19f7e75621cc4d3ee55b680d6ed3b047f` |
| `run_test.py` | `6df0babe7774ae86187178175098e912c116d58c13a0f13ed4e7d885f7e424b5` |
| `measures.py` | `afc0c2202e8412e07789bd68e156ad7ffdf55f437bc32bf32dc097f1af3e436b` |
| `expect.py` | `1741461ebcf4dfe316714967d0cc0f596f715f589fc2c0a0e10c079b82319e63` |
| `copymodels.py` | `023ffd65d9e4732ff211f4e4e7bbc6ddc1f30fd9391b5f89152de75ed43957a0` |
| `naibbe_core.py` | `aa12a1cf5bf536d4838b4dd53b4961fb28da0c35bd1e2d16a4236d685ca3f61b` |
| `mech.py` | `48aa9b85f7de22c04b6f08ff2b512a6c08cf57807a3f7e2273a78a76ffd13ca4` |
| `metrics.py` | `294dd1ff7b9ffd24d7a04488dab1f69f0daa9a93a61841724ea9cdfff3c4927a` |
| `rem_lines.py` | `5f27ed124ddbffdd28f3dc1a4035a11885d33c1cc0b04c4b1328f8eef67f30fe` |
| `reference_texts.py` | `e2448b999e46387f4c9b9b50ee1c90284ccbebc58df3212de291db8c203e7e33` |
| `zipf_reference.py` | `644d5eaf2b29720d55295e37e4cb428921e551e0237439797f0b73a2e6404c04` |
| `word_order_paths.py` | `ebed3ec9bff70bf11f8f47a6f4902639b2a3d6aa32b2266049bbbb091072bc22` |
| `head_removal.py` | `0c5b1050bbb4f097dcf448aabaa6491f1fd94f49cf4eb50305072bb4577c04a9` |
| `stolfi.py` | `fe3aae2a9d27556e42c90f245dc4bc5d799732830f652ba2260d78ca4fb4f245` |
| `scribal_line_test/run_test.py` | `8462429af6b38596b9eb0477f9253ee0ccde50f34cba9049fd5de91dc0016b59` |
| `word_codebook_test/run_test.py` | `71ee1f03a97ba388a1e1c1c74bbdad1afe9e35a00c059ed7677847d2b3682fff` |
| `section_generator_test/run_test.py` | `071d5cdd119101420f27d96a341876e301cc8505f059bf13869c0c64fc4df91b` |
| `voynich_konsens.tsv` | `e6da9270d193bd46dc6c696427b66354599efb94cc08f9ba613cabb3aeb0142e` |
| `voynich_folio_meta.json` | `3630e11e29c2f6b1dab045b3e713df655dd0cae027ea3ac7d278cdb139eabd61` |
| `naibbe_tables.csv` | `4e7cfd54b7ec66515d39a51e11ec97e8e19b643b0b189124eebc3982e707dcec` |
| `naibbe design.json` | `a2a07257e2cc97becda9fcb93092067118900f320d62f77aac2359f5e74bfe6c` |
| `plaintext_latin_pliny` | `c90697d4148841ff266cdae8dedb0094cd62a8f9d9ded399bf0a6ad120ff7e4c` |
| `plaintext_hebrew_mishnah` | `30f099e232cc2d7fb605977a042f6dc55590dc0b16d0185c0fb5d47e8f7867f1` |
| `plaintext_italian_dante` | `fb78162b755d2f3a611fdbe9b71f0ed9008b238845f3c639360fa4473f5a0b4a` |
| `plaintext_hebrew_mishneh_torah` | `e33c8ab5c38de2df85162e8d847e3e05a4bb224ec0e666ea3acb381fd832cb99` |
| `corpus wlc` | `ff1926a42c1844b37da94fd73fb5f380b15172452c13bdeb3a68967b2dfb8383` |
| `corpus mishnah` | `ddfab8f50d8b684a2d1a1183515b26518c281bc0341f13de63b726ac4638b0ee` |
| `corpus mishnehTorah` | `65dc0c81106b2a393136bc5236e7c347f127ba9628b2c26847929a6a4e775172` |
| `corpus onkelos` | `40eafdb38f17e203075c401a633f4094fa57111f171e1378c2d98900cdbc1bd2` |
| `corpus arabic` | `7cd5618a5ee2c8a195fa552a46d46da333803671fe21227585981323ef371862` |
| `corpus judeoArabic` | `b3bbd5614265c7d1dba2627d06354a1d296853b3c85eeb79e6c15608a79c55cc` |
| `corpus dante` | `04214c6150619714fd1a8ef07760ab3f93a32a4bfe825e2b5fd7771ef7c7e69e` |
| `corpus boccaccio` | `8c7ebc9034fef058bcb8d1301923b7604a83e51526cce1785ce03535ff9035ff` |
| `corpus caesar` | `15ec3ef2a36352742ddb75d4f7da23a143899b6b60ee3a7ca3192d4917ca1568` |
| `corpus vergil` | `91a1882ad5c348c86120f5af374d38f2e35a18c044e077323ebb5aaa885dd09b` |
| `corpus gesta` | `765825a4533f08fe0eed9086aa5c4def4470bde517338a8d24db4825e1baeec9` |
| `corpus hawaiian` | `c0f7360a77f9714a490f930f7dff3566e7e40faa5830e249a43ccfbf6163ae1a` |
| `corpus greek` | `e2a2175c5ca1c1a2313c5816bc79c7fa1c9103766fcad193356d0c13ce6746bc` |
| `corpus macer` | `472ed4eb2c74a60b4e307cee61a58af612fe822d3fec861ad44d176a77cee5ff` |
| `corpus rem (22 files)` | `70770040b00898e02b5fb6c93585ac2d0339b3e8ee59023cac6a273d30d7c18d` |

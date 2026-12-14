# Label-Profil: Plan für den Folgetest (Länge, Lexikon, Abschnitt)

Ausgangspunkt: `label_randtest_befunde.md`, Ergebnis E0 (G = +0,493 Nat je Label, Delta_E = −0,121). Dieser Plan legt fest, was danach passiert und wie die offene Frage gebaut wird. Er ist noch kein eingefrorenes Design.

## 1. Reihenfolge

| Schritt | Was | Wo | Bedingung |
|---|---|---|---|
| 1 | Paket ablegen: Design, Befunde, Skripte, `frozen/`, `out/`, Hash-Datei | `scripts/hypothesis_tests/label_randtest/` | sofort |
| 2 | Basis prüfen (Abschnitt 2) | Folgetest, Variante V0 | vor dem Design |
| 3 | Folgetest entwerfen, Gate, einfrieren, eine Messung (Abschnitte 3 bis 6) | `scripts/hypothesis_tests/label_profile_test/` | nach 1 und 2 |
| 4 | Befund in die App: ein Finding in OP-A, keine Register-Zeile (Abschnitt 7) | `open-problems.data.js` | nach 3 |
| 5 | Test 2 (Label-Wort kehrt im Text der Seite wieder) | eigenes Design | unabhängig von 3; billig |
| 6 | Test 3 (blind codierte Objekte) | eigenes Design | nur wenn 3 ein Profil übrig lässt, das weder Länge, Lexikon noch Abschnitt ist |

Schritt 3 vor 5, weil sein Ergebnis bestimmt, wie Test 2 zu lesen ist: Wenn das Profil ein reines Lexikon ist, misst Test 2 dasselbe noch einmal.

## 2. Basis: eine Abweichung klären

- Das Design nennt die Basis „API 9.25.1“ und sagt zugleich, 35 Kreisdiagramm-Loci stünden noch als Textzeilen in der Referenz. Im Repo sind sie seit 9.25.1 als `circle` bzw. `radial` klassiert (Overrides in `locus-classes.data.js`). Der Snapshot stammt also vermutlich von einem Stand vor den Overrides.
- Auf die Labelmenge L hat das keinen Einfluss: Keiner der 35 Loci ist ein Einzeltoken-Locus der Klasse label. Die Referenz P schrumpft um etwa 1 % der Zeilen.
- **Folge:** Der Folgetest nimmt `workfiles/voynich_corpus.tsv` (Kopfzeile „API 9.25.1“, Hash in der Manifest-Datei) als Basis und rechnet V0 (das ursprüngliche G) darauf neu. Erwartung: G bleibt im Intervall 0,40 bis 0,59. Weicht es ab, ist das ein eigener Befund.
- Die eine Messung des ersten Tests bleibt gültig; V0 ist eine Replikation auf geänderter Referenz, keine zweite Messung desselben Tests.

## 3. Die Frage

E0 sagt: Anfangs- und Endeinheit der Einzelwort-Labels folgen weder Zeilenanfang, Zeilenende noch innerer Wortmitte des Fließtexts. Vier Erklärungen sind mit E0 vereinbar:

| Kürzel | Erklärung | Was sie vorhersagt |
|---|---|---|
| W | Wortlänge: Labels sind länger (4,9 gegen 3,9 Einheiten), und Länge hängt an Anfangs- und Endeinheit | G verschwindet, wenn die Referenz auf dieselbe Längenverteilung gebracht wird |
| X | Lexikon: dieselben Wortformen kehren als Labels wieder | G verschwindet, wenn Trainings- und Testlabels keine Wortform teilen |
| S | Abschnitt oder Thema: die Referenz kennt nur Sprache A und B | G verschwindet, wenn die Referenz je Abschnitt gebildet wird |
| P | Profil eigener Art (Register) | G bleibt unter W, X und S zusammen, und das Profil ist über Abschnitte hinweg gleich |

Der Test kann nur W, X und S ausschließen oder bestätigen. P ist der Rest, kein positiver Nachweis eines Registers.

## 4. Statistik (Vorschlag)

Gleiche Maschinerie wie im Randtest: Slot-Profil mit 13 Klassen, geschachteltes Modell, G als Mittel je Label der log-Wahrscheinlichkeitsdifferenz, Bootstrap über Folios, Kreuzanpassung über Testgruppen. Nur die Referenz oder die Faltung ändert sich je Variante.

| Variante | Änderung gegenüber V0 |
|---|---|
| V0 | Basis nachgerechnet (Abschnitt 2) |
| VW | Referenzverteilungen je Längenklasse (Einheiten: ≤ 3, 4, 5, 6, ≥ 7); jedes Label gegen die Verteilung seiner Längenklasse. Klassen mit weniger als 100 Referenztoken werden mit der Nachbarklasse vereint |
| VX | Faltung nach Wortform: kein Wort-Typ liegt zugleich in Anpassung und Bewertung. Zusatz: nur Hapax-Typen (Wortform kommt als Label genau einmal vor) |
| VS | Referenz je Abschnitt statt je Sprachklasse; Abschnitte aus `voynich_folio_meta.json` (Feld `subject`: herbal, biological, pharmaceutical, zodiac/astronomical/cosmological/stars, text only). Dünne Abschnitte werden mit der Gesamtreferenz geschrumpft: (n·p_s + k·p_alle)/(n + k), k vorab festgelegt |
| VWXS | alle drei zugleich |

Entscheidungsgröße je Variante: r = G_Variante / G_V0, mit Bootstrap-Intervall.

| r (untere Intervallgrenze) | Lesart |
|---|---|
| ≥ 0,5 | die Erklärung trägt höchstens die Hälfte |
| zwischen 0,2 und 0,5 | teilweise |
| Intervall liegt ganz unter 0,2 | die Erklärung trägt den größten Teil |

Schwellen vorab; sie sind Konvention, nicht aus Daten.

**Homogenität (zusätzlich, für P):** o-Anteil der ersten Einheit je Abschnitt und die Jensen-Shannon-Distanz der Label-Profile zwischen den Abschnitten, gegen eine Permutation der Labels über Abschnitte. Hinweis aus den Befunden: Der o-Anteil je Folio reicht von 0,11 bis 1,0; die Schwankung ist also schon sichtbar und ist im Offenlegungsabschnitt des Designs zu nennen.

**Entscheidung nach Tabelle:**

| VWXS-r | Homogenität | Ergebnis |
|---|---|---|
| ≥ 0,5 | gleich über Abschnitte | **P**: Profil, das Länge, exakte Wortformen und Abschnitt nicht erklären |
| ≥ 0,5 | verschieden | **PS**: Profil bleibt, aber je Abschnitt eigen (Themeneffekt oberhalb der Referenzbildung) |
| unter 0,5 | beliebig | **W/X/S**: die Variante mit dem kleinsten r nennen; bei mehreren gleich: gemeinsam |

## 5. Gate (nur Simulation, vor der Messung)

Je eine Welt pro Erklärung auf der echten Folio-Struktur der Labels, dazu ein Profil eigener Art:

| Welt | Bau | Erwartung |
|---|---|---|
| WL | Labels = innere Fließtextwörter mit der Längenverteilung der Labels | V0 hoch, VW nahe 0 |
| WX | Labels aus kleinem Wortschatz (so viele Typen wie echte Typen), jeder Typ mehrfach, mit eigenem Profil | V0 hoch, VX nahe 0 |
| WS | je Abschnitt eigene Tabelle, sonst kein gemeinsames Profil | V0 hoch, VS nahe 0 |
| WP | gemeinsame eigene Tabelle über alle Abschnitte, Länge und Lexikon wie im Fließtext | alle Varianten hoch |

- **Gates:** Falschalarm je Variante in der eigenen Welt (Variante meldet „trägt nicht“, obwohl die Erklärung gilt) ≤ 5 %; Teststärke in WP (Variante meldet „trägt nicht“, wenn das Profil gemeinsam ist) ≥ 80 %. Beide Fehlerrichtungen, sonst ist eine Variante entweder blind oder geschwätzig.
- Die Stärke von G (0,05 bis 0,5 Nat) wird variiert, weil der echte Wert von 0,49 sonst jede Welt trivial macht. Das Gate gilt für die Nachweisgrenze, nicht für den beobachteten Wert.
- Warnung aus dem Randtest: Trockenläufe mit Labels aus dem Gesamtkorpus erzeugten G > 0 (Stratum-Effekt). Pseudo-Labels in WL, WX und WS müssen aus dem Stratum der Referenz gezogen werden, auf die sie bewertet werden.

## 6. Offenlegung und Grenzen (vorab)

- **Gesehen vor dem Einfrieren:** alle Ergebnisse des Randtests, einschließlich der beschreibenden (Klassenanteile, o-Anteil je Folio, Strata einzeln, Wortlängen). Der Folgetest ist damit informiert und nicht vorregistriert im strengen Sinn; das ist im Design zu sagen.
- **Länge ist teils selbst Register.** Wenn Labels länger sind, weil sie Labels sind, nimmt VW ein echtes Merkmal weg. r(VW) < 0,5 heißt dann „Länge und Profil hängen zusammen“, nicht „Artefakt“.
- **X prüft nur exakte Wortformen.** Wortfamilien (otoldy, otaldy, okaldy) trennt die Faltung nicht; diese Familien sind selbst die auffällige Morphologie.
- **S ist an die Abschnitte der Metadaten gebunden.** Einige Abschnitte haben nur zwei Folios (stars) oder sind nach Folio-Metadaten zusammengelegt. Labels liegen vor allem in wenigen Abschnitten (Pharma, Astro, Kosmo, Rosetta), die Referenz je Abschnitt ist dort teils dünn.
- **Labeltypen:** Einzelwort-Labels der Buchstaben S, L, X, B und weiterer stehen in einer Menge. Deskriptiv: G je Locus-Buchstabe. Ist es ein einzelner Typ, ändert sich die Lesart.
- **Mehrteilige Label-Loci (182)** bleiben draußen.
- Petersen wird nicht verwendet.

## 7. Wo das Ergebnis in der App landet

- **Open Problem OP-A** (Randglyphen) bekommt ein Finding: „Labels sind kein Randeffekt“ (T2 nein, Delta_E −0,121) mit dem Eigenprofil (o-initial 57 %), Test-IDs und Grenzen. Der Folgetest ergänzt oder ersetzt dasselbe Finding, kein neuer Absatz.
- **Keine Zeile in `TEST_REGISTER`:** Das Register führt Verdikte der Modelle (`against`, `undecided`). Der Randtest und der Folgetest prüfen eine Eigenschaft des Korpus, kein Modell.
- **Paket:** Design-Hash und Status im Paket-README; die Befunddatei bleibt der einzige Ort der vollen Zahlen.
- **Kein Eingriff in die Klassifikation:** Das Ergebnis bestätigt, dass Labels aus den Positionszählern bleiben, und liefert keinen Grund, `locus-classes.data.js` zu ändern.

## 8. Aufwand und Ablauf

```bash
python3 -I ll_fetch.py workfiles/voynich_corpus.tsv   # Snapshot aus dem Workfile statt aus API-Antworten
python3 -I ll_freeze.py                               # frozen/design.json, design.sha256
python3 -I ll_run.py --verify-only                    # Hashes und Gate prüfen, nichts messen
python3 -I ll_gate.py                                 # Simulation
python3 -I ll_run.py                                  # eine Messung; bricht ab, wenn result.json existiert
```

Die Maschinerie (`lr_*.py`) wird wiederverwendet, nicht kopiert: Slot-Profil, Kreuzanpassung und Bootstrap liegen in einem Modul, die Varianten sind Parameter.

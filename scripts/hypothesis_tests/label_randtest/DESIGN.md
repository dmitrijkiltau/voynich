# Label-Randtest: Sind Einzelwort-Labels ein Randeffekt des Fließtexts, oder haben sie ein eigenes Profil?

Design hash (SHA-256 von `frozen/design.json`): `082b695a46efa151ec0b4e43d41b714f24135bf833f1a283e0cfa12ce43c3410`

Status: Gate bestanden (11.12.2026), Messung gemacht (11.12.2026), Ergebnis E0, siehe `label_randtest_befunde.md`

Basis: API 9.25.1 (Snapshot `frozen/snapshot.json`, SHA-256 `0c8ba601855ea444113c0958d49c602cff280b25cb5bfe0dfc062ce657ef9447`). Erst seit 9.25.1 sind Label-Loci (class = label) sauber von Textzeilen getrennt.

Offenlegung: Vor dem Einfrieren habe ich gesehen und berechnet: (a) die Befunde zu otoldy (11 Belege, davon 5 Labels auf f82v, f89r1, f89r2, f99r, f99v) mit den Geschwister-Labels dieser Gruppen (etwa 30 Wörter, zum Beispiel okchshy, qkol, oldam, ararchodaiin, otaramy, otor.chy) und die Randanteile der Wortklasse o-t/k-…-dy im Fließtext (2,2 % Zeilenanfang gegen 11,6 % im Schnitt); (b) Strukturzahlen: 861 Einzelwort-Labels auf 57 Folios (Strata A 213, B 260, ohne Sprache 388), größtes Folio (fRos) 9,8 %, wirksame Folio-Zahl 31,5, 182 mehrteilige Label-Loci, 3.867 Referenzzeilen; (c) Simulationen: Pilotläufe nur auf simulierten Welten und ein Trockenlauf der Messung mit Pseudo-Labels aus zufälligen inneren Wörtern des Fließtexts (kein echtes Label); (d) **kein** Wert von G, Delta_E, Mischungsgewichten oder einer Verteilung der Labels über die Slot-Klassen wurde auf echten Labels berechnet.

Änderungen am Design vor dem Einfrieren, alle aus Simulationen: (1) Die erste Fassung des Gates nahm einen Randanteil von 50 % (Welt R) und eine Distanz von 0,03 Nat (Welt O). Pilotläufe (100 Wiederholungen) zeigten Teststärken von 31 % bzw. 26 %; für die Gates sind jetzt 70 % und 0,10 Nat gesetzt (Teststärke 100 % bzw. 95 %). Die schwächeren Welten bleiben als Nachweisgrenze im Gate (R5, O6). (2) Das Eigenprofil ist als geschachteltes Modell gebaut (Mischung plus freie Tabelle), nicht als Vergleich mit einer eigenen Verteilung, damit die Mischung eine Teilmenge des erweiterten Modells ist. (3) Beim Trockenlauf mit Pseudo-Labels aus zufälligen inneren Wörtern lag G bei +0,027 (p = 0,02), obwohl dort kein Eigenprofil besteht. Ursache: Die Pseudo-Labels stammten aus dem Gesamtkorpus, die Referenz ist je Stratum; die Abweichung zwischen beiden erscheint als Eigenprofil. Das ist eine Eigenschaft von T1 (siehe Grenzen), kein Fehler im Code; das Design ist deshalb nicht geändert.

## 1. Frage

Seit 9.25.1 zählen die Positionsstatistiken der App nur noch Textzeilen. Einzelwort-Labels stehen gleichzeitig am Anfang und am Ende ihrer Zeile. Das Wort einer Label-Zeile müsste, wenn die bekannten Randallographen (Anfang: `p`, `t`, `y`, `d`, `s`; Ende: `m`) nur an der Position hängen, beide Randprofile zugleich tragen.

Der Test fragt: Lassen sich die Anfangs- und Endeinheiten von Einzelwort-Labels als Randprofil des Fließtexts lesen, oder als Profil innerer Wörter, oder haben sie ein Profil, das keines davon erklärt?

- **M:** Labels wie innere Wörter, weder Randprofil noch eigenes Profil.
- **R:** Labels sind mit dem Randprofil vereinbar, kein eigenes Profil darüber hinaus.
- **ER:** eigenes Label-Profil über der Mischung, und näher am Rand- als am Mittemodell.
- **E0:** eigenes Label-Profil, das nicht randartig ist.

## 2. Daten

- **Labelmenge L:** Loci mit class = label und genau einem Token (861). Beobachtungseinheit ist das Wort, Cluster ist das Folio.
- **Referenz P:** Loci mit class = text, role = line und mindestens 4 Token (3.867). Anfang = erstes Token der Zeile, Ende = letztes, Mitte = innere Token.
- **Strata:** A und B nach languageClass des Folios; Folios ohne languageClass (388 Labels) lesen gegen die Referenz aus allen Folios.
- **Slot-Profil:** erste und letzte Glyph-Einheit des Wortes (Einheiten wie `hapax_name_test.units`); je Slot die 12 häufigsten Einheiten der inneren Token der Referenzzeilen, Rest = other (13 Klassen).
- **Referenzverteilungen:** je Stratum, Slot und Position (Anfang, Ende, Mitte) mit Zusatz 0,5 je Klasse.

## 3. Statistik

- **Randmodell:** erste Einheit des Labels ~ erste Einheit der Zeilenanfangs-Token; letzte Einheit ~ letzte Einheit der Zeilenend-Token. **Mittemodell:** beide ~ innere Token.
- **Delta_E** = Mittel je Label der log-Wahrscheinlichkeit des Randmodells minus der des Mittemodells (Summe beider Slots).
- **Eigenprofil G:** Je Slot eine Mischung aus Anfang, Ende und Mitte (Gewichte per EM) gegen dieselbe Mischung plus eine freie Klassentabelle (Zusatz 0,5). Anpassung auf den Trainingsfolios, Bewertung auf den Folios der Testgruppe (10 Gruppen, Folios nach SHA-256 geordnet und reihum verteilt). G = Mittel je Label der Differenz der log-Wahrscheinlichkeiten, Summe beider Slots.
- **T1:** G > 0. **T2:** Delta_E > 0. Beide: Bootstrap über Folios (10.000 Ziehungen), einseitig, p ≤ 0,01. **N:** Delta_E < 0 mit p ≤ 0,01.
- Ohne Korrektur für mehrfache Vergleiche; T1 und T2 sind die beiden Entscheidungen.

## 4. Entscheidungsregeln (vorab)

| T1 (G > 0) | T2 (Delta_E > 0) | Ergebnis |
|---|---|---|
| nein | nein | **M**: Labels wie innere Wörter |
| nein | ja | **R**: mit dem Randprofil vereinbar, kein Eigenprofil darüber hinaus |
| ja | ja | **ER**: Eigenprofil, und näher am Rand- als am Mittemodell |
| ja | nein | **E0**: Eigenprofil, nicht randartig |

Beschreibend, nicht entscheidend: Mischungsgewichte je Slot; Delta_E je Slot und je Stratum; Gegenprobe mit vertauschtem Rand (erste ~ Zeilenende, letzte ~ Zeilenanfang); Klassenbeiträge je Slot; nur sichere Token; Wort-Typen einmal gezählt (erste Fundstelle); mehrteilige Label-Loci (erstes Token gegen Anfang, letztes gegen Ende, innere gegen Mitte); größter Folio-Anteil und wirksame Folio-Zahl.

## 5. Gate (nur Simulation, vor der Messung)

Welten auf der echten Folio-Struktur der Labels und den echten Referenzverteilungen, nur Klassen, kein echter Label-Wert:

- **M:** beide Slots ~ Mitte. **R:** erste ~ 70 % Anfang + 30 % Mitte, letzte ~ 70 % Ende + 30 % Mitte.
- **O:** wie R, plus Anteil kappa aus einer eigenen Dirichlet(3 mal Mitte)-Tabelle; kappa so kalibriert, dass die Kullback-Leibler-Distanz zur besten Mischung 0,10 Nat je Label beträgt.
- **CM, CR:** wie M und R, aber je Folio eine eigene Tabelle aus Dirichlet(30 mal Basis).
- Nur beschreibend (Nachweisgrenze): **R5** (Randanteil 50 %) und **O6** (0,06 Nat).
- **G1:** Teststärke T1 in O ≥ 80 %. **G2:** Falschalarm T1 in M, R, CM, CR je ≤ 2 %. **G3:** Teststärke T2 in R ≥ 80 %. **G4:** Falschalarm T2 in M und CM je ≤ 2 %.
- Wiederholungen: M, R, O, CM, CR je 300, R5 und O6 je 200; je 1.000 Bootstrap-Ziehungen.

**Ergebnis des Gates:** bestanden.

| Welt | T1 | T2 | N | G (Mittel) | Delta_E (Mittel) |
|---|---|---|---|---|---|
| M | 0,0 % | 0,0 % | 100 % | −0,009 | −0,694 |
| R | 0,0 % | 100 % | 0 % | −0,009 | +0,404 |
| O | 95,3 % | 59,7 % | 1 % | +0,090 | +0,158 |
| CM | 0,0 % | 0,0 % | 100 % | −0,019 | −0,686 |
| CR | 0,0 % | 100 % | 0 % | −0,020 | +0,407 |
| R5 (beschr.) | 0,0 % | 32,5 % | 0 % | −0,010 | +0,093 |
| O6 (beschr.) | 60,0 % | 85,0 % | 0 % | +0,040 | +0,232 |

## 6. Vorhersage (vor der Messung, teilweise informiert, siehe Offenlegung)

M 0,20 · R 0,10 · ER 0,20 · E0 0,50. T1 ja 0,70, T2 ja 0,30.

## 7. Grenzen (vorab)

- **Nachweisgrenze (Gate):** Ein Randanteil von 50 % wird nur in 33 % der Wiederholungen als T2 erkannt, ein Eigenprofil von 0,06 Nat in 60 % als T1. R und M sind unterhalb dieser Größen nicht zu unterscheiden; „kein Eigenprofil“ heißt: keines über etwa 0,06 bis 0,10 Nat je Label.
- **T1 ist nicht „Label-Register bewiesen“.** Ein Eigenprofil kann auch ein Label-Lexikon sein (wiederkehrende Wörter wie Sternnamen), ein Abschnittseffekt (die Referenz kennt nur Sprache A und B, nicht Thema oder Sektion) oder eine Abweichung des Stratum-Mixes (siehe Trockenlauf). Die Variante mit Wort-Typen prüft nur das Lexikon.
- **Das Gate gilt für Dirichlet-Tabellen auf den Klassen.** Erste und letzte Einheit sind in den Simulationen unabhängig; im echten Wort hängen sie zusammen.
- **Das Randmodell ist das Fließtext-Profil**, das selbst bekannte Randallographen enthält (`m` am Ende, `p`, `t`, `y`, `d`, `s` am Anfang). R sagt nur, dass die Labels diesem Profil näher liegen als dem der inneren Wörter, nicht, dass sie am selben Mechanismus hängen.
- **Referenzrauschen:** Die Referenzverteilungen sind aus 1.419 bis 3.867 Anfangs- und Endtoken geschätzt; ihre Unsicherheit geht nicht in den Bootstrap ein.
- **Cluster:** 57 Folios, wirksame Folio-Zahl 31,5; fRos liefert 9,8 % der Labels. Der Bootstrap über Folios ist gegen die Struktur gesetzt, nicht gegen Abhängigkeit innerhalb eines Folios über die Folio-Tabelle hinaus (Welten CM und CR prüfen nur diese).
- **Mehrteilige Label-Loci (182)** gehen nicht in T1 und T2 ein.
- **Eine Basis:** API 9.25.1. Die Klassifikation der Loci (text, label, circle, radial) ist die der App; die 35 fälschlich als Text geführten Kreisdiagramm-Loci aus 9.25.0 sind in dieser Basis bereits umklassiert und stehen nicht in der Referenz (Nachprüfung 11.12.2026: Locus-Klassen und Referenz identisch mit `workfiles/voynich_corpus.tsv` 9.25.1). Ein Strom, ein Export.
- Der Petersen-Verweis wird nicht verwendet.

## 8. Ablauf

```bash
python3 -I lr_fetch.py <ordner_mit_api_antworten>   # schreibt frozen/snapshot.json
python3 -I lr_freeze.py              # schreibt frozen/design.json und design.sha256
python3 -I lr_run.py --verify-only   # prüft Hashes und Gate, misst nichts
python3 -I lr_gate.py                # Simulation, schreibt out/gate_result.json
python3 -I lr_run.py                 # die eine Messung, schreibt out/result.json; bricht ab, wenn result.json existiert
```

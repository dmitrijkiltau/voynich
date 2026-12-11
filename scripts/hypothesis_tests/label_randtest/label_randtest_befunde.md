# Label-Randtest: Befunde

Design: `DESIGN.md`, Design-Hash `082b695a46efa151ec0b4e43d41b714f24135bf833f1a283e0cfa12ce43c3410`
Basis: API 9.25.1 (Snapshot-SHA-256 `0c8ba601…ef9447`), 861 Einzelwort-Labels auf 57 Folios, Referenz 3.867 Textzeilen (≥ 4 Token)
Abweichungen vom Design: keine. Gate bestanden (G1 bis G4), eine Messung, `out/result.json`.
Petersen-Referenz: nicht verwendet.

## 1. Ergebnis (eingefroren)

**E0: Die Labels haben ein eigenes Anfangs- und Endprofil, und es ist nicht randartig.**

| | Schätzwert | 95-%-Intervall (Folio-Bootstrap) | p | Entscheidung |
|---|---|---|---|---|
| T1: Eigenprofil G (Nat je Label) | **+0,493** | 0,402 bis 0,594 | < 0,001 (kleinster möglicher Wert 0,0001) | ja |
| T2: Delta_E, Rand gegen Mitte (Nat je Label) | **−0,121** | −0,240 bis +0,024 | p(T2) = 0,955; p(N) = 0,045 | nein; N (nicht randartiger als Mitte) auf 0,01 nicht erreicht |

Zum Vergleich: Im Gate lag G in der Welt „Eigenprofil von 0,10 Nat“ bei +0,090; hier ist G rund fünfmal so groß. Die Mischung aus Anfang, Ende und Mitte erklärt die Labels kaum: Im erweiterten Modell trägt die freie Tabelle 95 % (erste Einheit) und 97 % (letzte Einheit) des Gewichts.

## 2. Vorhersage gegen Ergebnis

Vorhersage (vor der Messung, teilweise informiert): E0 0,50 · M 0,20 · ER 0,20 · R 0,10; T1 ja 0,70, T2 ja 0,30. Eingetreten: E0 mit der höchsten Einzelwahrscheinlichkeit, T1 ja und T2 nein, beide in der vorhergesagten Richtung. Ein Treffer bei 0,50 ist kein starker Beleg für die Vorhersagequalität; die Größe von G lag weit über dem, was ich erwartet hatte.

## 3. Kritische Würdigung

**Was den Befund stützt**
- **Pipeline-Kontrolle (nachträglich, nicht eingefroren):** 30 Wiederholungen mit Pseudo-Labels aus inneren Fließtext-Wörtern desselben Folios (bei 20 Folios ohne Fließtext aus dem Stratum) geben G im Mittel −0,014 (Spanne −0,025 bis +0,005) und Delta_E −0,68. Die Rechnung erzeugt ohne echten Label-Effekt also kein positives G. Das ist die Gegenprobe zum früheren Trockenlauf, bei dem Pseudo-Labels aus dem Gesamtkorpus G = +0,027 ergeben hatten.
- **Streuung über Folios:** G ist bei 50 von 57 Folios positiv. Die größten Beiträge: f72v1 (30 Labels) und fRos (84 Labels) mit je rund 6,5 % von G. Ohne fRos: G = +0,506; ohne die drei größten Beiträge (f72v1, fRos, f69v): +0,473; ohne fRos und f66r: +0,528. Der Befund hängt an keinem einzelnen Folio.
- **Strata einzeln:** A +0,411, B +0,296, ohne Sprachklasse +0,672; alle p < 0,001. In A und B zusammen: +0,413.
- **Wort-Typen und sichere Token:** nur erste Fundstelle je Wortform (660 Typen): G = +0,430, p < 0,001; nur sichere Token (752 Labels): G = +0,523, p < 0,001. Der Befund ist also nicht allein Wiederholung identischer Wortformen oder unsicherer Lesungen.
- **Vertauschter Rand** (erste Einheit gegen Zeilenende, letzte gegen Zeilenanfang): Delta_E = +0,022, p = 0,196; die Rand-Reihenfolge spielt keine erkennbare Rolle.

**Was er nicht zeigt**
- **E0 sagt nur „anders als alle drei Referenzprofile“**, nicht warum. Ein eigenes Label-Register, ein Label-Lexikon (wiederkehrende Wortfamilien), ein Abschnitts- oder Themeneffekt (die Referenz kennt nur A und B, nicht Sektion oder Gegenstand) und eine bloße Wortlängen-Abweichung sind mit dem Ergebnis vereinbar. Zur Wortlänge: Labels haben im Mittel 4,9 Glyph-Einheiten, innere Fließtext-Wörter 3,9. Der Test hat dafür keine Kontrolle; ob die Längendifferenz das Profil mit erzeugt, ist offen.
- **Welcher Slot G trägt, habe ich nicht getrennt berechnet.** Die Klassenanteile sprechen für beide Slots, am deutlichsten für den ersten (siehe 4).
- **N ist nicht entschieden** (p = 0,045 gegen die Schwelle 0,01). „Weniger randartig als die Mitte“ ist damit nicht belegt, T2 = nein heißt nur: nicht randartiger als die Mitte.
- Die Gate-Grenzen gelten weiter: unterhalb von etwa 0,06 Nat und 50 % Randanteil nicht nachweisbar; hier nicht einschlägig, weil der Effekt weit darüber liegt.

## 4. Beschreibende Ergebnisse (nicht entscheidend)

**Erste Einheit** (Anteil bei Labels, gegen innere Wörter und Zeilenanfänge im Fließtext, Stratum „alle Folios“):

| Einheit | Labels | Mitte | Zeilenanfang |
|---|---|---|---|
| **o** | **57,1 %** | 21,4 % | 12,9 % |
| ch | 4,5 % | 18,3 % | 3,1 % |
| q | 1,3 % | 16,8 % | 13,1 % |
| sh | 1,5 % | 10,3 % | 4,8 % |
| d | 9,9 % | 7,7 % | 15,4 % |
| y | 9,3 % | 3,5 % | 14,4 % |
| s | 5,5 % | 2,2 % | 10,0 % |
| t | 0,9 % | 1,9 % | 9,8 % |

- Das Label-Profil gleicht weder dem Zeilenanfang (dort q, d, y, s, t) noch der Mitte (dort o, ch, q). Dominant ist `o` am Wortanfang. Dieser Anteil liegt in 37 von 41 Folios mit mindestens 8 Labels über dem Mitte-Wert (Spanne je Folio 0,11 bis 1,0, Median 0,64); unter den Wort-Typen sind es 55,2 %.
- Nach `o` folgen bei Labels `k` (34 %) und `t` (32 %), in der Mitte `k` (30 %) und `t` (28 %). Der o-k/t-Anteil ist demnach nicht die Besonderheit; die Besonderheit ist, dass fast alle Label-Wörter damit beginnen.

**Letzte Einheit:** `y` 44,9 % (Mitte 42,7 %, Zeilenende 38,9 %), `l` 13,8 %, `r` 12,3 % (Mitte 15,1 %). Der Zeilenend-Allograph `m` ist bei Labels selten (4,5 % gegen 17,3 % am Zeilenende). `aiin` ist bei Labels seltener (3,1 % gegen 10,3 % in der Mitte), „other“ häufiger (4,3 % gegen 0,6 %). Diese Abweichungen sind kleiner als die der ersten Einheit.

**Andere beschreibende Größen:**
- Delta_E je Slot: erste Einheit −0,087 (95-%-Intervall −0,205 bis +0,056), letzte Einheit −0,034 (−0,092 bis +0,024), beide nicht von 0 unterscheidbar.
- Delta_E je Stratum (nicht frozen als Entscheidung): A +0,030, B −0,060, ohne Sprachklasse −0,245; im Stratum ohne Sprachklasse allein wäre N auf 0,01 erreicht (p = 0,0005). Dort liegt der Vergleich gegen die gemischte Referenz; das ist nachträglich und nicht belegt.
- Mehrteilige Label-Loci (182, nicht in T1 und T2): erstes Token Anfang gegen Mitte −0,14; letztes Token Ende gegen Mitte +0,21; innere Token (n = 45) −0,70 und −0,21. Ohne Test, kleine Zahlen; kein Beleg für oder gegen eine Zeilenstruktur der mehrteiligen Labels.

## 5. Befunde

1. **Einzelwort-Labels folgen weder dem Zeilenanfangs- noch dem Zeilenend-Profil des Fließtexts und auch nicht dem der inneren Wörter** (T1, G = +0,49 Nat je Label, robust gegen Folio, Stratum, Wort-Typ und Sicherheit der Lesung).
2. **Die erste Glyph-Einheit der Labels ist zu 57 % `o`** (Fließtext-Mitte 21 %, Zeilenanfang 13 %). Das ist das auffälligste Merkmal und trägt vermutlich den größten Teil von G.
3. **Labels sind als Randeffekt nicht erklärbar** (T2 nein; vertauschter Rand ebenfalls ohne Wirkung). Das stützt die frühere Entscheidung, Label-Loci aus den Positionszählern des Fließtexts herauszuhalten (9.25.0 / 9.25.1).
4. **Offen**, ob das Label-Profil ein Register, ein Lexikon oder ein Thema-/Abschnittseffekt ist und ob die Wortlänge mitwirkt; dieser Test kann es nicht trennen.

## 6. Korrekturen

An früheren Befunden: keine. Die Aussage aus `otoldy_befunde.md`, der Label-Anteil von otoldy sei nicht spezifisch, bleibt bestehen und wird gestützt: Labels beginnen allgemein mit `o`, und o-t/k-dy-Wörter wie otoldy passen in dieses Profil.

## 7. Basis-Nachprüfung (11.12.2026)

Das Design nannte als Grenze, 35 Kreisdiagramm-Loci stünden noch als Textzeilen in der Referenz. Das war falsch formuliert: Der Snapshot ist die bereinigte 9.25.1. Abgleich mit `workfiles/voynich_corpus.tsv` (9.25.1): gleiche Klassenzahlen (text 4.069, label 1.071, radial 113, circle 109), gleiche Klasse und Rolle und gleiche Tokenzahl bei allen Loci, identische Referenzmenge (3.867 Zeilen), identische Menge der 861 Einzelwort-Labels (gleiche Wortliste). Eine Neuberechnung auf der TSV liefe auf denselben Eingangsdaten; das Ergebnis ändert sich dadurch nicht. Die Ergebnisse oben bleiben unverändert. Das Design ist in diesem Punkt korrigiert, der Design-Hash ist davon nicht berührt (die Markdown-Dateien gehen nicht in den Hash ein). Nicht neu geprüft habe ich einzeln, ob die 35 umklassierten Loci in der App-Überschreibungsliste vollständig sind; das ist hier nicht nötig, weil Klassen und Referenz dem veröffentlichten Korpus entsprechen.

## 8. Nicht eingefrorene Nachanalysen (als solche markiert)

`lr_posthoc.py`: Strata einzeln, Folio-Beiträge, Ausschluss großer Folios, Pseudo-Label-Kontrolle, Klassenanteile, Wortlänge. `lr_posthoc2.py`: o-Anteil je Folio, zweite Einheit nach `o`. Beide nach der Messung geschrieben, ändern das frozen Ergebnis nicht. Ergebnisse: `out/posthoc.json`, `out/result.json`.

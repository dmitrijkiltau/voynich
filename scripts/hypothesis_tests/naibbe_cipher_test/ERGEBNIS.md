# Verbose hebräische Chiffre – Ergebnis

**Datum:** 28.10.2026

**Design:** wie freigegeben, Hash `a2a07257e2cc97becda9fcb93092067118900f320d62f77aac2359f5e74bfe6c`, vor dem Lauf geprüft. Alle Integritätsprüfungen in `run_test.py` waren bestanden.

## 1. Urteil nach vorab festgelegter Regel

| Paar | H1 | H2 | Positionsbindung | Zipf α | Hapax | Wortlänge | Urteil |
|---|---|---|---|---|---|---|---|
| Mischna vs. Plinius (primär) | gleich | **näher** | gleich | **näher** | **näher** | ferner | **gleichwertig** |
| Mischne Tora vs. Dante (Robustheit) | gleich | gleich | **näher** | **näher** | **näher** | ferner | **gleichwertig** |

**Belastbares Urteil: GLEICHWERTIG.** Die Statistik verrät die Klartextsprache nicht. Die hebräische Hypothese ist durch diesen Test weder gestützt noch widerlegt.

## 2. Werte (Mittel über 10 Seeds, in Klammern Abstand zu Voynich)

| Kennzahl | Voynich | Plinius (lat.) | Mischna (hebr.) | Dante (ital.) | Mischne Tora (hebr.) |
|---|---|---|---|---|---|
| H1 | 3,863 | 3,867 (0,003) | 3,866 (0,003) | 3,864 (0,001) | 3,864 (0,001) |
| H2 | 2,116 | 2,007 (0,109) | 2,030 (0,086) | 2,018 (0,098) | 2,018 (0,098) |
| Positionsbindung | 0,696 | 0,689 (0,007) | 0,684 (0,011) | 0,678 (0,018) | 0,688 (0,007) |
| Zipf α | 1,011 | 0,913 (0,099) | 0,943 (0,069) | 0,897 (0,114) | 0,930 (0,081) |
| Hapax-Anteil | 0,669 | 0,413 (0,256) | 0,464 (0,205) | 0,361 (0,308) | 0,456 (0,213) |
| Ø Wortlänge | 4,997 | 5,239 (0,242) | 5,274 (0,278) | 5,223 (0,227) | 5,261 (0,265) |

## 3. Befunde

**B1 – Hebräisch funktioniert in der Chiffre genauso gut wie Latein.**
- Der Hauptvergleich ergibt drei Kennzahlen näher, eine ferner und zwei gleich. Für „besser“ wären vier nötig gewesen.
- Die Gegenprobe ergibt dasselbe Bild.
- Damit ist der Befund aus dem Kodierungstest umgekehrt: Dort scheiterte Hebräisch an der direkten Projekt-Zuordnung (H2 2,87–3,46). Mit einer verbosen Chiffre erreicht es H2 2,03 und die Positionsbindung 0,68 wie Latein.

**B2 – Die niedrige H2 und die Positionsbindung des Manuskripts sind sprachunabhängig erklärbar.**
- Alle vier Klartexte landen bei H1, H2 und Positionsbindung nahe am Manuskript.
- Diese Kennzahlen eignen sich daher nicht, um zwischen Latein, Italienisch und Hebräisch zu unterscheiden.

**B3 – Die Chiffre selbst scheitert an zwei Kennzahlen, unabhängig von der Sprache.**
- Der Hapax-Anteil bleibt bei 0,36–0,46 statt 0,67, Zipf α bei 0,90–0,94 statt 1,01.
- Die Lücke zwischen den Sprachen (etwa 0,05–0,10) ist klein gegenüber der Lücke zum Manuskript (etwa 0,2–0,3 beim Hapax-Anteil).
- Das Manuskript hat deutlich mehr Einmalwörter, als Naibbe erzeugen kann, egal mit welchem Klartext.

**B4 – Beobachtung, nicht vorregistriert:** Bei Zipf α und Hapax-Anteil liegen beide hebräischen Texte vor beiden romanischen.
- Plausible Ursache ist eine flachere Buchstabenpaar-Verteilung im Konsonantentext. Dadurch entstehen mehr unterschiedliche Chiffre-Tokens.
- Ob das hebräisch-spezifisch ist oder jede Sprache mit ähnlichem Buchstabenprofil betrifft (z. B. Arabisch, Aramäisch, Deutsch), ist offen.
- Eine Aussage dazu bräuchte einen eigenen, vorab eingefrorenen Test. Hier ist es nur eine Beobachtung.

## 4. Konsequenzen

| # | Wo | Änderung |
|---|---|---|
| K1 | Validierungsseite, Entropie-Abschnitt | Ergänzen: „Durch eine verbos-homophone Chiffre (Naibbe v1, Rangübertragung) erreicht hebräischer Klartext H2 2,02–2,03 bit, wie lateinischer (2,01). Die niedrige H2 ist damit mit einer hebräischen Vorlage vereinbar, aber nicht spezifisch für sie.“ |
| K2 | Projektübersicht | Neuer Stand der Hypothese: Die statistischen Eigenschaften schließen eine hebräische Vorlage nicht aus, identifizieren sie aber auch nicht. Die bisherigen Lexikon-Lesungen bleiben unbelegt (Schritt 1, Blindtest). |
| K3 | Modellvergleich (Schritt 2) | Naibbe-Hebräisch und Naibbe-Latein als Modelle aufnehmen. Die gemeinsame Schwäche bei Hapax-Anteil und Zipf als Prüfstein für jedes weitere Modell führen. |

## 5. Grenzen

- Es wurde nur eine Übertragungsregel getestet (Häufigkeitsrang). Andere Regeln wären neue Tests.
- Die Tabellen sind Greshkos Tabellen. Eine eigens für Hebräisch entworfene Chiffre könnte anders abschneiden, wäre aber nicht mehr parameterfrei.
- Ein „gleichwertig“ macht den Text nicht lesbar. Das Entschlüsselungsproblem bleibt unberührt.

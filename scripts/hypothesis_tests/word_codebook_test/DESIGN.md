# Weg 2: Wortebenen-Invarianten gegen die Wort-Codebuch-Hypothese (Design, vor der Messung festgelegt)

Stand 23.11.2026 · eigener Testaufbau im Stil von `hypothesis_tests/` · Messung einmal, Shuffle-Seeds 0 bis 9

## 1. Frage
Hypothese W: Jedes Manuskriptwort ist das Codewort genau eines Klartextworts (bijektiv, Slot-Grammatik erzeugt die Wortformen).
Jede Statistik, die nur davon abhängt, welche Token gleich sind und in welcher Reihenfolge sie stehen, bleibt unter einer solchen
Abbildung unverändert. Das Manuskript muss dort also in den Bereich *irgendeines* natürlichen Textes fallen. Das lässt sich ohne
Entzifferung prüfen. Der Test sagt nichts über die Wortformen (H1, H2, Positionsbindung), nur über Wortidentität und Wortfolge.

## 2. Texte (wie equal_size_test)
Manuskript: Konsens-Export 9.16.0, alle Loci, Dateireihenfolge, 38.476 Token, erstes Fenster 30.000 (Überlappung als Sensitivität, Schritt 2.000).
Natürlich: dieselben 13 Referenztexte (WLC, Mishna, Mishneh Torah, Onkelos, Arabisch, Judeo-Arabisch, Dante, Boccaccio, Caesar, Vergil, Gesta Romanorum, Hawaiisch, Dioscorides), Kacheln von 30.000 Token über den zusammengefügten Text, Median je Text.
Kontrollen für die Trennschärfe: (a) Manuskript, Fenster innerhalb gemischt (10 Seeds): zerstört Wortfolge, erhält Lexikon; (b) Naibbe-Chiffretext (34.764 Token, ein Fenster): Buchstabenchiffre, keine Wortzuordnung.

## 3. Kennzahlen (je Fenster mit N = 30.000)
- M1 rep1: Anteil der Positionen mit Token gleich dem Vorgänger.
- M2 near10: Anteil der Token, deren Typ in den 10 Positionen davor vorkommt.
- M3 bigr: verschiedene benachbarte Paare / (N − 1).
- M4 hcond: H(w_i | w_{i−1}) in bit, Plug-in über die Paare des Fensters.
- M5 heaps: Steigung von ln(Typen) gegen ln(Tokenzahl), Stützpunkte 500 bis N im Faktor 1,25.
- G1, G3, G4: Abstand Fenster minus Mittel über 10 Shuffles des Fensters, für M1, M3, M4 (Wirkung der Wortfolge).
- Zusätzlich α und Hapax-Anteil (Original-`zipf_stats`) zur Kontrolle gegen den Gleichgroßen-Test; sie gehen nicht in die Entscheidung ein.

## 4. Entscheidungsregeln
- R1: Je Kennzahl liegt der Manuskriptwert in [min, max] der natürlichen Texte, die 30.000 Token erreichen.
- R2 (Trennschärfe): Eine Kennzahl zählt als trennscharf, wenn mindestens eine Kontrolle (a oder b) außerhalb des natürlichen Bereichs liegt.
- Lesart: Alle acht Kennzahlen innen: Hypothese W wird durch Wortidentität und Wortfolge nicht widerlegt (für diese 13 Texte).
  Mindestens eine trennscharfe Kennzahl außen: W ist für diesen Textsatz in dieser Kennzahl nicht haltbar (andere Klartexte nicht ausgeschlossen).
  Außen bei einer nicht trennscharfen Kennzahl: nur Hinweis.
- Registerurteil immer: unentschieden.

## 5. Vorhersage (vor der Messung)
M1 liegt über dem natürlichen Maximum (viele unmittelbare Wiederholungen im Manuskript). G3 und G4 liegen am unteren Rand oder darunter
(schwache Wortfolge). Die übrigen Kennzahlen liegen innen. Vertrauen niedrig.

## 6. Grenzen
Ein Manuskriptfenster; 13 Texte sind ein Bequemlichkeitssatz; Dateireihenfolge mischt Themen und Sprachen A/B; Zeilenumbrüche des Manuskripts
sind im Strom nicht markiert, bei den Referenztexten ebenso; Tokenisierung der Referenztexte wie im Zipf-Toolkit. Nicht-bijektive Codes
(Homophone, Varianten, Auslassungen) werden nicht getestet und sind der naheliegende Ausweg, falls W an einer Kennzahl scheitert.

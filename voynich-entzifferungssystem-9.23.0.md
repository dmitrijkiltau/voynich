# Systemdokument
**Version 9.23.0 · November 2026**

Sprachen A & B · Folios f1r–f11v, f13r–f58v, f65r–f73v, f75r–f90v2, f93r–f96v, f99r–f108v, f111r–f116v

Die Befunde hängen von keinem Lesemodell ab. Sie beschreiben Korpus und Text und stellen jede Kennzahl neben ihre Kontrolle (Markov-2-Text, Naibbe-Chiffretext, Positions-Shuffle). Jedes Modell wird an ihnen gemessen.

---

## Inhaltsangabe

- Korrekturen in v9.23.0
- 1. Modellvergleich: sechs Kennzahlen
- 2. Entropie
- 3. Positionsbindung der Glyphen
- 4. Randglyphen (OP-A)
- 5. Hapax-Check (OP16)
- 6. Bildbeschreibungen
- 7. Offene Probleme am Manuskript

---

## Korrekturen in v9.23.0

- Neuer Test Silbenkode: Steht jedes Manuskriptwort für eine Silbe eines natürlichen Textes? Keiner von 33 Texten erreicht alle sechs Werte in auch nur einem von fünf Teilen
- Derselbe Test: Der Hapax-Anteil bleibt für Silbentexte in allen fünf Teilen außer Reichweite, die direkte Wiederholung in vier
- Kontrollierte Tests: zwei neue Grafiken zum Silbenkode, Hapax-Anteil und direkte Wiederholung
- Offene Probleme OP16 (Hapax-Anteil und Zipf α) und OP18 (Wortfolge innerhalb der Zeile) um diese Ergebnisse ergänzt

## 1. Modellvergleich: sechs Kennzahlen

Jedes Modell, wie es das Manuskript erzeugt haben könnte, wird mit denselben sechs Kennzahlen gemessen: Unigramm- und Konditionalentropie (H1, H2), Positionsbindung der Glyphen, Zipf-Exponent α, Hapax-Anteil und mittlere Wortlänge. Die Zeile „Manuskript“ ist der Mittelwert von zehn Stichproben des Konsenskorpus mit je 34.000 Tokens; die Chiffre-Zeilen sind Mittel über zehn Seeds.

| Modell | H1 | H2 | Position | Zipf α | Hapax | Ø Länge |
| --- | --- | --- | --- | --- | --- | --- |
| **Manuskript** |  |  |  |  |  |  |
| Voynich (Konsenskorpus) | 3,863 | 2,116 | 0,696 | 1,011 | 0,669 | 5,00 |
| **Verbose Chiffre (Naibbe v1)** |  |  |  |  |  |  |
| Latein: Plinius, Naturalis historia | 3,867 | 2,007 | 0,689 | 0,913 | 0,413 | 5,24 |
| Hebräisch: Mischna | 3,866 | 2,030 | 0,684 | 0,943 | 0,464 | 5,27 |
| Hebräisch: Mischne Tora | 3,864 | 2,018 | 0,688 | 0,930 | 0,456 | 5,26 |
| Italienisch: Dante, Commedia | 3,864 | 2,018 | 0,678 | 0,897 | 0,361 | 5,22 |
| Hebräisch: Genesis (WLC) | 3,866 | 2,010 | 0,699 | 0,936 | 0,451 | 5,27 |
| Latein: Genesis (Vulgata) | 3,865 | 2,001 | 0,696 | 0,918 | 0,409 | 5,24 |
| Deutsch: Genesis (Elberfelder 1871) | 3,839 | 1,977 | 0,683 | 0,947 | 0,430 | 5,41 |
| **Hebräisch über die Projekt-Zuordnung** |  |  |  |  |  |  |
| WLC vokalisiert: Zuordnungstabelle | 3,829 | 3,162 | 0,260 | 0,802 | 0,654 | 6,38 |
| WLC vokalisiert: wie im Lexikon | 3,984 | 3,231 | 0,262 | 0,817 | 0,634 | 4,75 |
| Targum Onkelos vokalisiert: wie im Lexikon | 4,010 | 3,152 | 0,263 | 0,852 | 0,554 | 4,93 |
| Mischne Tora unvokalisiert: wie im Lexikon | 3,847 | 3,049 | 0,372 | 0,859 | 0,569 | 4,32 |
| WLC vokalisiert: vollständiger, umkehrbarer Kode | 3,817 | 2,859 | 0,314 | 0,855 | 0,605 | 8,20 |
| WLC vokalisiert: umkehrbarer Kode mit Präfixen und Suffix | 3,855 | 2,949 | 0,295 | 0,855 | 0,605 | 8,02 |
| **Klartext ohne Chiffre (hebräische Buchstaben)** |  |  |  |  |  |  |
| WLC unvokalisiert | 4,232 | 3,896 | 0,265 | 0,816 | 0,621 | 3,92 |
| WLC vokalisiert (Niqqud) | 4,833 | 3,338 | 0,376 | 0,802 | 0,698 | 7,31 |
| **Sinnfreie Kontrolle** |  |  |  |  |  |  |
| Pseudowort-Generator | 3,811 | 2,451 | – | 0,405 | 0,691 | 6,51 |

Befund: Die Chiffre-Modelle treffen H1, H2 und Positionsbindung unabhängig von der Klartextsprache, erreichen aber nur einen Hapax-Anteil von 0,36 bis 0,46 und α von 0,90 bis 0,95. Hebräisch über die Projekt-Zuordnung bleibt bei H2 über 3 bit. Der Pseudowort-Generator trifft den Hapax-Anteil, aber nicht α. Kein Modell erreicht alle sechs Werte zugleich.

## 2. Entropie

Wortinterne Entropie des Manuskripts (H-Layer) neben Referenztexten, Kontrollen und dem Naibbe-Chiffretext, jeweils in bit.

| Text | Alphabet | H1 | H2 |
| --- | --- | --- | --- |
| Voynich H-Layer: EVA (wortintern) | 22 | 3,860 | 2,122 |
| WLC Hebräisch: vokalisiert (Niqqud, ohne Kantillation) | 46 | 4,833 | 3,338 |
| WLC Hebräisch: unvokalisiert | 27 | 4,232 | 3,896 |
| WLC Aramäisch: vokalisiert (Niqqud) | 42 | 4,757 | 3,150 |
| WLC Aramäisch: unvokalisiert | 26 | 4,242 | 3,647 |
| Mischne Tora: unvokalisiert | 27 | 4,273 | 3,896 |
| Targum Onkelos: vokalisiert (Niqqud, jemenitischer Taj) | 42 | 4,649 | 3,165 |
| Targum Onkelos: unvokalisiert | 27 | 4,187 | 3,779 |
| Judäo-Arabisch: Führer der Unschlüssigen (hebr. Schrift) | 27 | 4,195 | 3,783 |
| Arabisch: Ibn al-Baiṭār, al-Ǧāmiʿ (unvokalisiert) | 36 | 4,507 | 3,839 |
| Generator /api/gibberish/protocol (Ø 3 Seeds) | 18 | 3,811 | 2,451 |
| Kontrolle Mittellatein: Macer Floridus (Vers) | 26 | 4,066 | 3,150 |
| Kontrolle Mittellatein: Gesta Romanorum (Prosa) | 26 | 4,020 | 3,160 |
| Kontrolle Hawaiisch: Bibel 1868 | 21 | 3,355 | 2,573 |
| Kontrolle Griechisch: Dioskurides, De materia medica (ohne Akzente) | 25 | 4,173 | 3,266 |
| Naibbe-Chiffretext (Greshko 2025): lateinischer Klartext (Plinius), EVA | 20 | 3,868 | 2,001 |
| Chiffre-Modell Naibbe: hebräischer Klartext (Mischna), eigene Kodierung, EVA, Ø 10 Seeds | – | 3,866 | 2,030 |

## 3. Positionsbindung der Glyphen

Glyphen mit der stärksten Bindung an die Wortposition (Anteil initial, medial, final in Prozent; KL-Divergenz vom Positions-Marginal des Korpus, H-Layer, Wörter mit mindestens drei Glyphen). Die Bindung ist eine Eigenschaft des Textes. Naibbe-Chiffretext erreicht sie ebenfalls (Position 0,68 bis 0,70 bit gegen 0,70 im Manuskript, siehe Abschnitt 1), sie trennt also Modelle nicht.

| Glyphe | Vorkommen | initial % | medial % | final % | KL (bit) |
| --- | --- | --- | --- | --- | --- |
| q | 5025 | 99,4 | 0,6 | 0,0 | 2,074 |
| aiin | 1859 | 0,1 | 0,8 | 99,1 | 2,044 |
| n | 1922 | 0,0 | 1,5 | 98,5 | 2,006 |
| m | 848 | 0,2 | 4,2 | 95,5 | 1,804 |
| y | 14184 | 10,4 | 2,6 | 87,0 | 1,451 |
| r | 5338 | 4,8 | 18,5 | 76,7 | 0,949 |
| sh | 3631 | 69,6 | 30,2 | 0,2 | 0,852 |
| e | 8893 | 0,5 | 99,1 | 0,3 | 0,806 |
| ii | 376 | 0,8 | 98,9 | 0,3 | 0,797 |
| ee | 4056 | 1,1 | 98,7 | 0,2 | 0,786 |

## 4. Randglyphen (OP-A)

Manche Wortformen stehen fast nur am Zeilenanfang, obwohl ihr Stamm überall vorkommt (ychor 16 von 16, aber chor randneutral). Die Normalisierung fasst Formen mit mehr als 60 % Zeileninitialanteil, die einem kurzen Präfix plus belegtem randneutralem Stamm entsprechen, mit dem Stamm zusammen, ohne Lexikon. Im Korpus (4.919 Zeilen, 34.261 Tokens) betrifft das 54 Formen und 1,89 % der Tokens.

| Präfix | Formen |
| --- | --- |
| y- | 16 |
| d- | 12 |
| s- | 6 |
| t- | 6 |
| p- | 5 |
| o- | 2 |
| dsh- | 1 |
| pch- | 1 |

Kontrolle: In Markov-2-Text mit derselben Zeilenstruktur (10 Läufe) sind es 0 bis 2 Formen und höchstens 0,04 % der Tokens. Die Kontrolle hat keine Positionsabhängigkeit; sie zeigt nur, dass die Konfinierung kein Artefakt der Glyphenstatistik ist. Nicht normalisiert ist das Final-m, für das ein Zielwort fehlt.

## 5. Hapax-Check (OP16)

Hapaxe sind Typen mit genau einem Vorkommen im Korpus (OP16). Der Check prüft, ob sie Namen sein könnten. Namen stünden dort, wo Namen zu erwarten sind (Labels, Absatzanfang), und wären keine Varianten häufiger Wörter. Gelesen wird der Mehrheitskonsens mit sicheren Tokens.

Jede Aussage steht neben ihrer Kontrolle. Der Positions-Shuffle verteilt dieselben Tokens zufällig auf dieselben Positionen (200 Durchläufe, Seed 42); ein Markov-2-Text gleicher Größe ist die Kontrolle für die Form.

### Position: Hapax-Anteil der Tokens

| Position | Tokens | Hapax-Anteil | Kontrolle | Kontrollband | Urteil |
| --- | --- | --- | --- | --- | --- |
| Labels | 320 | 29,1 % | 11,8 % | 8,4–15,9 % | über der Kontrolle |
| Absatzanfang | 713 | 40,4 % | 11,7 % | 9,5–14,0 % | über der Kontrolle |
| Absatzanfang ohne Galgenanfang | 187 | 21,4 % | 10,3 % | ≤ 14,6 % | über der Kontrolle |
| Fließtext sonst | 30051 | 10,7 % | 11,6 % | 11,5–11,7 % | Referenz |
| Zeilenanfang (ohne Absatzanfang) | 3177 | 14,6 % | 11,6 % | 10,6–12,6 % | über der Kontrolle |
| Zeilenende | 3890 | 16,8 % | 11,6 % | 10,7–12,6 % | über der Kontrolle |
| Zeilenmitte | 22968 | 9,2 % | 11,6 % | 11,4–11,9 % | unter der Kontrolle |

_Absatzanfang ist das erste Token eines Absatzes im Fließtext. Die Zeile ohne Galgenanfang schließt Wörter aus, die mit k, t, p, f oder einer Bank-Ligatur beginnen, weil die großen Initialen ungleich transkribiert werden; ihre Kontrolle ist der Hapax-Anteil des übrigen Fließtexts ohne Galgenanfang (obere Grenze des 95-%-Intervalls). Die letzten drei Zeilen teilen den übrigen Fließtext nach der Position in der Zeile (Absatzanfänge bleiben eigene Zeile, Zeilen mit nur einem Token zählen für keine der drei). Ein Zeilenrand sagt nichts über die Bedeutung: Der Shuffle zeigt nur, dass Hapaxe an den Rändern häufiger und in der Mitte seltener sind, als es die Verteilung der Tokens erwarten lässt. Handgeschriebene mittelhochdeutsche Prosa zeigt eine Häufung ähnlicher Höhe; sie ist an Zeilenrändern nicht manuskriptspezifisch (siehe OP16)._

### Form: Abstand zum nächsten häufigen Typ

Editierabstand zum nächsten Typ mit mindestens 10 Vorkommen, gedeckelt bei 4. Jeder Hapax steht neben einem gleich langen Typ mit 2 bis 9 Vorkommen.

| Text | Hapax-Typen (∅ Abstand) | Gleich lange Nicht-Hapaxe (∅ Abstand) | Differenz | Stichprobe |
| --- | --- | --- | --- | --- |
| Manuskript | 1,82 | 1,33 | 0,49 | 598 |
| Markov-2-Kontrolle | 2,23 | 1,64 | 0,60 | 583 |

_Hapaxe, die sich stärker von häufigen Wörtern unterscheiden als Nicht-Hapaxe, wären nicht einfach Varianten davon. Das zählt nur, wenn der Abstand deutlich über dem der Kontrolle liegt._

### Befund

Hapaxe häufen sich in Labels oder am Absatzanfang über dem Kontrollband, ihre Form unterscheidet sich aber nicht über die Kontrolle hinaus von der häufiger Wörter. Das passt zu Namen an diesen Stellen und zu Varianten im übrigen Text. Es beweist keine Namen. Der Überschuss am Absatzanfang bleibt ohne Wörter mit Galgenanfang bestehen; die großen Initialen erklären ihn nicht.

Namenskandidat: Hapax in einem Label oder am Absatzanfang. Variantenkandidat: Hapax im übrigen Fließtext. Hapaxe anderer Register (Sterne, Ringe, Randtext) werden nicht eingestuft.

## 6. Bildbeschreibungen

Beschreibende Befunde der Bildanalyse an 84 Folios mit Bildabgleich. Sie sind unabhängig vom Text und von jeder Lesung.

| Merkmal | Folios |
| --- | --- |
| Layouttyp: ohne Angabe | 32 |
| Layouttyp: irregular | 22 |
| Layouttyp: vertical | 16 |
| Layouttyp: horizontal-multi | 8 |
| Layouttyp: horizontal-bilateral | 6 |
| Rotes Farbsystem aktiv | 50 |
| Rotes Farbsystem inaktiv | 31 |
| Folios mit {plant}-Marker | 73 |
| Textfreie Pflanzenzone: RADIX | 38 |
| Textfreie Pflanzenzone: FOLIA | 24 |
| Textfreie Pflanzenzone: CAULIS | 10 |
| Textfreie Pflanzenzone: FLOS | 4 |
| Textfreie Pflanzenzone: FLOS/FRUCTUS | 3 |
| Folios mit Pflanzenmorphologie | 83 |


## 7. Offene Probleme am Manuskript

Befunde am Manuskript, die bisher kein getestetes Modell erklärt.

### OP2: Buchstaben-Slot-Grammatik

**Schwere:** hoch · **Status:** offen

Bestimmte EVA-Glyphen kommen statistisch nur in bestimmten Wortpositionen vor (Slot-Grammatik nach Tiltman/Stolfi). Die Bindung ist in v9.9.7 erstmals quantifiziert, formal modelliert und gegen zwei hebräische Referenzkorpora kalibriert (Mischna, WLC). Auf Glyphebene sind 49 % der Positionsentropie aus der Glyph-Identität vorhersagbar; auf Wortebene liegt die Bindung beim 2,4- bis 2,5-Fachen beider Referenzen, bestätigt durch ein zweites, unabhängiges Maß (Restriktivität eines formalen Slot-Modells). Die von OP2 geforderte formale Modellierung liegt damit vor; der Befund auf Wortebene ist robust und doppelt abgesichert. Kennzahlen, Tabellen und Methode: siehe Slot-Grammatik-Audit.

_Arbeitshypothese: Die Erwartung, die Slot-Grammatik sei überwiegend ein Affix-Phänomen, ist auf Wortebene widerlegt: wird vorab konditioniert die Affixtabelle des archivierten Lesemodells abgetrennt, sinkt die Bindung nur um rund 13 %. Ebenfalls widerlegt ist die Erwartung, ein anderer semitischer Referenztext zeige eine höhere Eigenbindung und der Abstand schrumpfe. Die Mischna-Messung liegt praktisch auf dem WLC-Wert. Auf WURZELEBENE ist der Befund dagegen NICHT entschieden: Mutual Information und Restriktivität widersprechen sich (1,86-fach gebunden gegen praktisch gleich); bei kurzen Strings trennt das zweite Maß nicht mehr, es widerspricht der MI also nicht, es ist an dieser Stelle blind. Zur Statusfrage von ch-: ch- ist KEIN Randallograph (3,2 % zeileninitial gegen 71,3 % bei p-), sein nacktes Gegenstück existiert seltener als bei den übrigen Schalenpräfixen, was gegen Schalenstatus spricht, und ch- und sh- teilen 57,7 % ihrer Restmengen. Distributionell ist die Frage nicht lösbar, sie braucht Evidenz von außerhalb der Verteilung._

### OP3: Entropie-Abweichung

**Schwere:** hoch · **Status:** offen

Die Konditionalentropie zweiter Ordnung des Manuskripts liegt ohne jede Zeichenzuordnung (H-Layer, EVA, wortintern) bei 2,122 bit und damit unter jedem natürlichsprachigen Vergleichstext: WLC Hebräisch 3,896 bit unvokalisiert und 3,338 bit vokalisiert; am nächsten kommt Hawaiisch mit 2,573 bit. Hebräisch ist dabei eine natürlichsprachige Referenz, keine Annahme über das Manuskript. H1 und H2 sind nur zusammen mit der Alphabetgröße vergleichbar. Details siehe Entropie-Audit.

_Arbeitshypothese: Als Erklärungsraum bleiben Mechanismen, die wortinterne Zeichenfolgen einschränken. Der Modellvergleich grenzt diesen Raum ein: Eine verbose Chiffre (Naibbe) kommt mit H2 von 1,98 bis 2,03 bit bei jeder geprüften Klartextsprache (Hebräisch, Latein, Italienisch, Deutsch) nahe an das Manuskript. Die Abweichung ist damit kein Hinweis auf eine bestimmte Klartextsprache; eine Wortform-Quelle mit wortinternen Einschränkungen reproduziert sie, ohne sie zu erklären. Wie viel davon auf die Position im Wort und wie viel auf das Vorgängerzeichen entfällt, ist bisher nur im Konsonantenskelett des archivierten Lesemodells gemessen (siehe Archiv, OP17)._

### OP-A: Randglyphen-Affinität (Zeilenposition)

**Schwere:** niedrig–mittel · **Status:** offen

Bestimmte Glyphen zeigen eine starke Bindung an die Zeilenposition statt an den Wortinhalt: 70,5 % aller `-m`-Token stehen zeilenfinal, 71,0 % aller `p-`-Token zeileninitial. `y-` als Erstglyph ist eine reine Positions-1-Stufe (Pos. 1 = 0,141 → Pos. 2 = 0,030 → Mitte = 0,038). Der Randartefakt-Check bestätigt das Muster auf Wortebene: bei mehreren Präfixformen ist der bloße Stamm randneutral, während dieselbe Form mit vorangestelltem Präfix randextrem und fast ausschließlich zeileninitial ist: `chor` 8 % Rand vs. `ychor` 100 %, `qotchor` 86 %, `pchor` 67 %, `tchor` 61 %, `ochor` 67 %; `shol` 10 % vs. `dshol` 80 %, `pshol` 86 %, `tshol` 83 %; `shor` 20 % vs. `dshor` 67 %; `cheol` 9 % vs. `ycheol` 93 %, `pcheol` 67 %; `chol`/`or` 14 % vs. `ychol` 92 %. Spiegelbildlich beim Final-`m`-Allograph: `ram`/`sam`/`oram` 100 % final, `dam` 66 % final (59 von 89 Belegen). Zusätzlicher quantitativer Nachweis: Der Zeileninitial-Anteil je Initialglyph trennt Randallographen und echte Präfixe sauber: p 71,0 % (Faktor 4,8), t 41,7 % (2,8), y 38,7 % (2,6), f 31,0 % (2,1) gegen o 15,1 % (1,0) und l 6,7 % (0,5) bei einer Baseline von 14,8 % (H-Layer, 37.097 Tokens, 5.489 Zeilen). Über alle p-/f-initialen Wortformen, die gegen das Präfix-Stapelmuster verstoßen und im Korpus belegt sind, stehen 116 von 135 Vorkommen zeileninitial (85,9 %; Label-/Marginalien-Loci ausgeschlossen), und 58 von 104 p-initialen Typen haben ein korpusbelegtes p-loses Gegenstück, meist um Größenordnungen häufiger (pokeey/okeey 168x, pokain/okain 139x, pokar/okar 127x, potol/otol 87x). Die Randnormalisierung ist damit zwingende Vorstufe jeder Präfixsegmentierung, gleich welches Modell dahinter steht.

_Arbeitshypothese: Randallographen (Currier-Galgen initial, Final-`m`, `y-`-Prothese) bilden eine orthographische Schicht über dem Text, kein eigenständiges Inhaltssignal. Jedes Modell muss sie als Normalisierungsschritt vor jeder Zerlegung der Wörter behandeln; ein Token erhält allein wegen seiner Randposition keine eigene Deutung. Entscheidendes Kriterium ist die Positions-Konfinierung (Anteil der Vorkommen einer Form, die zeileninitial stehen): `ychor` 16/16, `qotchor` 12/14, nahezu ausschließlich zeileninitial. Ein echter, frei kombinierbarer Wortbaustein müsste regelmäßig auch zeilenmedial auftreten; die Konfinierung ist die Signatur eines Randallographen. Das Label-/Marginalienregister (`L.`/`M.`-Loci) sowie Einzeltoken-Zeilen sind aus dem Check ausgeschlossen, da sie trivial randständig sind und für sich kein Allographen-Signal tragen. Live-Nachweis: siehe Randartefakt-Check-Sektion, aktuell 54 Kandidaten, die mit ihrem Stamm zusammenzuführen wären (nicht-destruktiv: der Check markiert, er löscht nichts). Normalisierung umgesetzt als opt-in Vorstufe der Segmentierung (`normalize=true` an /api/segmentation): Formen mit Zeileninitialanteil über 60 %, die einem kurzen Präfix plus belegtem randneutralem Stamm entsprechen, werden mit dem Stamm zusammengeführt. Sie betrifft 54 Formen und 1,89 % der Tokens (y- 16, d- 12, t- 6, s- 6, p- 5); in Markov-2-Text mit derselben Zeilenstruktur (10 Läufe) sind es 0 bis 2 Formen und höchstens 0,04 % der Tokens. Die Kontrolle hat allerdings keine Positionsabhängigkeit, sie zeigt nur, dass die Konfinierung kein Artefakt der Glyphenstatistik ist. Offen bleibt die Normalisierung im Randartefakt-Check sowie das Final-m, für das keine Zielform festgelegt ist. Auch Hapaxe häufen sich an beiden Zeilenrändern und fehlen in der Zeilenmitte (siehe OP16); ob das mit den Randallographen zusammenhängt, wurde in einer einfachen Form geprüft (26.11.2026, Generator): Eine Schicht, die am Rand eine Glyphe ergänzt oder ersetzt, erzeugt die Hapax-Häufung am Absatzanfang (knapp) und die Verarmung der Zeilenmitte, überschießt am Zeilenanfang und reicht am Zeilenende nicht. Handgeschriebene Prosa zeigt eine Häufung an den Zeilenrändern von ähnlicher Höhe (siehe OP16); die Häufung allein spricht deshalb nicht für Randallographen. Zur Wortfolge innerhalb der Zeile siehe OP18._

### OP16: Hapax-Anteil und Zipf α von keinem Modell erklärt

**Schwere:** hoch · **Status:** offen

Das Manuskript hat einen Hapax-Anteil (Typen mit genau einem Vorkommen) von 0,669 und ein Zipf α von 1,011 (34.000-Token-Stichproben). Der Hapax-Anteil ist keine Eigenheit einer Transkription (OP16 Schritt 1, Zählung je Layer auf den Arbeitsdateien, nur sichere Tokens, P-Loci): je Transkriptor-Layer 0,67 bis 0,69 (H 0,676, F 0,666, C 0,684; U 0,712 bei nur 7.200 Tokens), im Konsens 0,634 (mit Labels 0,639). Bei fester Tokenzahl von 10.000 (20 Zufallsstichproben, Seed 42) liegen H, F und C bei 0,688 bis 0,693, der Konsens bei 0,656. Sprache A liegt bei 10.000 Tokens 0,015 bis 0,018 über Sprache B (H 0,698 gegen 0,683, F 0,693 gegen 0,675) bei Stichproben-Standardabweichungen von 0,002 bis 0,007. Um Einmalwörter bereinigt, die kein zweiter Layer bestätigt, liegt der H-Wert zwischen 0,617 (äußerste Untergrenze) und 0,628 (Modellschätzung). Verbose Chiffren treffen H1, H2 und Positionsbindung mit jeder geprüften Klartextsprache, erreichen aber nur einen Hapax-Anteil von 0,36–0,46 und α 0,90–0,95. Hebräisch über die Projekt-Zuordnung bleibt bei α 0,80–0,86, der Pseudowort-Generator trifft den Hapax-Anteil, liegt aber bei α 0,41. Kein Modell erreicht beide Werte zugleich. Unverschlüsselte natürliche Sprache kommt beiden Werten nahe, in der Zipf-Validierung erreicht Dantes Commedia α 0,995 und einen Hapax-Anteil von 0,624 (38.000 Tokens). Details siehe Modellvergleich und Zipf-Validierung.

_Arbeitshypothese: Der hohe Hapax-Anteil ist echt; Transkriptionsrauschen erklärt höchstens rund 0,05. Namenstest (Hapax-Check der Validierung, Mehrheitskonsens, sichere Tokens, 35.510 Tokens): Hapaxe machen in Labels 29,1 % der Tokens aus (320 Tokens) und am ersten Token eines Absatzes 40,4 % (713 Tokens), gegen 10,7 % im übrigen Fließtext; der Positions-Shuffle derselben Tokens liegt bei höchstens 15,9 % bzw. 14,0 %. Ohne Wörter mit Galgenanfang bleibt der Überschuss am Absatzanfang bestehen (21,4 % gegen 10,3 % im übrigen Fließtext, obere Grenze 14,6 %), die großen Initialen erklären ihn also nicht. Hapax-Typen haben dagegen keinen größeren Abstand zu häufigen Typen, als der Markov-2-Kontrolltext erwarten lässt (Editierabstand 1,82 gegen 1,33 bei gleich langen Nicht-Hapaxen; Kontrolle 2,23 gegen 1,64). Das passt zu Namen in Labels und an Absatzanfängen bei Varianten im übrigen Text. Die Einzelbelege im Fließtext liegen zu 82,9 % höchstens zwei Editierschritte von einem häufigen Typ entfernt (Markov-2-Kontrolle 60 bis 61 %), die Namenskandidaten nur zu 64,0 %. Der vorregistrierte Vergleich bei gleicher Tokenzahl und zusammenhängenden Fenstern (15.11.2026, 13 Referenztexte) ist gelaufen: Bei 30.000 Tokens liegen Dante (Hapax 0,635, α 0,993), Dioskurides (0,645; 0,921) und das Judäo-Arabische (0,628; 0,907) zugleich in Reichweite des Manuskripts (0,677; 1,005), Naibbe nicht (0,43; 0,91), die Markov-2-Kette darüber (0,72; 1,06). Der Hapax-Anteil des Manuskripts liegt aber über allen 13 Referenztexten; der Abstand zum höchsten beträgt 0,03 und damit weniger als die Rauschgrenze von 0,05. Zufällig gemischte Fenster erhöhen den Hapax-Anteil natürlicher Texte um 0,01 bis 0,09, beim Manuskript um 0,001: seine zusammenhängenden Fenster sind so durchmischt wie zufällige. Der vorregistrierte Vergleich weiterer Mechanismen (Selbstzitat mit Mutation, Tabellen-und-Schablonen-Verfahren, freie Schreibvarianten; auf Sprache A kalibriert, auf Sprache B gemessen, 14.11.2026) ist gelaufen: alle drei gleichwertig mit Naibbe, keiner erfüllt die absolute Schranke. Zipf α und Hapax-Anteil von Sprache B trifft aber schon die auf A trainierte Markov-2-Kette (α 1,04–1,06 gegen 1,06, Hapax 0,70 gegen 0,66); ein Mechanismus über die Wortform-Quelle hinaus ist daher nicht nötig. Der vorregistrierte Test der Sprachen A und B bei gleichem Thema (15.11.2026, Folio-Permutation, 3.400 Tokens) zeigt: Innerhalb der Kräuterseiten (A 95, B 32 Folios) schrumpft der H2-Unterschied von 0,17 auf 0,03 bit (p 0,35) und die Positionsbindung von 0,08 auf 0,04 (p 0,048). Innerhalb von Sprache B unterscheiden sich Kräuter- und biologische Seiten stärker (H2 0,31 bit) als A und B insgesamt, innerhalb von A Kräuter- und pharmazeutische Seiten in H2 nicht. Der H2-Unterschied folgt damit überwiegend dem Thema. Ob der Rest der Positionsbindung an der Sprachklasse oder an der Hand liegt, ist in den Kräuterseiten nicht trennbar (Hand 1 gegen Hand 2 und 5). Gleiche Klasse und gleiches Thema mit anderer Hand gibt es nur mit rund 600 Tokens; dort liegt die Zufallsgrenze bei 0,12 bis 0,22 bit für H2, weit über dem Rest von 0,03 bit,  Der Kopf-Token-Test (23.11.2026) schließt einen getrennten Namensstrom aus: Ohne die 713 Absatzanfänge bleibt der Hapax-Anteil bei 30.000 Tokens praktisch gleich (0,6764 gegen 0,6765, bei zufälliger Entfernung 0,679); von der Lücke zu 0,645 schließt das 0,3 %. Nachträglich, nicht eingefroren: Hapaxe häufen sich an beiden Zeilenrändern und fehlen in der Zeilenmitte; auch die Zeilenmitte allein (0,667) bleibt über dem höchsten natürlichen Text. Die Randanreicherung gilt in Sprache A und B und für Hand 1 und 2, mit Intervallen belegt (Absatzanfang 2,8- bis 3,6-fach, Zeilenanfang 1,3- bis 1,4-fach, Zeilenende 1,2- bis 1,4-fach gegen den Shuffle). Das Zeilenende ist auch in Dantes Commedia angereichert (Reim), der Zeilenanfang nicht; Ein Vergleich mit 22 handgeschriebenen mittelhochdeutschen Prosatexten (26.11.2026) zeigt: Die Häufung an Zeilenanfang, Zeilenende und Zeilenmitte liegt in deren Bereich und ist damit nicht manuskriptspezifisch; am Zeilenende erreicht die Prosa im Median 1,53 (Wörter wie geschrieben) und 1,63 (zusammengefügt) gegen 1,53 im Manuskript. Am Zeilenanfang gilt das nur knapp, und mit Absatzanfängen läge das Manuskript darüber; den Absatzanfang prüft diese Kontrolle nicht. Ein fester Silbenkode erklärt den Hapax-Anteil bei den geprüften Texten nicht (29.11.2026, vorregistriert, 33 Texte, ein Wort je Silbe): In allen fünf geprüften Teilen des Manuskripts bleiben die Silbentexte darunter (höchste Probe 0,57 bis 0,62 gegen 0,64 bis 0,71), ganze Wörter derselben Texte erreichen den Wert in jedem Teil. Die Wortfolge-Struktur steht unter OP18.ein Handtest löst ihn nicht auf._

### OP18: Wortfolge innerhalb der Zeile

**Schwere:** hoch · **Status:** offen

Die Wortfolge des Manuskripts hat zwei messbare Anteile (Test der Kopiermechanismen, zurückgehaltene Hälfte von 15.000 Tokens, Zeilen-Shuffle als Kontrolle). Erstens eine starke örtliche Häufung gleicher Wörter: Unmittelbare Wiederholungen gleicher Wörter liegen über dem Zufall, in allen 13 natürlichen Referenztexten darunter. Das Mischen innerhalb der Zeile erhält die Rate (0,0108 gegen 0,0116 beobachtet, gemischter Strom). Das belegt keine an die Zeile gebundene Häufung (Korrektur vom 26.11.2026): Verschiebt man die Zeilengrenzen um eine halbe Zeile, bleibt die Häufung fast gleich (1,03; nachträglich geprüft ergäbe ein Wortvorrat je Zeile 1,36, eine Häufung ohne Zeilenbezug 1,00). Sie ist örtlich und nicht an die Zeile gebunden. Der größte Teil sitzt auf der Ebene der Folios und Abschnitte (gleiche Wörter im Abstand 1: durch Abschnitts- und Sprachmischung 1,5-fach, innerhalb der Folios zusammen 2,1-fach, beobachtet 3,3-fach des Zufalls; der Überschuss darüber reicht über einige Dutzend Wörter). Weit außerhalb von 22 handgeschriebenen mittelhochdeutschen Prosatexten bleiben die unmittelbaren Wiederholungen, auch in homogenen Teilen (1,7 bis 2,6-fach statt höchstens 0,39-fach); die Häufung innerhalb von Zeilen liegt dort nur teilweise darüber. Vergleich je Seite (28.11.2026, vorregistriert; fünf Teile mit je einem Abschnitt und einer Sprachklasse, Kontrollen im selben Seiten- und Zeilenbild): Die direkte Wiederholung (1,72 bis 2,63-fach) erreicht keiner von 35 fortlaufenden Texten (höchstens 0,77-fach); mit einem Kapitel je Seite ist das Ergebnis gemischt (nur Mischna-Kapitel kommen heran, bis 2,02-fach). Seitenwortschatz, Zeilenhäufung und Nähe im Abstand 2 bis 20 werden nach der Regel erreicht, also von mindestens einer Probe; der Seitenwortschatz trennt das Manuskript damit nicht von natürlichem Text. Bei der Zeilenhäufung hängt das nachträglich geprüft stark an formelhaften hebräischen Texten. Ab Abstand 3 liegt das Manuskript in der Größenordnung fortlaufender Prosa (beschreibend). Zweitens eine Abhängigkeit zwischen Wörtern im Zeileninneren: Nach dem Zeilenmischen bleiben 55 bis 62 % der Wortfolge-Information übrig. Sie läuft über das Ende des einen und den Anfang des nächsten Wortes (Überschuss 0,18 bit über dem Zeilen-Shuffle, auf seltenen Wörtern 0,13 bit). Die Wortgrenzen sind dabei real: Im Verhältnis zur Bindung im Wortinneren liegt die Information über die Grenze bei 0,144 (natürliche Texte 0,04 bis 0,34), im Naibbe-Chiffretext bei 0,006. Der große Anteil des Paars y → q (44 % im gemischten Strom) ist keine allgemeine Eigenschaft: Er liegt auf Biologie-Seiten bei 0,44, auf Kräuterseiten in Sprache A und B bei 0,14 und 0,15. Die Befunde gelten in Sprache A und B und für Hand 1 und 2; Zeilen sind Schreibzeilen. Mit Folio-Jackknife-Intervallen (24.11.2026) sind die Wiederholung, die Wortfolge-Information und die Hapax-Anreicherung an den Zeilenrändern in allen vier Teilmengen belegt; der Anteil des Zeilen-Shuffles an den Wiederholungen liegt nur in Sprache B sicher im erwarteten Bereich (0,5 bis 1,5), in den anderen reicht das Intervall darüber hinaus. Einschränkung (25.11.2026, nachträglich entworfen, dieselben Daten): Mit exakten Erwartungswerten bleibt in Sprache A und Hand 1 (stark überlappend) ein Rest der Wiederholungen jenseits dessen, was das Mischen innerhalb der Zeile erklärt (33 bis 43 % des Überschusses), dessen Intervall 0 knapp ausschließt; in B und Hand 2 ist keiner belegt. Ohne Korrektur für Mehrfachvergleiche, ein Hinweis.

_Arbeitshypothese: Ein Erzeugungsmodell muss beides leisten, die örtliche Häufung und die Übergänge zwischen Wortende und Anfang des Folgeworts, und die Kopplung y → q abschnittsabhängig vorsehen; ein globaler Parameter für Sprache B oder Hand 2 wäre nach diesen Daten falsch gewählt. Ausgeschlossen sind ein bijektives Wort-Codebuch über natürlichem Text (wegen der Wiederholungen), Echo und lokale Kopie (0 von 5 entscheidenden Kennzahlen) und ein einfaches Modell aus Zeilen-Lexikon, Übergängen und Wortpaaren: Die beste Variante schließt 36 bis 44 % des Abstands zum Zeilen-Shuffle, mehr als die Hälfte bleibt unerklärt. Die Naibbe-Chiffre in veröffentlichter Form erzeugt direkte Wiederholung, Zeilenhäufung und Seitenwortschatz in keinem der fünf Teile, auch nicht aus Klartext mit einem Kapitel je Seite (Test vom 28.11.2026); das gilt für dieses Verfahren, nicht für verbose Chiffren allgemein. Offen ist, ob eine andere Kodierung unterhalb der Wortebene (etwa Silben mit mehreren Formen je Silbe oder eine länger festgehaltene Tabellenwahl), ein stärker angepasstes Modell oder eine Schreibregel die Restquelle erklärt, warum Folios eigenen Wortschatz haben und woraus der Nahüberschuss entsteht (eine geometrische Kopie mit mittlerem Abstand 8 trifft 5 von 7 Kennzahlen, ohne die Wortfolge zu erklären; Themenfelder oder eine Schreibregel sind nicht ausgeschlossen; auf den Kräuterseiten geht der Wortschatz nicht erkennbar mit dem Farbmuster der Zeichnung einher, Test vom 26.11.2026, der Zusammenhänge ab etwa einem Zehntel der Wörter erkannt hätte) und ob die schwächere Kopplung in Sprache A ein kleiner Sprachunterschied ist: Bei gleichem Abschnitt ist er nicht nachweisbar, bei 3.400 Tokens je Gruppe aber auch nicht ausgeschlossen. Ein Generator aus Wortketten je Abschnitt, Zeilenwortvorrat und Übergängen (26.11.2026, vorregistriert, aus dem Manuskript selbst gelernt) leistet davon die Wiederholungen und mit einer Kopplung je Abschnitt zum Teil die Wortgrenze (zwei von vier Abschnittszellen); die übrige Wortfolge-Information erreicht er nur zu 43 bis 47 %. Ein fester Silbenkode leistet die direkte Wiederholung nicht (29.11.2026, vorregistriert, 33 Texte, ein Wort je Silbe): In vier von fünf geprüften Teilen bleibt sie außer Reichweite der Silbentexte (höchstens das 1,28-Fache des Zufalls gegen das 1,79- bis 2,63-Fache im Manuskript), im fünften wird sie nur wegen des weiten Intervalls erreicht. Alle Befunde stammen aus einem Strom des Konsenskorpus; nachträgliche Auswertungen sind nicht eingefroren und ohne Korrektur für Mehrfachvergleiche._

---

Systemdokument · Version 9.23.0 · November 2026

_Dieses Dokument ist ein Forschungshilfsmittel. Es beschreibt Korpus und Text unabhängig von jedem Modell. Kein Modell ist bewiesen._
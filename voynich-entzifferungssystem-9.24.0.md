# Systemdokument
**Version 9.24.0 · November 2026**

Sprachen A & B · Folios f1r–f11v, f13r–f58v, f65r–f73v, f75r–f90v2, f93r–f96v, f99r–f108v, f111r–f116v

Befunde zu Korpus und Text, unabhängig von jedem Lesemodell, jeweils neben ihrer Kontrolle (Markov-2-Text, Naibbe-Chiffretext, Positions-Shuffle).

---

## Inhaltsangabe

- Korrekturen in v9.24.0
- 1. Modellvergleich: sechs Kennzahlen
- 2. Entropie
- 3. Positionsbindung der Glyphen
- 4. Randglyphen (OP-A)
- 5. Hapax-Check (OP16)
- 6. Bildbeschreibungen
- 7. Offene Probleme am Manuskript

---

## Korrekturen in v9.24.0

- Offene Probleme am Manuskript neu gefasst: kurze Befunde mit Links zu den Tests, offene Fragen, Methode eingeklappt
- Kontrollierte Tests: kürzere Texte, Ergebnis über den Grafiken, Methode und Einschränkungen eingeklappt
- Prüfungen und Modellvergleich: kurze Einleitungen und Befunde, Methode eingeklappt
- Startseite und llms.txt gekürzt, Wiederholungen entfernt
- Systemdokument gekürzt: Es übernimmt zwei Befunde des Modellvergleichs und die Kurzform der offenen Probleme
- API-Dokumentation: kurze Beschreibungen, Tabellen der Response-Felder, Links zu den Prüfungen, aktualisierte Beispiele
- Die deutsche API-Markdown-Fassung listet archivierte Endpunkte jetzt wie die englische nur kurz
- In OP16 behoben: ein abgebrochener Satz und eine englische Fassung, die Hapaxe als Zeichen beschrieb

## 1. Modellvergleich: sechs Kennzahlen

Unigramm- und Konditionalentropie (H1, H2), Positionsbindung, Zipf α, Hapax-Anteil und mittlere Wortlänge. „Manuskript“: Mittel aus zehn Stichproben zu 34.000 Konsens-Tokens; Chiffre-Zeilen: Mittel über zehn Seeds.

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

- **Die Klartextsprache bleibt verborgen.** Durch dieselbe verbose Chiffre treffen Latein, Italienisch, Hebräisch und Deutsch H1, H2 und Positionsbindung ähnlich gut.
- **Kein Modell erklärt Hapax-Anteil und Zipf α zugleich.** Chiffre-Modelle erzeugen zu wenige Einmalwörter und eine zu flache Kurve; der Generator trifft den Hapax-Anteil, verfehlt aber α.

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

Glyphen mit der stärksten Bindung an die Wortposition (H-Layer, Wörter ab drei Glyphen; KL gegen die Positionsverteilung des Korpus). Naibbe-Chiffretext bindet ähnlich stark (Abschnitt 1), die Bindung trennt also keine Modelle.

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

Die optionale Normalisierung führt Formen mit über 60 % Zeilenanfang, die aus kurzem Präfix und randneutralem Stamm bestehen, mit dem Stamm zusammen: 54 Formen, 1,89 % von 34.261 Tokens in 4.919 Zeilen. Kontrolle und Offenes: OP-A in Abschnitt 7.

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


## 5. Hapax-Check (OP16)

Hapaxe sind Wörter mit genau einem Vorkommen (OP16). Wären sie Namen, stünden sie in Labels und an Absatzanfängen und wären keine Varianten häufiger Wörter. Gelesen wird der Mehrheitskonsens mit sicheren Tokens.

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

_Ohne Galgenanfang: ohne Wörter auf k, t, p, f oder Bank-Ligatur, weil die großen Initialen ungleich transkribiert sind. Ein Zeilenrand sagt nichts über Bedeutung: Handgeschriebene Prosa häuft Hapaxe dort ähnlich stark (OP16)._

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

Bestimmte EVA-Glyphen kommen fast nur an bestimmten Stellen im Wort vor (Slot-Grammatik nach Tiltman und Stolfi).

**Befunde**

- Die Bindung auf Wortebene ist 2,4- bis 2,5-mal so stark wie in den hebräischen Referenzen Mischna und WLC. Ein zweites Maß, die Restriktivität eines formalen Slot-Modells, bestätigt das.
- Auf Glyphebene sagt die Glyph-Identität 49 % der Positionsentropie voraus.
- Sie ist nicht überwiegend ein Affix-Phänomen: Ohne die Affixe der Tabelle des archivierten Lesemodells sinkt die Bindung nur um rund 13 %.
- Auf Wurzelebene ist offen, ob sie stärker ist: Die Mutual Information zeigt das 1,86-Fache, die Restriktivität praktisch Gleichstand. Bei kurzen Zeichenketten trennt das zweite Maß nicht mehr.
- ch- ist kein Randallograph (3,2 % zeileninitial, p- 71,3 %). Sein nacktes Gegenstück ist seltener als bei anderen Schalenpräfixen, was gegen Schalenstatus spricht; ch- und sh- teilen 57,7 % ihrer Reste.

**Offen**

- Welchen Status hat ch-? Die Verteilung allein entscheidet das nicht.

### OP3: Entropie-Abweichung

**Schwere:** hoch · **Status:** offen

Die Konditionalentropie H2 des Manuskripts (EVA, wortintern, ohne Zeichenzuordnung) liegt mit 2,122 bit unter jedem natürlichsprachigen Vergleichstext.

**Befunde**

- Am nächsten kommt Hawaiisch mit 2,573 bit; hebräisches WLC liegt bei 3,338 bit vokalisiert und 3,896 bit unvokalisiert. H1 und H2 sind nur zusammen mit der Alphabetgröße vergleichbar.
- Eine verbose Chiffre (Naibbe) kommt mit 1,98 bis 2,03 bit nahe, bei Hebräisch, Latein, Italienisch und Deutsch. Der Wert weist also auf keine bestimmte Klartextsprache. (Tests: Verbose Chiffre: Hebräisch gegen Latein; Verbose Chiffre: Genesis in drei Sprachen)
- Eine Wortform-Quelle mit wortinternen Einschränkungen reproduziert die Abweichung, ohne sie zu erklären.

**Offen**

- Wie viel kommt von der Position im Wort, wie viel vom Vorgängerzeichen? Bisher nur im Konsonantenskelett des archivierten Lesemodells gemessen (Archiv, OP17).

### OP-A: Randglyphen-Affinität (Zeilenposition)

**Schwere:** niedrig–mittel · **Status:** offen

Manche Glyphen hängen an der Zeilenposition statt am Wort: 70,5 % der Tokens auf -m stehen am Zeilenende, 71,0 % der Tokens mit p- am Zeilenanfang.

**Befunde**

- Der Anteil am Zeilenanfang trennt Randvarianten von Präfixen: p 71,0 %, t 41,7 %, y 38,7 %, f 31,0 % gegen o 15,1 % und l 6,7 % (Grundwert 14,8 %).
- Formen mit Randpräfix stehen oft fast nur am Zeilenanfang, ihr Stamm dagegen randneutral. Derzeit sind 54 Formen Kandidaten für die Zusammenführung; markiert, nichts gelöscht.
- Die optionale Normalisierung ändert 54 Formen (1,89 % der Tokens), in Markov-2-Text mit gleicher Zeilenstruktur 0 bis 2 Formen (höchstens 0,04 %). Die Kontrolle ist positionsunabhängig; sie zeigt nur, dass die Bindung nicht aus der Glyphenstatistik folgt.
- Die Hapax-Häufung am Rand allein belegt keine Randvarianten: Handschriftliche Prosa hat an Zeilenrändern eine ähnliche. Eine Randglyphen-Schicht im Generator trifft sie nur teilweise. (Tests: Randmechanismen für den Generator; Zeilenmaße gegen handgeschriebene Prosa)
- Arbeitshypothese: Galgen am Anfang, End-m und y- bilden eine Schreibschicht ohne eigenen Inhalt. Jedes Modell muss sie normalisieren, bevor es Wörter zerlegt.

**Offen**

- Die Randprüfung wendet die Normalisierung noch nicht an.
- Für das End-m ist keine Zielform festgelegt.

### OP16: Hapax-Anteil und Zipf α von keinem Modell erklärt

**Schwere:** hoch · **Status:** offen

Das Manuskript hat einen Hapax-Anteil von 0,669 und ein Zipf α von 1,011 (34.000-Token-Stichproben). Kein Modell des Vergleichs erreicht beide Werte.

**Befunde**

- Der Hapax-Anteil ist echt: Transkriptionsrauschen erklärt höchstens rund 0,05.
- Verbose Chiffren verfehlen beide Werte, der Pseudowort-Generator trifft nur den Hapax-Anteil.
- Drei von 13 natürlichen Texten kommen beiden nahe, doch der Hapax-Anteil des Manuskripts liegt um 0,03 über allen 13 (Rauschgrenze 0,05). (Tests: Gleiche Größe, gleiche Fenster)
- Drei Mechanismen ohne Klartext verfehlen die Schranke; eine auf Sprache A trainierte Markov-2-Kette trifft schon beide Werte von Sprache B. (Tests: Mechanismen ohne Klartext)
- Hapaxe häufen sich in Labels und an Absatzanfängen, in der Form häufigen Wörtern nicht ferner als in Markov-2-Text. Das passt zu Namen, beweist sie nicht.
- Weder Absatzanfänge noch Zeilenränder erklären den Überschuss: Ohne die Anfänge schließen sich 0,3 % der Lücke, und die Zeilenmitte bleibt über allen natürlichen Texten (nicht vorregistriert). (Tests: Kopf-Token und Hapax-Überschuss)
- Die Häufung an Absatz- und Zeilenrändern (nachträglich gefunden, dann mit Intervallen belegt) hat an Zeilenrändern auch handschriftliche Prosa, am Anfang nur knapp. Absatzanfänge sind dort ungeprüft. (Tests: Replikation mit Folio-Jackknife; Zeilenmaße gegen handgeschriebene Prosa)
- Ein Silbenkode mit einem Wort je Silbe bleibt bei allen 33 Texten in allen fünf Teilen unter dem Hapax-Anteil. (Tests: Silbenkode: ein Wort je Silbe)

**Offen**

- Was erzeugt den Überschuss an Einmalwörtern?
- Sind die gehäuften Hapaxe Namen?
- Homophone oder zustandsbehaftete Silbenkodes sind ungeprüft.

### OP18: Wortfolge innerhalb der Zeile

**Schwere:** hoch · **Status:** offen

Die Wortfolge hat zwei messbare Anteile: Gleiche Wörter häufen sich örtlich, und benachbarte Wörter einer Zeile hängen voneinander ab. Kein getestetes Modell erzeugt beides vollständig.

**Befunde**

- Die direkten Wiederholungen erreicht kein fortlaufender natürlicher Text; mit einem Kapitel je Seite ist das Ergebnis gemischt. (Tests: Wort-Codebuch; Wiederholung je Seite: Prosa, Kapitel und Naibbe)
- Die Häufung ist örtlich, sitzt meist auf Folio- und Abschnittsebene und ist nicht an die Zeile gebunden (teils nachträglich geprüft). (Tests: Zeilenmaße gegen handgeschriebene Prosa; Kopiermodelle für die örtliche Wiederholung)
- Natürlicher Text erreicht Seitenwortschatz, Nähe und Zeilenhäufung, diese vor allem durch formelhaftes Hebräisch (nachträglich). (Tests: Wiederholung je Seite: Prosa, Kapitel und Naibbe)
- Die Abhängigkeit läuft vom Wortende zum Anfang des nächsten Wortes; 55 bis 62 % der Wortfolge-Information überstehen das Mischen der Zeile. (Tests: Kopiermechanismen; Abhängigkeit zwischen Nachbarwörtern)
- Wiederholungen und Wortfolge gelten in Sprache A, B, Hand 1 und 2. Der Anteil von y → q folgt dem Abschnitt. (Tests: Sprache, Hand und Abschnitt; Replikation mit Folio-Jackknife)
- Hinweis: In Sprache A und Hand 1 bleibt ein knapp belegter Rest der Wiederholungen jenseits des Zeilenwortvorrats (nachträglich entworfen, dieselben Daten). (Tests: Zeilenanteil und Rest)
- Ausgeschlossen: ein eins-zu-eins-Wortkodebuch, Echo und lokale Kopie. (Tests: Wort-Codebuch; Kopiermechanismen)
- Zeilenwortvorrat-Modell, am Manuskript gelernter Generator und geometrische Kopie lassen jeweils viel von der Wortfolge unerklärt. (Tests: Zeilen-Lexikon mit Übergängen; Generator mit Zeilenwortvorrat und Kopplung; Kopiermodelle für die örtliche Wiederholung)
- Naibbe in veröffentlichter Form und ein Silbenkode mit einem Wort je Silbe verfehlen die direkten Wiederholungen (Silben in vier von fünf Teilen). Das gilt nicht für Chiffren allgemein. (Tests: Wiederholung je Seite: Prosa, Kapitel und Naibbe; Silbenkode: ein Wort je Silbe)
- Arbeitshypothese: Ein Modell braucht beide Anteile und eine Kopplung y → q je Abschnitt, nicht je Sprache oder Hand.
- Alle Befunde stammen aus einem Textstrom; nachträgliche Auswertungen sind nicht eingefroren und ohne Korrektur für Mehrfachvergleiche.

**Offen**

- Was erklärt den Rest der Wortfolge: ein Kode unterhalb der Wortebene mit mehreren Formen oder länger festgehaltener Tabellenwahl, ein besser angepasstes Modell oder eine Schreibregel?
- Warum haben Folios eigenen Wortschatz, und woraus entsteht der Nahüberschuss?
- Ist die schwächere Kopplung in Sprache A ein kleiner Sprachunterschied? Bei 3.400 Tokens je Gruppe nicht ausgeschlossen.

---

Systemdokument · Version 9.24.0 · November 2026

_Ein Forschungshilfsmittel. Kein Modell ist bewiesen._
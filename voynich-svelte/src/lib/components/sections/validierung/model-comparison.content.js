/**
 * Bilingual chrome for the model comparison (ModelComparisonSection). The
 * numbers live in model-comparison.data.js. Resolve via
 * {@link modelComparisonContent}.
 */
export const MODEL_COMPARISON_CONTENT = {
  de: {
    title: 'Modellvergleich',
    intro:
      'Wie ist der Voynich-Text entstanden? Hier stehen mehrere Erklärungsmodelle nebeneinander, gemessen mit denselben sechs Kennzahlen wie das Manuskript: eine verbos-homophone Chiffre (Naibbe) mit lateinischem, italienischem, hebräischem und deutschem Klartext, hebräischer Text über die projekteigene Zeichenzuordnung, Klartext ohne Chiffre und ein sinnfreier Generator. Das hebräische Lesemodell, auf dem Lexikon, Grammatik und Übersetzer beruhen, ist eines dieser Modelle. Ein Modell überzeugt erst, wenn es das Manuskript besser nachbildet als die Kontrollen.',
    headline: {
      models: 'Modellvarianten im Vergleich',
      tests: 'kontrollierte Tests',
      hapax: (/** @type {string} */ v, /** @type {string} */ range) => ({ value: v, label: `Hapax-Anteil Manuskript · Chiffre-Modelle ${range}` }),
      alpha: (/** @type {string} */ v, /** @type {string} */ range) => ({ value: v, label: `Zipf α Manuskript · Chiffre-Modelle ${range}` }),
    },
    findingsTitle: 'Befunde',
    findings: [
      '<strong>H1, H2 und Positionsbindung verraten die Klartextsprache nicht.</strong> Durch dieselbe verbose Chiffre geschickt, landen lateinischer, italienischer, hebräischer und deutscher Text gleichermaßen nahe am Manuskript.',
      '<strong>Die projekteigene Zuordnung erzeugt keine Voynich-Statistik.</strong> Hebräischer Text, damit ins EVA übertragen, bleibt bei H2 3,05–3,23 bit (Manuskript 2,12) und erreicht nur ein Drittel bis die Hälfte der Positionsbindung. Auch ein vollständiger, umkehrbarer Kode bringt es nicht näher: H2 2,86 bit, Positionsbindung 0,31; mit den Affixen des Modells H2 2,95 bit, Positionsbindung 0,30.',
      '<strong>Kein Modell erklärt Hapax-Anteil und Zipf α zugleich.</strong> Die Chiffre-Modelle erzeugen zu wenige Einmalwörter und eine zu flache Kurve; der Generator trifft den Hapax-Anteil, verfehlt α aber weit.',
      '<strong>Die Lesungen unterscheiden das Manuskript nicht von Kontrollen.</strong> Sinnfreier Markov-Text und lateinischer Chiffretext werden so oft „gelesen“ wie das Manuskript, und die übersetzten Passagen wirken nicht zusammenhängender.',
    ],
    statsTitle: 'Sechs Kennzahlen je Modell',
    statsCaption: 'Werte je Modell; fett: das Modell, das dem Manuskript bei dieser Kennzahl am nächsten kommt.',
    modelColumn: 'Modell',
    metrics: {
      h1: 'H1',
      h2: 'H2',
      posMI: 'Position',
      alpha: 'Zipf α',
      hapax: 'Hapax',
      meanLen: 'Ø Länge',
    },
    metricTitles: {
      h1: 'Unigramm-Entropie in bit',
      h2: 'Konditionalentropie (wortintern) in bit',
      posMI: 'Positionsbindung I(Glyphe; Position) in bit',
      alpha: 'Zipf-Exponent über die Ränge 1–1000',
      hapax: 'Anteil der Worttypen, die genau einmal vorkommen',
      meanLen: 'mittlere Wortlänge in Zeichen',
    },
    families: {
      manuscript: 'Manuskript',
      cipher: 'Verbose Chiffre (Naibbe v1)',
      mapping: 'Hebräisch über die Projekt-Zuordnung',
      plaintext: 'Klartext ohne Chiffre (hebräische Buchstaben)',
      control: 'Sinnfreie Kontrolle',
    },
    models: {
      'voynich': 'Voynich (Konsenskorpus)',
      'cipher-latin-pliny': 'Latein: Plinius, Naturalis historia',
      'cipher-hebrew-mishnah': 'Hebräisch: Mischna',
      'cipher-hebrew-mishneh-torah': 'Hebräisch: Mischne Tora',
      'cipher-italian-dante': 'Italienisch: Dante, Commedia',
      'cipher-hebrew-genesis': 'Hebräisch: Genesis (WLC)',
      'cipher-latin-genesis': 'Latein: Genesis (Vulgata)',
      'cipher-german-genesis': 'Deutsch: Genesis (Elberfelder 1871)',
      'mapping-table-wlc': 'WLC vokalisiert: Zuordnungstabelle',
      'mapping-lexicon-wlc': 'WLC vokalisiert: wie im Lexikon',
      'mapping-lexicon-onkelos': 'Targum Onkelos vokalisiert: wie im Lexikon',
      'mapping-lexicon-mishneh-torah': 'Mischne Tora unvokalisiert: wie im Lexikon',
      'mapping-reversible-code': 'WLC vokalisiert: vollständiger, umkehrbarer Kode',
      'mapping-reversible-code-2': 'WLC vokalisiert: umkehrbarer Kode mit Präfixen und Suffix',
      'plaintext-wlc-unvocalized': 'WLC unvokalisiert',
      'plaintext-wlc-niqqud': 'WLC vokalisiert (Niqqud)',
      'control-generator': 'Pseudowort-Generator',
    },
    statsNote:
      'Die Chiffre-Modelle treffen H1, H2 und Positionsbindung unabhängig von der Klartextsprache; zwischen den Sprachen liegen bei Hapax-Anteil und Zipf α nur 0,05–0,10, zum Manuskript 0,2–0,3. Hebräisch über die Projekt-Zuordnung bleibt bei allen 22 geprüften Varianten der offenen Tabellenentscheidungen mindestens 0,75 bit über der Manuskript-H2. Klartext ohne Chiffre ist in hebräischen Buchstaben gemessen; H1 ist dort wegen des größeren Alphabets nicht direkt vergleichbar. Der Generator ist ohne Positionsbindung gemessen.',
    readingTitle: 'Lesetests gegen Kontrollen',
    readingIntro:
      'Dieselbe Lesepipeline (Lexikon, CUT-Zerlegung, Wort-für-Wort-Glossen) auf das Manuskript und auf Texte ohne hebräische Botschaft angewendet. Ein Lesemodell trägt erst, wenn es das Manuskript klar besser liest als die Kontrollen.',
    readingColumn: 'Kennzahl',
    readingTexts: {
      voynich: 'Voynich',
      markov: 'Markov-2',
      naibbe: 'Naibbe (Latein)',
      generator: 'Generator',
      shuffle: 'Glyphen gemischt',
      random: 'Zufall',
    },
    readingTextTitles: {
      voynich: 'Zufallsstichprobe aus dem Konsenskorpus',
      markov: 'Glyphenkette 2. Ordnung, am Manuskript trainiert, ohne Botschaft',
      naibbe: 'Naibbe-Chiffretext eines lateinischen Plinius-Textes',
      generator: 'Pseudowort-Generator des Projekts',
      shuffle: 'Voynich-Wörter mit vertauschten Glyphen',
      random: 'Glyphen nach Voynich-Häufigkeit, ohne Reihenfolge',
    },
    readingMetrics: {
      cutConfident: 'Sichere CUT-Lesung (TopGap > 20)',
      lexiconHit: 'Lexikontreffer',
      coherence: 'Zusammenhang der Übersetzung (1–5)',
      realText: 'Als „echter Text“ eingeschätzt',
    },
    readingNote:
      'Wortebene: je 2.000 Tokens, 95 %-Konfidenzintervalle per Bootstrap überlappen zwischen Voynich, Markov-2 und Naibbe. Satzebene: 30 Passagen zu je 12 Wörtern, gemischt und ohne Herkunftsangabe von drei Personen bewertet; vorab festgelegte Regel (einseitiger Permutationstest, Voynich muss beide Kontrollen mit p < 0,05 übertreffen). Ergebnis: Voynich gegen Markov-2 p = 0,68, gegen Naibbe p = 0,24.',
    registerTitle: 'Testregister',
    registerIntro: 'Jeder Test mit Frage, Entscheidungsregel und Ergebnis. Bei vorregistrierten Tests standen Design, Klartexte und Regel vor der Messung fest und sind über einen Hash eingefroren.',
    registerColumns: ['Test', 'Frage', 'Ergebnis', 'Für das hebräische Lesemodell'],
    registerLink: (/** @type {number} */ n) => `Alle ${n} Tests mit Grafiken ansehen`,
    preregistered: 'vorregistriert',
    hashLabel: 'Design-Hash',
    verdicts: {
      against: 'spricht dagegen',
      undecided: 'unterscheidet nicht',
    },
    tests: {
      'encoding': {
        title: 'Kodierungstest',
        question: 'Erzeugt hebräischer oder aramäischer Text, über die projekteigene Zuordnung ins EVA übertragen, die Voynich-Statistik?',
        result: 'Nein. H2 2,87–3,46 bit statt 2,12; Positionsbindung 0,19–0,41 statt 0,70; Zipf α bleibt auf hebräischem Niveau.',
      },
      'method-step1': {
        title: 'Methodentest Wortebene',
        question: 'Liest die Pipeline das Manuskript besser als Texte ohne hebräische Botschaft?',
        result: 'Nein. Markov-2 und Naibbe-Chiffretext erhalten fast so viele sichere Lesungen und Lexikontreffer wie das Manuskript.',
      },
      'blind-coherence': {
        title: 'Blindtest Satzebene',
        question: 'Ergeben die übersetzten Voynich-Passagen zusammenhängenderen Text als übersetzte Kontrollen?',
        result: 'Nein. Mittlerer Zusammenhang Voynich 2,20, Markov-2 2,30, Naibbe 1,97; nach vorab festgelegter Regel nicht unterscheidbar.',
      },
      'naibbe-hebrew': {
        title: 'Verbose Chiffre: Hebräisch gegen Latein',
        question: 'Bildet hebräischer Klartext, durch dieselbe Chiffre geschickt, das Manuskript besser nach als lateinischer?',
        result: 'Gleichwertig. Hebräisch ist bei drei von sechs Kennzahlen näher, bei einer ferner; die Gegenprobe (Mischne Tora gegen Dante) bestätigt das.',
      },
      'naibbe-genesis': {
        title: 'Verbose Chiffre: Genesis in drei Sprachen',
        question: 'Ist der kleine hebräische Vorsprung bei Zipf α und Hapax-Anteil hebräisch-spezifisch?',
        result: 'Nein bzw. unklar. Bei gleichem Inhalt zeigt Deutsch den Vorsprung bei Zipf α noch stärker; beim Hapax-Anteil liegt es zwischen Latein und Hebräisch.',
      },
      'reversible-code': {
        title: 'Vollständiger, umkehrbarer Kode',
        question: 'Bildet hebräischer Text, mit einem vollständigen, eindeutig umkehrbaren Kodierverfahren ins EVA übertragen, das Manuskript besser nach als die Naibbe-Chiffre?',
        result: 'Nein, einmal getestet. Schlechter bei fünf von sechs Kennzahlen: H2 2,86 bit, Positionsbindung 0,31, Ø Länge 8,2, Zipf α 0,86; nur der Hapax-Anteil (0,61) liegt näher. Gegen Markov-2 bei allen sechs ferner.',
      },
      'reversible-code-2': {
        title: 'Umkehrbarer Kode mit Präfixen und Suffix',
        question: 'Bildet derselbe Kode, ergänzt um die dokumentierten Präfixe und das Suffix -aiin des Modells (der Affix gewinnt gegen den Buchstaben am Wortrand), das Manuskript besser nach? Nach Test 1 entworfen.',
        result: 'Nein, einmal getestet. Schlechter als Naibbe bei fünf von sechs Kennzahlen, absolute Schranke bei einer von sechs erfüllt. H2 2,95 bit, Positionsbindung 0,30, Ø Länge 8,0; die Affixe ändern kaum etwas, H2 wird sogar höher.',
      },
      'mechanism-test': {
        title: 'Mechanismen ohne Klartext',
        question: 'Sagen Selbstzitat mit Mutation, Tabelle und Schablone oder freie Schreibvarianten, auf Sprache A kalibriert, Hapax-Anteil und Zipf α auf Sprache B besser vorher als Naibbe und die Markov-2-Kette? Nach den Kodetests entworfen.',
        result: 'Unentschieden. Alle drei gleichwertig mit Naibbe, die absolute Schranke erfüllt keiner. Zipf α und Hapax-Anteil liegen näher an Sprache B (Selbstzitat: α 1,04–1,06 gegen 1,06, Hapax 0,68 gegen 0,66; Naibbe 0,90 und 0,46), aber die auf A trainierte Markov-2-Kette trifft sie ebenso. Die Mechanismen bringen nichts über die Wortform-Quelle hinaus; H2 und Positionsbindung verfehlen alle. Werte auf B-Größe (23.966 Tokens), daher nicht in der Modelltabelle.',
      },
      'equal-size': {
        title: 'Gleiche Größe, gleiche Fenster',
        question: 'Liegen Hapax-Anteil und Zipf α des Manuskripts außerhalb dessen, was natürliche Sprache, Naibbe und die Markov-2-Kette erreichen, wenn alle Texte gleich viele Tokens und zusammenhängende Fenster haben? Nach dem Mechanismentest entworfen.',
        result: 'Unentschieden. Bei 30.000 Tokens erreichen Dante, Dioskurides (Griechisch) und Judäo-Arabisch beide Werte zugleich (Dante: Hapax 0,64 und α 0,99 gegen 0,68 und 1,01), der Hapax-Anteil des Manuskripts liegt aber über allen 13 Referenztexten (höchstens 0,65). Naibbe liegt weit darunter (0,43), die Markov-2-Kette darüber (0,72). Zufällig gemischte Fenster erhöhen den Hapax-Anteil natürlicher Texte um 0,01 bis 0,09, beim Manuskript um 0,001. Werte bei 30.000 Tokens, daher nicht in der Modelltabelle.',
      },
      'language-split': {
        title: 'Sprache A gegen B bei gleichem Thema',
        question: 'Bleibt der Unterschied von H2 und Positionsbindung zwischen Sprache A und B bestehen, wenn das Thema gleich ist, oder folgt er dem Thema? Folio-Permutation innerhalb von Themengruppen, nach dem Gleichgrößen- und dem Mechanismentest entworfen.',
        result: 'Unentschieden. Innerhalb der Kräuterseiten (A 95, B 32 Folios) schrumpft der H2-Unterschied von 0,17 auf 0,03 bit (p 0,35, nicht von zufälliger Zuordnung unterscheidbar), die Positionsbindung von 0,08 auf 0,04 (p 0,048). Innerhalb von Sprache B unterscheiden sich Kräuter- und biologische Seiten stärker (H2 0,31 bit) als A und B insgesamt, innerhalb von A trennen Kräuter- und pharmazeutische Seiten H2 nicht. Der H2-Unterschied folgt damit überwiegend dem Thema; Sprachklasse und Hand (1 gegen 2 und 5) sind in den Kräuterseiten nicht trennbar. Werte bei 3.400 Tokens, daher nicht in der Modelltabelle.',
      },
      'head-removal': {
        title: 'Kopf-Token und Hapax-Überschuss',
        question: 'Erklären Labels und Absatzanfänge den Hapax-Überschuss des Manuskripts gegenüber natürlichen Texten? Ohne eingefrorene Designdatei, die Entscheidungsregel stand vorab im Skript.',
        result: 'Nein. Ohne die 713 Absatzanfänge bleibt der Hapax-Anteil bei 30.000 Tokens praktisch gleich (0,6765 gegen 0,6764; bei zufällig entfernten Tokens 0,679). Von der Lücke zum höchsten natürlichen Text (0,645) schließt das 0,3 %: Der Überschuss liegt im Fließtext, nicht in einem getrennten Namensstrom. Nachträglich, nicht eingefroren: Hapaxe häufen sich an beiden Zeilenrändern und fehlen in der Zeilenmitte; ohne Absatzanfänge und Zeilenränder (20 % der Tokens) sinkt der Anteil auf 0,667, bleibt also über 0,645. Das Zeilenende ist auch in Dantes Commedia angereichert (Reim), der Zeilenanfang dort nicht. Werte bei 30.000 Tokens, daher nicht in der Modelltabelle.',
      },
      'word-codebook': {
        title: 'Wort-Codebuch',
        question: 'Läge das Manuskript bei Wortidentität und Wortfolge im Bereich natürlicher Texte, wenn jedes Wort das Codewort genau eines Klartextworts wäre (bijektiv)? Gegen 13 Referenztexte bei 30.000 Tokens.',
        result: 'Nein. Unmittelbare Wiederholungen gleicher Wörter liegen im Manuskript über dem Zufall (+0,0083), in allen 13 natürlichen Texten darunter (−0,0179 bis −0,0005). Die Wirkung der Wortfolge auf die Zahl verschiedener Paare ist schwächer als in allen 13 Texten, aber nur knapp (Abstand 0,0027). Die übrigen Kennzahlen liegen im natürlichen Bereich. Nicht getestet: Kodes unterhalb der Wortebene und nicht-bijektive Kodes. Die ursprüngliche Deutung der Wiederholungen als Kopiereffekt ist durch den Test der Kopiermechanismen überholt.',
      },
      'copy-mechanism': {
        title: 'Kopiermechanismen',
        question: 'Erzeugen Echo oder lokale Kopie, kalibriert nur auf die Rate unmittelbarer Wiederholungen der ersten Hälfte, die Wortfolge-Statistik der zurückgehaltenen zweiten Hälfte?',
        result: 'Nein, 0 von 5 entscheidenden Kennzahlen. Beide Mechanismen stellen die Wiederholungsrate her, aber weder die Paar-Struktur noch das Wiederauftreten innerhalb von zehn Positionen. Nachträglich, nicht eingefroren: Mischen innerhalb der Zeile reproduziert die Wiederholungsrate (0,0108 gegen 0,0116). Die Wörter wiederholen sich also nicht direkt hintereinander, sondern kommen innerhalb derselben Zeile mehrfach vor (gemessen am gemischten Strom; zu Sprache A und Hand 1 siehe den Test zu Zeilenanteil und Rest). Korrektur: Die Häufung ist nicht erkennbar an die Zeile gebunden, siehe den Vergleich mit handgeschriebener Prosa. Nach dem Zeilenmischen bleiben 55 bis 62 % der Wortfolge-Information übrig. Zeilen sind Schreibzeilen, ob natürliche Texte mit Zeilenumbruch dasselbe zeigen, ist nicht geprüft.',
      },
      'slot-dependency': {
        title: 'Abhängigkeit zwischen Nachbarwörtern',
        question: 'Läuft die Restabhängigkeit zwischen benachbarten Wörtern einer Zeile über das Ende des einen und den Anfang des nächsten Wortes? Gegen den Zeilen-Shuffle, auch auf seltenen Wörtern.',
        result: 'Ja. Von der letzten Einheit des einen zur ersten des nächsten Wortes liegt die Information 0,18 bit über dem Zeilen-Shuffle, auf seltenen Wörtern 0,13 bit. Im Verhältnis zur Bindung im Wortinneren (0,144) liegt die Wortgrenze im natürlichen Bereich (0,04 bis 0,34), im Naibbe-Chiffretext bei 0,006: Die Wortgrenzen sind real. Der Anteil des Paars y → q (44 %) stammt aus einem Abschnittsmix und ist keine allgemeine Eigenschaft (siehe Test zu Sprache, Hand und Abschnitt). Vergleich mit natürlichen Texten nur grob (Zeichen statt Glyph-Einheiten).',
      },
      'line-order-model': {
        title: 'Zeilen-Lexikon mit Übergängen',
        question: 'Erzeugen der Wortvorrat jeder Zeile, Übergänge zwischen letzter und erster Einheit und feste Wortpaare zusammen die Reihenfolge innerhalb der Zeile? Fünf Varianten ohne freien Parameter, gemessen auf der zurückgehaltenen Hälfte.',
        result: 'Nein. Keine Variante trifft mehr als eine von fünf entscheidenden Kennzahlen. Die beste (Übergänge und Wortpaare zusammen) schließt 36 bis 44 % des Abstands zum Zeilen-Shuffle, mehr als die Hälfte bleibt unerklärt. Einfache Gewichts-Modelle genügen damit nicht; ein stärker angepasstes Modell ist nicht getestet.',
      },
      'section-replication': {
        title: 'Sprache, Hand und Abschnitt',
        question: 'Gelten die Befunde zu Wiederholung, Zeilenlexikon, Wortfolge und Rand-Hapaxen in Sprache A und B und für Hand 1 und 2? Ist der große Anteil von y → q eine Eigenschaft der Sprache? Zwei Läufe, der zweite als Folge des ersten.',
        result: 'Unentschieden. Wiederholung, Zeilenlexikon, Wortfolge-Information und die Hapax-Anreicherung an den Zeilenrändern gelten in allen vier Teilmengen. Der y → q-Anteil folgt dem Abschnitt: Biologie-Seiten 0,44, Kräuterseiten in Sprache A und B gleich (0,14 und 0,15, Differenz −0,01 mit Intervall −0,09 bis +0,05). Ein kleiner Sprachunterschied bleibt damit möglich, Sprache und Hand sind nicht trennbar. Mehrfachvergleiche ohne Korrektur, Abschnitt nach Folio-Metadaten.',
      },
      'replication-intervals': {
        title: 'Replikation mit Folio-Jackknife',
        question: 'Halten die Befunde zu Wiederholung, Zeilenlexikon, Wortfolge und Rand-Hapaxen in Sprache A und B und für Hand 1 und 2, wenn die Unsicherheit gültig bestimmt wird? Folios werden ohne Zurücklegen weggelassen, weil der Bootstrap mit Zurücklegen doppelte Folios erzeugte und unbrauchbar war.',
        result: 'Unentschieden. Die Punktwerte bleiben, 43 von 44 Zellen haben ein brauchbares Intervall. Die Wiederholung (G1 > 0) und die Hapax-Anreicherung an den Zeilenrändern sind in allen vier Teilmengen mit Intervall belegt, die Wortfolge-Information (G4 < 0) ebenso, in Sprache A bei knapp verfehlter Brauchbarkeitsprüfung. Der Anteil des Zeilen-Shuffles an den Wiederholungen liegt nur in Sprache B sicher im weit gefassten Bereich, in A, Hand 1 und Hand 2 reicht das Intervall darüber hinaus. Der y → q-Anteil von mindestens 0,20 gilt nur in B und Hand 2. Unterschiede zwischen A und B sowie Hand 1 und 2 bestehen in Grenz-Information, y → q-Anteil und Grenz-/Innen-Verhältnis; nach dem Abschnittstest sind sie dem Abschnittsmix zuzuschreiben. Intervalle gelten für die Folios dieser Teilmengen, ohne Korrektur für Mehrfachvergleiche.',
      },
      'replication-contrasts': {
        title: 'Zeilenanteil und Rest',
        question: 'Sind der Anteil des Zeilenwortvorrats und der verbleibende Rest einzeln belegt, wenn man Differenzen statt Quotienten mit kleinem Nenner misst? Regeln vor der Messung festgelegt, aber nach Sicht der früheren Ergebnisse auf denselben Daten entworfen, also keine unabhängige Bestätigung.',
        result: 'Unentschieden. Der Zeilenwortvorrat erzeugt in allen vier Teilmengen Wiederholungen, und ein Teil der Wortfolge-Information bleibt überall nach dem Mischen innerhalb der Zeile. Dass der Zeilenwortvorrat auch einen Teil der Wortfolge erklärt, ist in Sprache A bei verfehlter Brauchbarkeitsprüfung nur schwach belegt. Mit exakten Erwartungswerten sind die Intervalle etwa halb so breit wie zuvor. Hinweis: In Sprache A und Hand 1 (stark überlappend) bleibt ein Rest der Wiederholungen jenseits des Zeilenwortvorrats (33 bis 43 % des Überschusses), dessen Intervall 0 knapp ausschließt; in B und Hand 2 ist keiner belegt. Dafür war keine Regel festgelegt, ohne Korrektur für Mehrfachvergleiche.',
      },
      'section-generator': {
        title: 'Generator mit Zeilenwortvorrat und Kopplung',
        question: 'Erzeugt ein Modell ohne Klartext aus einer Wortketten-Quelle je Abschnitt, einem Zeilenwortvorrat und Übergängen vom Wortende zum nächsten Wortanfang zugleich die sechs Kennzahlen und die Wortfolge-Statistik? Muss die Kopplung je Abschnitt verschieden sein? Parameter auf der einen Hälfte der Folios geschätzt, auf der anderen gemessen; der Aufbau folgt früheren Befunden am selben Korpus.',
        result: 'Unentschieden. Die vollen Modelle treffen 6 von 12 entscheidenden Kennzahlen. Ein Zeilenwortvorrat mit etwa 2,5 % wiederholten Wörtern erzeugt die Wiederholungen, die Kopplung die Abhängigkeit an der Wortgrenze. Eine gemeinsame Kopplungstabelle trifft sie nur im Gesamtkorpus, in keiner der vier geprüften Abschnittszellen (eine nur knapp); eine Tabelle je Abschnitt halbiert den Fehler und trifft zwei von vier. Zipf α bleibt deutlich zu hoch (1,04 gegen 0,98), die übrige Wortfolge-Information erreicht nur 43 bis 47 % des Manuskriptwerts, und die Hapax-Anreicherung an Absatz- und Zeilenrändern entsteht nicht. Wortketten und Tabellen sind aus dem Manuskript selbst gelernt, das sagt nichts über einen Klartext. Werte bei rund 18.700 Tokens, daher nicht in der Modelltabelle.',
      },
      'edge-generator': {
        title: 'Randmechanismen für den Generator',
        question: 'Entsteht die Hapax-Häufung an Absatz- und Zeilenrändern, wenn der Generator Randwörter anders bildet: durch eine Schicht, die ein Wort aus der Zeilenmitte um eine Glyphe ergänzt oder ändert, oder durch eine eigene Wortquelle je Position? Nach Sicht des Generator-Tests auf denselben Folios entworfen; geschätzt werden Glyphen-Häufigkeiten bzw. Wortketten, nicht die Hapax-Werte.',
        result: 'Unentschieden. Keine Form trifft alle vier Rand-Kennzahlen. Die Glyphen-Schicht trifft den Absatzanfang (knapp) und die Zeilenmitte, überschießt am Zeilenanfang (1,72 gegen 1,37) und reicht am Zeilenende nicht (1,22 gegen 1,44). Die eigene Quelle trifft nur das Zeilenende (knapp). Beide verringern den mittleren Fehler von 0,76 auf 0,23. In dieser einfachen Form passt die Randallograph-Deutung nicht an allen Rändern. Zipf α bleibt zu hoch. Wortketten und Häufigkeiten sind aus dem Manuskript selbst gelernt. Werte bei rund 18.700 Tokens, daher nicht in der Modelltabelle.',
      },
      'scribal-lines': {
        title: 'Zeilenmaße gegen handgeschriebene Prosa',
        question: 'Haben handgeschriebene Prosatexte mit echten Zeilenumbrüchen die Hapax-Häufung an den Zeilenrändern und die Wiederholung innerhalb der Zeile auch? 22 mittelhochdeutsche Handschriften (Referenzkorpus Mittelhochdeutsch, 11. bis 14. Jahrhundert) bei je 11.000 Wörtern, geteilte Wörter einmal wie geschrieben und einmal zusammengefügt.',
        result: 'Unentschieden. Die Hapax-Häufung an Zeilenanfang, Zeilenende und Zeilenmitte liegt im Bereich der Prosa (Zeilenende 1,53 gegen Median 1,53 und 1,63); am Zeilenanfang nur knapp, mit Absatzanfängen läge das Manuskript darüber. Weit außerhalb liegen die unmittelbaren Wiederholungen (2,9-fach gegen 0,07 bis 0,39-fach des Zufalls) und die Häufung innerhalb von Zeilen (2,49 gegen höchstens 1,77). Verschobene Zeilengrenzen ändern die Häufung kaum (1,03). Nachträglich geprüft: Ein Wortvorrat je Zeile ergäbe 1,36, eine Häufung ohne Zeilenbezug 1,00. Die Häufung ist also örtlich und nicht erkennbar an die Zeile gebunden. Einschränkung: Der Abstand bei der Häufung in Zeilen stammt zum Teil aus dem Mischen von Abschnitten und Sprachen, siehe den Test der Kopiermodelle; der Abstand bei den unmittelbaren Wiederholungen bleibt. Eine Vergleichssprache, Mehrfachvergleiche ohne Korrektur.',
      },
      'local-repetition': {
        title: 'Kopiermodelle für die örtliche Wiederholung',
        question: 'Erzeugt eine Kopie früherer Wörter, mit längerer Reichweite als im ersten Kopiertest, die örtliche Häufung gleicher Wörter über alle Abstände, und auch die Wortfolge-Statistik? Parameter auf der einen Hälfte der Folios bestimmt, auf der anderen geprüft; die Modelle beginnen mit den gemischten Wörtern jedes Folios.',
        result: 'Unentschieden. Der größte Teil des Überschusses liegt auf der Ebene der Folios: Schon das Mischen innerhalb des Folios macht gleiche Wörter in allen Abständen etwa 2,1-mal so häufig wie der Zufall (Manuskript beim direkten Nachbarn 3,34). Eine geometrische Kopie mit mittlerem Abstand 8 trifft 5 von 7 Kennzahlen, ein Fenster 4, eine an die Zeile gebundene Kopie 2. Die Wortfolge-Information erzeugt keines. Nachträglich geprüft: Ein Teil des Folio-Überschusses stammt aus dem Mischen von Abschnitten und Sprachen (1,5-fach). In homogenen Teilen bleiben die unmittelbaren Wiederholungen weit über der mittelhochdeutschen Prosa (1,72 bis 2,63 gegen höchstens 0,39), die Häufung in Zeilen dagegen nur teilweise (1,63 bis 2,13 gegen höchstens 1,77).',
      },
      'image-coupling': {
        title: 'Bild und Text: Farbmuster und Wortschatz',
        question: 'Teilen Kräuterseiten mit ähnlich bemalten Zeichnungen mehr Wortschatz als andere Seitenpaare, bei gleicher Sprachklasse und Hand und nach Abzug von Lage, Abstand im Manuskript und Seitenlänge? Das Bildmaß liest nur die Fotos: Anteil grüner, blauer und roter Farbe an zwölf Stellen der Pergamentseite, gemessen gegen den Pergamentton derselben Seite. Trennschärfe vorab an synthetischem Text geprüft.',
        result: 'Unentschieden: kein Zusammenhang nachweisbar. 112 Seiten, 3.580 Paare: Korrelation −0,043 (p 0,16), innerhalb dessen, was synthetischer Text mit denselben Bildern ergibt (−0,062 bis 0,044). Ein eingebauter Zusammenhang auf einem Zehntel der Wörter wäre in allen Probeläufen erkannt worden, auf einem Zwanzigstel in 87 %. Das Maß sieht Farben und ihre Lage, keine Formen; Wörter, die nur eine einzelne Pflanze benennen, kann der Test nicht finden. Kein Beleg, dass Text und Zeichnungen unverbunden sind.',
      },
      'page-repetition': {
        title: 'Wiederholung je Seite: Prosa, Kapitel und Naibbe',
        question: 'Erreichen natürlicher Text oder die Naibbe-Chiffre die Wiederholungen des Manuskripts, wenn sie in dasselbe Seiten- und Zeilenbild gesetzt werden? Fünf Teile des Manuskripts mit je einem Abschnitt und einer Sprachklasse, verglichen mit 35 fortlaufenden Texten, mit Texten mit einem Kapitel je Seite (zwei Kräuterbücher, Mischna, Gesta Romanorum) und mit Naibbe-Chiffretext aus fortlaufendem Klartext und aus einem Kapitel je Seite. Gemessen: direkte Wiederholung, Häufung in Zeilen, Wortschatz der Seite und Nähe im Abstand 2 bis 20. Eine Vergleichsgruppe erreicht einen Wert, wenn ihre höchste Probe ihn erreicht.',
        result: 'Unentschieden. Direkte Wiederholungen: Das Manuskript liegt beim 1,72 bis 2,63-fachen des Zufalls, fortlaufende Texte höchstens beim 0,77-fachen. Mit einem Kapitel je Seite ist das Ergebnis gemischt, nur Mischna-Kapitel kommen heran (bis 2,02). Die Naibbe-Chiffre in veröffentlichter Form erreicht direkte Wiederholung, Zeilenhäufung und Seitenwortschatz in keinem der fünf Teile, auch nicht aus Klartext mit einem Kapitel je Seite (Seitenwortschatz 0,99 bis 1,03 gegen 1,26 bis 1,47); bei der Nähe ist das Ergebnis gemischt. Das zählt gegen diese Chiffre bei diesen Maßen, nicht gegen Chiffren allgemein. Seitenwortschatz, Zeilenhäufung und Nähe erreichen fortlaufende Texte und Kapiteltexte nach der Regel. Nachträglich geprüft: Bei der Zeilenhäufung hängt das stark an formelhaften hebräischen Texten (Bibel, Mischna, Mischne Tora); ohne sie ist das Ergebnis für fortlaufenden Text gemischt, und Kapiteltext erreicht sie nicht. Ohne Mischna ist bei Kapiteltext auch der Seitenwortschatz gemischt; als absoluten Überschuss über dem Zufall erreichen ihn griechische oder lateinische Kapitel in allen Teilen, teils nur knapp. Zwei der fünf Teile liegen weitgehend in derselben Lage. Mehrfachvergleiche ohne Korrektur.',
      },
      'syllable-code': {
        title: 'Silbenkode: ein Wort je Silbe',
        question: 'Kann jedes Manuskriptwort für eine Silbe eines natürlichen Textes stehen, eins zu eins kodiert, als reine Silbe oder mit ihrer Stellung im Wort? 33 Texte (Latein, Italienisch, Griechisch, vokalisiertes Hebräisch und Aramäisch, Hawaiisch, Mittelhochdeutsch), fortlaufend und teils mit einem Kapitel je Seite, im Seiten- und Zeilenbild von fünf Teilen des Manuskripts. Gemessen: Hapax-Anteil, Zipf α, direkte Wiederholung, Häufung in Zeilen, Wortschatz der Seite und Nähe im Abstand 2 bis 20. Der Kode besteht, wenn ein Text alle sechs Werte in mindestens vier Teilen erreicht. Gemessen wird nur, welche Wörter gleich sind: Das Ergebnis gilt für jedes solche Kodebuch, sagt aber nichts über Zeichenentropie oder Wortlänge.',
        result: 'Der Silbenkode scheitert nach vorab festgelegter Regel. Kein Silbentext erreicht alle sechs Werte in auch nur einem Teil, höchstens vier. Der Hapax-Anteil ist in allen fünf Teilen außer Reichweite (Manuskript 0,64 bis 0,71, höchste Silbenprobe 0,57 bis 0,62), die direkte Wiederholung in vier Teilen (Manuskript 1,79 bis 2,63-fach des Zufalls, Silben dort höchstens 1,28-fach; im fünften Teil nur wegen des weiten Intervalls erreicht). Die übrigen vier Maße erreichen einige Silbentexte in jedem Teil. Ganze Wörter derselben Texte kommen näher, bestehen aber auch in keinem Teil. Nicht geprüft: mehrere Formen je Silbe, über mehrere Wörter festgehaltene Schlüssel, andere Sprachen. Für das hebräische Lesemodell bleibt das Urteil offen, weil der Test es nicht prüft.',
      },
    },
    methodNote:
      'Methode: Alle sechs Kennzahlen nach denselben Definitionen wie die Entropie- und Zipf-Prüfungen: H1/H2 wortintern, Positionsbindung als Transinformation zwischen Glyphe und Wortposition, Zipf α als Steigung über die Ränge 1–1000 (nur Typen mit mindestens zwei Vorkommen). Chiffre-Modelle: Greshkos Naibbe-Chiffre, Version 1, mit Originaltabellen; hebräische Buchstaben übernehmen die Tabellenfelder des lateinischen Buchstabens mit demselben Häufigkeitsrang (keine freien Parameter). Je Klartext 52.641 Buchstaben, 10 Seeds, gemessen an den ersten 34.000 Chiffre-Tokens; Voynich-Referenz: 10 Zufallsstichproben zu 34.000 Tokens aus dem Konsenskorpus (39.144 Tokens). Die Referenzprüfungen messen auf eigener Grundlage, weil Hapax-Anteil und Zipf α von der Textgröße abhängen und jede Prüfung gleich große Texte vergleicht: Die Entropie-Prüfung misst den H-Layer mit sicheren Lesungen (rund 37.900 Tokens; H2 2,122 statt 2,116 bit), die Zipf-Prüfung das ganze Konsenskorpus (39.144 Tokens; der Hapax-Anteil liegt dort rund 0,005 niedriger). Als lateinischen Naibbe-Text verwenden Entropie-, Zipf- und Wortlängen-Prüfung Greshkos veröffentlichten Plinius-Chiffretext (eine Kodierung, 34.764 Tokens) statt des Mittels aus zehn eigenen Kodierungen; die Werte weichen um weniger als 0,01 ab (H2 2,001 statt 2,007 bit, Zipf α 0,922 statt 0,913, Hapax-Anteil 0,409 statt 0,413).',
  },
  en: {
    title: 'Model comparison',
    intro:
      'How did the Voynich text come about? Several explanatory models stand side by side here, measured with the same six statistics as the manuscript: a verbose homophonic cipher (Naibbe) with Latin, Italian, Hebrew and German plaintext, Hebrew text through the project’s own character mapping, plaintext without a cipher, and a meaningless generator. The Hebrew reading model behind the lexicon, grammar and translator is one of these models. A model only convinces once it reproduces the manuscript better than the controls.',
    headline: {
      models: 'Model variants compared',
      tests: 'controlled tests',
      hapax: (/** @type {string} */ v, /** @type {string} */ range) => ({ value: v, label: `Hapax share, manuscript · cipher models ${range}` }),
      alpha: (/** @type {string} */ v, /** @type {string} */ range) => ({ value: v, label: `Zipf α, manuscript · cipher models ${range}` }),
    },
    findingsTitle: 'Findings',
    findings: [
      '<strong>H1, H2 and positional binding do not reveal the plaintext language.</strong> Sent through the same verbose cipher, Latin, Italian, Hebrew and German text all land equally close to the manuscript.',
      '<strong>The project’s own mapping does not produce Voynich statistics.</strong> Hebrew text encoded into EVA with it stays at H2 3.05–3.23 bit (manuscript 2.12) and reaches only a third to half of the positional binding. Even a complete, reversible code does not get closer: H2 2.86 bit, positional binding 0.31; with the model’s affixes H2 2.95 bit, positional binding 0.30.',
      '<strong>No model explains the hapax share and Zipf α together.</strong> The cipher models produce too few one-off words and too flat a curve; the generator matches the hapax share but misses α by far.',
      '<strong>The readings do not tell the manuscript apart from controls.</strong> Meaningless Markov text and Latin ciphertext are “read” as often as the manuscript, and the translated passages do not read as more coherent.',
    ],
    statsTitle: 'Six statistics per model',
    statsCaption: 'Values per model; bold: the model closest to the manuscript on that statistic.',
    modelColumn: 'Model',
    metrics: {
      h1: 'H1',
      h2: 'H2',
      posMI: 'Position',
      alpha: 'Zipf α',
      hapax: 'Hapax',
      meanLen: 'Mean len.',
    },
    metricTitles: {
      h1: 'Unigram entropy in bits',
      h2: 'Conditional entropy (word-internal) in bits',
      posMI: 'Positional binding I(glyph; position) in bits',
      alpha: 'Zipf exponent over ranks 1–1000',
      hapax: 'Share of word types that occur exactly once',
      meanLen: 'Mean word length in characters',
    },
    families: {
      manuscript: 'Manuscript',
      cipher: 'Verbose cipher (Naibbe v1)',
      mapping: 'Hebrew through the project mapping',
      plaintext: 'Plaintext without a cipher (Hebrew letters)',
      control: 'Meaningless control',
    },
    models: {
      'voynich': 'Voynich (consensus corpus)',
      'cipher-latin-pliny': 'Latin: Pliny, Naturalis historia',
      'cipher-hebrew-mishnah': 'Hebrew: Mishnah',
      'cipher-hebrew-mishneh-torah': 'Hebrew: Mishneh Torah',
      'cipher-italian-dante': 'Italian: Dante, Commedia',
      'cipher-hebrew-genesis': 'Hebrew: Genesis (WLC)',
      'cipher-latin-genesis': 'Latin: Genesis (Vulgate)',
      'cipher-german-genesis': 'German: Genesis (Elberfelder 1871)',
      'mapping-table-wlc': 'WLC vocalized: mapping table',
      'mapping-lexicon-wlc': 'WLC vocalized: as in the lexicon',
      'mapping-lexicon-onkelos': 'Targum Onkelos vocalized: as in the lexicon',
      'mapping-lexicon-mishneh-torah': 'Mishneh Torah unvocalized: as in the lexicon',
      'mapping-reversible-code': 'WLC vocalized: complete, reversible code',
      'mapping-reversible-code-2': 'WLC vocalized: reversible code with prefixes and suffix',
      'plaintext-wlc-unvocalized': 'WLC unvocalized',
      'plaintext-wlc-niqqud': 'WLC vocalized (niqqud)',
      'control-generator': 'Pseudo-word generator',
    },
    statsNote:
      'The cipher models match H1, H2 and positional binding regardless of the plaintext language; between languages, hapax share and Zipf α differ by only 0.05–0.10, from the manuscript by 0.2–0.3. Hebrew through the project mapping stays at least 0.75 bit above the manuscript’s H2 in all 22 variants of the open table choices tested. Plaintext without a cipher is measured in Hebrew letters; its H1 is not directly comparable because of the larger alphabet. The generator was measured without positional binding.',
    readingTitle: 'Reading tests against controls',
    readingIntro:
      'The same reading pipeline (lexicon, CUT decomposition, word-by-word glosses) applied to the manuscript and to texts without a Hebrew message. A reading model only carries weight once it reads the manuscript clearly better than the controls.',
    readingColumn: 'Measure',
    readingTexts: {
      voynich: 'Voynich',
      markov: 'Markov-2',
      naibbe: 'Naibbe (Latin)',
      generator: 'Generator',
      shuffle: 'Glyphs shuffled',
      random: 'Random',
    },
    readingTextTitles: {
      voynich: 'Random sample from the consensus corpus',
      markov: 'Order-2 glyph chain trained on the manuscript, no message',
      naibbe: 'Naibbe ciphertext of a Latin Pliny text',
      generator: 'The project’s pseudo-word generator',
      shuffle: 'Voynich words with their glyphs shuffled',
      random: 'Glyphs at Voynich frequencies, no order',
    },
    readingMetrics: {
      cutConfident: 'Confident CUT reading (TopGap > 20)',
      lexiconHit: 'Lexicon hit',
      coherence: 'Coherence of the translation (1–5)',
      realText: 'Judged “real text”',
    },
    readingNote:
      'Word level: 2,000 tokens each; the 95 % bootstrap confidence intervals of Voynich, Markov-2 and Naibbe overlap. Sentence level: 30 passages of 12 words, shuffled and unlabeled, rated by three people; rule fixed in advance (one-sided permutation test, Voynich must beat both controls at p < 0.05). Result: Voynich vs. Markov-2 p = 0.68, vs. Naibbe p = 0.24.',
    registerTitle: 'Test register',
    registerIntro: 'Each test with its question, decision rule and result. For pre-registered tests, design, plaintexts and rule were fixed before measuring and frozen by a hash.',
    registerColumns: ['Test', 'Question', 'Result', 'For the Hebrew reading model'],
    registerLink: (/** @type {number} */ n) => `View all ${n} tests with their figures`,
    preregistered: 'pre-registered',
    hashLabel: 'Design hash',
    verdicts: {
      against: 'counts against',
      undecided: 'does not discriminate',
    },
    tests: {
      'encoding': {
        title: 'Encoding test',
        question: 'Does Hebrew or Aramaic text, encoded into EVA with the project’s own mapping, produce Voynich statistics?',
        result: 'No. H2 2.87–3.46 bit instead of 2.12; positional binding 0.19–0.41 instead of 0.70; Zipf α stays at the Hebrew level.',
      },
      'method-step1': {
        title: 'Method test, word level',
        question: 'Does the pipeline read the manuscript better than texts without a Hebrew message?',
        result: 'No. Markov-2 and Naibbe ciphertext get almost as many confident readings and lexicon hits as the manuscript.',
      },
      'blind-coherence': {
        title: 'Blind test, sentence level',
        question: 'Do the translated Voynich passages read as more coherent than translated controls?',
        result: 'No. Mean coherence Voynich 2.20, Markov-2 2.30, Naibbe 1.97; not distinguishable under the rule fixed in advance.',
      },
      'naibbe-hebrew': {
        title: 'Verbose cipher: Hebrew vs. Latin',
        question: 'Does Hebrew plaintext, sent through the same cipher, reproduce the manuscript better than Latin?',
        result: 'Equivalent. Hebrew is closer on three of six statistics and further on one; the cross-check (Mishneh Torah vs. Dante) agrees.',
      },
      'naibbe-genesis': {
        title: 'Verbose cipher: Genesis in three languages',
        question: 'Is the small Hebrew lead on Zipf α and hapax share specific to Hebrew?',
        result: 'No, or unclear. With the same content, German shows the lead on Zipf α even more strongly; on hapax share it lies between Latin and Hebrew.',
      },
      'reversible-code': {
        title: 'Complete, reversible code',
        question: 'Does Hebrew text, encoded into EVA with a complete, uniquely reversible procedure, reproduce the manuscript better than the Naibbe cipher?',
        result: 'No, tested once. Worse on five of six statistics: H2 2.86 bit, positional binding 0.31, mean length 8.2, Zipf α 0.86; only the hapax share (0.61) is closer. Further than Markov-2 on all six.',
      },
      'reversible-code-2': {
        title: 'Reversible code with prefixes and suffix',
        question: 'Does the same code, extended by the model’s documented prefixes and the suffix -aiin (the affix wins over the letter at the word edge), reproduce the manuscript better? Designed after test 1.',
        result: 'No, tested once. Worse than Naibbe on five of six statistics, the absolute bound met on one of six. H2 2.95 bit, positional binding 0.30, mean length 8.0; the affixes change little, H2 even rises.',
      },
      'mechanism-test': {
        title: 'Mechanisms without plaintext',
        question: 'Do self-citation with mutation, table and template, or free spelling variants, calibrated on Language A, predict hapax share and Zipf α on Language B better than Naibbe and the Markov-2 chain? Designed after the code tests.',
        result: 'Undecided. All three equivalent to Naibbe, none meets the absolute bound. Zipf α and hapax share lie closer to Language B (self-citation: α 1.04–1.06 vs 1.06, hapax 0.68 vs 0.66; Naibbe 0.90 and 0.46), but the Markov-2 chain trained on A hits them just as well. The mechanisms add nothing beyond the word-shape source; all miss H2 and positional binding. Values at B size (23,966 tokens), hence not in the model table.',
      },
      'equal-size': {
        title: 'Equal size, equal windows',
        question: 'Are the manuscript’s hapax share and Zipf α out of reach of natural language, Naibbe and the Markov-2 chain when all texts have the same token count and contiguous windows? Designed after the mechanism test.',
        result: 'Undecided. At 30,000 tokens Dante, Dioscorides (Greek) and Judeo-Arabic reach both values together (Dante: hapax 0.64 and α 0.99 vs 0.68 and 1.01), but the manuscript’s hapax share is above all 13 reference texts (at most 0.65). Naibbe is far below (0.43), the Markov-2 chain above (0.72). Randomly mixed windows raise the hapax share of natural texts by 0.01 to 0.09, that of the manuscript by 0.001. Values at 30,000 tokens, hence not in the model table.',
      },
      'language-split': {
        title: 'Language A versus B on the same subject',
        question: 'Does the difference in H2 and positional binding between Language A and B remain when the subject is the same, or does it follow the subject? Folio permutation within subject groups, designed after the equal-size and mechanism tests.',
        result: 'Undecided. Within the herbal pages (A 95, B 32 folios) the H2 difference shrinks from 0.17 to 0.03 bit (p 0.35, not distinguishable from random assignment), positional binding from 0.08 to 0.04 (p 0.048). Within Language B, herbal and biological pages differ more (H2 0.31 bit) than A and B overall; within A, herbal and pharmaceutical pages do not separate on H2. The H2 difference thus mainly follows the subject; language class and hand (1 versus 2 and 5) cannot be separated in the herbal pages. Values at 3,400 tokens, hence not in the model table.',
      },
      'head-removal': {
        title: 'Head tokens and the hapax excess',
        question: 'Do labels and paragraph starts explain the manuscript’s hapax excess over natural texts? No frozen design file; the decision rule was fixed in the script beforehand.',
        result: 'No. Without the 713 paragraph starts the hapax share at 30,000 tokens stays practically the same (0.6765 vs 0.6764; 0.679 with randomly removed tokens). Of the gap to the highest natural text (0.645) this closes 0.3 %: the excess lies in the running text, not in a separate stream of names. Post hoc, not frozen: hapaxes pile up at both line edges and are scarce mid-line; without paragraph starts and line edges (20 % of the tokens) the share falls to 0.667, still above 0.645. The line end is also enriched in Dante’s Commedia (rhyme), the line start is not. Values at 30,000 tokens, hence not in the model table.',
      },
      'word-codebook': {
        title: 'Word codebook',
        question: 'Would the manuscript lie within the range of natural texts for word identity and word order if every word were the code word of exactly one plaintext word (bijective)? Against 13 reference texts at 30,000 tokens.',
        result: 'No. Immediate repeats of the same word are above chance in the manuscript (+0.0083) and below chance in all 13 natural texts (−0.0179 to −0.0005). The effect of word order on the number of distinct pairs is weaker than in all 13 texts, but only narrowly (margin 0.0027). The other measures lie within the natural range. Not tested: codes below word level and non-bijective codes. The original reading of the repeats as a copy effect is superseded by the copy-mechanism test.',
      },
      'copy-mechanism': {
        title: 'Copy mechanisms',
        question: 'Do echo or local copy, calibrated only on the immediate-repeat rate of the first half, produce the word-order statistics of the held-out second half?',
        result: 'No, 0 of 5 decisive measures. Both mechanisms restore the repeat rate, but neither the pair structure nor the return within ten positions. Post hoc, not frozen: shuffling within the line reproduces the repeat rate (0.0108 vs 0.0116). The words thus do not repeat directly one after another but occur several times within the same line (measured on the mixed stream; for Language A and hand 1 see the test on line part and remainder). Correction: the clustering is not recognisably bound to the line, see the comparison with handwritten prose. After the line shuffle 55 to 62 % of the word-order information remains. Lines are scribal lines; whether natural texts with line breaks show the same has not been checked.',
      },
      'slot-dependency': {
        title: 'Dependence between neighbouring words',
        question: 'Does the remaining dependence between neighbouring words in a line run through the end of one word and the start of the next? Against the line shuffle, also on rare words.',
        result: 'Yes. From the last unit of one word to the first unit of the next the information is 0.18 bit above the line shuffle, 0.13 bit on rare words. Relative to the binding inside words (0.144) the word boundary lies within the natural range (0.04 to 0.34), in Naibbe ciphertext at 0.006: the word boundaries are real. The share of the pair y → q (44 %) comes from a mix of sections and is not a general property (see the test on language, hand and section). Comparison with natural texts is rough (characters instead of glyph units).',
      },
      'line-order-model': {
        title: 'Line vocabulary with transitions',
        question: 'Do the vocabulary of each line, transitions between last and first unit and fixed word pairs together generate the word order within the line? Five variants without a free parameter, measured on the held-out half.',
        result: 'No. No variant hits more than one of five decisive measures. The best (transitions and word pairs together) closes 36 to 44 % of the gap to the line shuffle, more than half stays unexplained. Simple weighting models are therefore not enough; a more strongly fitted model is not tested.',
      },
      'section-replication': {
        title: 'Language, hand and section',
        question: 'Do the findings on repeats, line vocabulary, word order and edge hapaxes hold in Language A and B and for hand 1 and 2? Is the large share of y → q a property of the language? Two runs, the second as a follow-up of the first.',
        result: 'Undecided. Repeats, line vocabulary, word-order information and the hapax enrichment at the line edges hold in all four subsets. The y → q share follows the section: biology pages 0.44, herbal pages the same in Language A and B (0.14 and 0.15, difference −0.01 with interval −0.09 to +0.05). A small language difference thus remains possible; language and hand cannot be separated. Multiple comparisons without correction, section from the folio metadata.',
      },
      'replication-intervals': {
        title: 'Replication with folio jackknife',
        question: 'Do the findings on repeats, line vocabulary, word order and edge hapaxes hold in Language A and B and for hand 1 and 2 when the uncertainty is determined validly? Folios are left out without replacement, because the bootstrap with replacement created duplicate folios and was unusable.',
        result: 'Undecided. The point values stay, 43 of 44 cells have a usable interval. The repeats (G1 > 0) and the hapax enrichment at the line edges are backed by an interval in all four subsets, as is the word-order information (G4 < 0), in Language A with a usability check missed narrowly. The share of the repeats produced by the line shuffle lies within the wide range with certainty only in Language B; in A, hand 1 and hand 2 the interval extends beyond it. A y → q share of at least 0.20 holds only in B and hand 2. Differences between A and B and between hand 1 and 2 exist in boundary information, y → q share and the boundary-to-inside ratio; after the section test they are to be attributed to the mix of sections. Intervals hold for the folios of these subsets, with no correction for multiple comparisons.',
      },
      'replication-contrasts': {
        title: 'Line part and remainder',
        question: 'Are the part produced by the line vocabulary and the remainder each backed when differences are measured instead of ratios with a small denominator? Rules fixed before the measurement, but designed after seeing the earlier results on the same data, so not an independent confirmation.',
        result: 'Undecided. In all four subsets the line vocabulary produces repeats, and part of the word-order information remains everywhere after shuffling within the line. That the line vocabulary also explains part of the word order is only weakly backed in Language A, where the usability check failed. With exact expectations the intervals are about half as wide as before. A hint: in Language A and hand 1 (strongly overlapping) a remainder of the repeats beyond the line vocabulary stays (33 to 43 % of the excess), with an interval that narrowly excludes 0; in B and hand 2 none is backed. No rule was fixed for this, and there is no correction for multiple comparisons.',
      },
      'section-generator': {
        title: 'Generator with line vocabulary and coupling',
        question: 'Does a model without plaintext, made of a word-chain source per section, a line vocabulary and transitions from the end of a word to the start of the next, produce both the six statistics and the word-order statistics? Does the coupling have to differ by section? Parameters estimated on one half of the folios and measured on the other; the structure follows earlier findings on the same corpus.',
        result: 'Undecided. The full models hit 6 of 12 decisive measures. A line vocabulary with about 2.5 % repeated words produces the repeats, the coupling the dependence at the word boundary. One shared coupling table hits it only in the whole corpus, in none of the four section cells tested (one only narrowly); one table per section halves the error and hits two of four. Zipf α stays clearly too high (1.04 vs 0.98), the remaining word-order information reaches only 43 to 47 % of the manuscript value, and the hapax enrichment at paragraph and line edges does not arise. Word chains and tables are learned from the manuscript itself, which says nothing about a plaintext. Values at about 18,700 tokens, hence not in the model table.',
      },
      'edge-generator': {
        title: 'Edge mechanisms for the generator',
        question: 'Does the pile-up of hapaxes at paragraph and line edges arise when the generator forms edge words differently: by a layer that adds or changes one glyph of a mid-line word, or by a separate word source per position? Designed after seeing the generator test, on the same folios; glyph frequencies or word chains are estimated, not the hapax values.',
        result: 'Undecided. Neither form hits all four edge measures. The glyph layer hits the paragraph start (narrowly) and the line middle, overshoots at the line start (1.72 vs 1.37) and falls short at the line end (1.22 vs 1.44). The separate source hits only the line end (narrowly). Both reduce the mean error from 0.76 to 0.23. In this simple form the edge-allograph reading does not fit at all edges. Zipf α stays too high. Word chains and frequencies are learned from the manuscript itself. Values at about 18,700 tokens, hence not in the model table.',
      },
      'scribal-lines': {
        title: 'Line measures against handwritten prose',
        question: 'Do handwritten prose texts with real line breaks also show the pile-up of hapaxes at line edges and the repetition within the line? 22 Middle High German manuscripts (Reference Corpus of Middle High German, 11th to 14th century) at 11,000 words each, divided words once as written and once rejoined.',
        result: 'Undecided. The pile-up of hapaxes at line start, line end and mid-line lies within the range of the prose (line end 1.53 vs medians of 1.53 and 1.63); at the line start only narrowly, and with paragraph starts the manuscript would lie above. Far outside are the immediate repeats (2.9 times vs 0.07 to 0.39 times chance) and the clustering within lines (2.49 vs at most 1.77). Moving the line boundaries hardly changes the clustering (1.03). Checked afterwards: a vocabulary per line would give 1.36, clustering without relation to lines 1.00. The clustering is therefore local and not recognisably bound to the line. Limitation: part of the gap in the clustering within lines comes from mixing sections and languages, see the test of the copy models; the gap in the immediate repeats remains. One comparison language, multiple comparisons without correction.',
      },
      'local-repetition': {
        title: 'Copy models for the local repetition',
        question: 'Does copying earlier words, with a longer reach than in the first copy test, produce the local clustering of identical words at all distances, and also the word-order statistics? Parameters set on one half of the folios and checked on the other; the models start from the shuffled words of each folio.',
        result: 'Undecided. Most of the excess sits at the level of the folio: shuffling within the folio alone makes identical words about 2.1 times as frequent as chance at all distances (manuscript at the direct neighbour 3.34). A geometric copy with a mean distance of 8 hits 5 of 7 measures, a window 4, a copy bound to the line 2. None produces the word-order information. Checked afterwards: part of the folio excess comes from mixing sections and languages (1.5 times). In homogeneous parts the immediate repeats stay far above the Middle High German prose (1.72 to 2.63 vs at most 0.39), the clustering within lines only partly (1.63 to 2.13 vs at most 1.77).',
      },
      'image-coupling': {
        title: 'Image and text: paint patterns and vocabulary',
        question: 'Do herbal pages with similarly painted drawings share more vocabulary than other page pairs, at the same language class and scribe and after removing gathering, distance in the manuscript and page length? The image measure reads the photographs only: share of green, blue and red paint at twelve places of the parchment page, measured against the parchment tone of the same page. Sensitivity checked beforehand on synthetic text.',
        result: 'Undecided: no link shown. 112 pages, 3,580 pairs: correlation −0.043 (p 0.16), within what synthetic text with the same images gives (−0.062 to 0.044). A planted link on a tenth of the words would have been detected in every trial run, on a twentieth in 87 %. The measure sees colours and their placement, not shapes; words that name a single plant only cannot be found by this test. No evidence that text and drawings are unrelated.',
      },
      'page-repetition': {
        title: 'Repetition per page: prose, chapters and Naibbe',
        question: 'Do natural text or the Naibbe cipher reach the repetitions of the manuscript when set into the same page and line layout? Five parts of the manuscript, each with one section and one language class, compared with 35 continuous texts, with texts with one chapter per page (two herbals, Mishnah, Gesta Romanorum) and with Naibbe ciphertext from continuous plaintext and from one chapter per page. Measured: immediate repetition, clustering within lines, vocabulary of the page and nearness at distance 2 to 20. A comparison group reaches a value if its highest sample reaches it.',
        result: 'Undecided. Immediate repeats: the manuscript is at 1.72 to 2.63 times chance, continuous texts at 0.77 times at most. With one chapter per page the result is mixed, only Mishnah chapters come close (up to 2.02). The Naibbe cipher as published reaches immediate repetition, line clustering and page vocabulary in none of the five parts, not even from plaintext with one chapter per page (page vocabulary 0.99 to 1.03 vs 1.26 to 1.47); for nearness the result is mixed. This counts against this cipher on these measures, not against ciphers in general. Continuous texts and chapter texts reach page vocabulary, line clustering and nearness by the rule. Checked afterwards: for line clustering this depends strongly on formulaic Hebrew texts (Bible, Mishnah, Mishneh Torah); without them the result for continuous text is mixed, and chapter text does not reach it. Without the Mishnah the page vocabulary is mixed for chapter text too; as absolute excess over chance, Greek or Latin chapters reach it in all parts, partly only narrowly. Two of the five parts lie largely in the same gathering. Multiple comparisons without correction.',
      },
      'syllable-code': {
        title: 'Syllable code: one word per syllable',
        question: 'Can each manuscript word stand for one syllable of a natural text, coded one to one, as the plain syllable or marked with its position in the word? 33 texts (Latin, Italian, Greek, vocalized Hebrew and Aramaic, Hawaiian, Middle High German), continuous and partly with one chapter per page, in the page and line layout of five parts of the manuscript. Measured: hapax share, Zipf α, immediate repetition, clustering within lines, vocabulary of the page and nearness at distance 2 to 20. The code passes if one text reaches all six values in at least four parts. Only the identity of words is measured: the result holds for every such codebook, but says nothing about glyph entropy or word length.',
        result: 'The syllable code fails by the rule fixed beforehand. No syllable text reaches all six values in even one part, four at most. The hapax share is out of reach in all five parts (manuscript 0.64 to 0.71, highest syllable sample 0.57 to 0.62), immediate repetition in four parts (manuscript 1.79 to 2.63 times chance, syllables there 1.28 times at most; reached in the fifth part only because its interval is wide). The other four measures are reached by some syllable texts in every part. Whole words of the same texts come closer, but pass no part either. Not tested: several forms per syllable, keys held over several words, other languages. For the Hebrew reading model the verdict stays open, because the test does not examine it.',
      },
    },
    methodNote:
      'Method: all six statistics use the same definitions as the entropy and Zipf checks: H1/H2 word-internal, positional binding as mutual information between glyph and word position, Zipf α as the slope over ranks 1–1000 (types with at least two occurrences only). Cipher models: Greshko’s Naibbe cipher, version 1, with the original tables; Hebrew letters take over the table fields of the Latin letter with the same frequency rank (no free parameters). 52,641 letters per plaintext, 10 seeds, measured on the first 34,000 cipher tokens; Voynich reference: 10 random samples of 34,000 tokens from the consensus corpus (39,144 tokens). The reference checks use their own base, because hapax share and Zipf α depend on text size and each check compares texts of equal size: the entropy check measures the H-layer with certain readings only (about 37,900 tokens; H2 2.122 instead of 2.116 bit), the Zipf check the whole consensus corpus (39,144 tokens; its hapax share is about 0.005 lower). As the Latin Naibbe text, the entropy, Zipf and word-length checks use Greshko’s published Pliny ciphertext (one encoding, 34,764 tokens) instead of the mean of ten own encodings; the values differ by less than 0.01 (H2 2.001 instead of 2.007 bit, Zipf α 0.922 instead of 0.913, hapax share 0.409 instead of 0.413).',
  },
};

/**
 * Resolve the model-comparison content for the active locale.
 * @param {'en'|'de'} [locale]
 * @returns {typeof MODEL_COMPARISON_CONTENT.en}
 */
export function modelComparisonContent(locale = 'de') {
  return MODEL_COMPARISON_CONTENT[locale] ?? MODEL_COMPARISON_CONTENT.de;
}

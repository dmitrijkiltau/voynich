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

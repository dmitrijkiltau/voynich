/**
 * Bilingual prose of Part A of the system document ("model-independent findings").
 * The numbers come from the data modules (part-a.js); only wording lives here.
 * Resolve via {@link partAContent}.
 */
export const PART_A_CONTENT = {
  de: {
    partA: 'Teil A: Modellunabhängige Befunde',
    partAIntro: 'Die Befunde in Teil A hängen nicht vom hebräischen Lesemodell ab. Sie beschreiben Korpus und Text und stellen jede Kennzahl neben ihre Kontrolle (Markov-2-Text, Naibbe-Chiffretext, Positions-Shuffle). Jedes Modell wird an ihnen gemessen, auch das in Teil B.',
    partB: 'Teil B: Archiviertes hebräisches Lesemodell, Status: nicht gestützt',
    partBIntro: 'Teil B dokumentiert das hebräische Lesemodell: Zeichenzuordnung, Lexikon, Grammatik, Rückwärtstest. Status: Die Lesungen haben die Kontrolltests bisher nicht bestanden. Teil B beschreibt das Modell und belegt es nicht.',
    sections: {
      comparison: 'Modellvergleich: sechs Kennzahlen',
      entropy: 'Entropie',
      slots: 'Positionsbindung der Glyphen',
      edge: 'Randglyphen (OP-A)',
      hapax: 'Hapax-Check (OP16)',
      images: 'Bildbeschreibungen',
      problems: 'Offene Probleme am Manuskript',
    },
    comparison: {
      intro: 'Jedes Modell, wie es das Manuskript erzeugt haben könnte, wird mit denselben sechs Kennzahlen gemessen: Unigramm- und Konditionalentropie (H1, H2), Positionsbindung der Glyphen, Zipf-Exponent α, Hapax-Anteil und mittlere Wortlänge. Die Zeile „Manuskript“ ist der Mittelwert von zehn Stichproben des Konsenskorpus mit je 34.000 Tokens; die Chiffre-Zeilen sind Mittel über zehn Seeds.',
      finding: 'Befund: Die Chiffre-Modelle treffen H1, H2 und Positionsbindung unabhängig von der Klartextsprache, erreichen aber nur einen Hapax-Anteil von 0,36 bis 0,46 und α von 0,90 bis 0,95. Hebräisch über die Projekt-Zuordnung bleibt bei H2 über 3 bit. Der Pseudowort-Generator trifft den Hapax-Anteil, aber nicht α. Kein Modell erreicht alle sechs Werte zugleich.',
    },
    entropy: {
      intro: 'Wortinterne Entropie des Manuskripts (H-Layer) neben Referenztexten, Kontrollen und dem Naibbe-Chiffretext, jeweils in bit.',
      columns: ['Text', 'Alphabet', 'H1', 'H2'],
    },
    slots: {
      intro: 'Glyphen mit der stärksten Bindung an die Wortposition (Anteil initial, medial, final in Prozent; KL-Divergenz vom Positions-Marginal des Korpus, H-Layer, Wörter mit mindestens drei Glyphen). Die Bindung ist eine Eigenschaft des Textes. Naibbe-Chiffretext erreicht sie ebenfalls (Position 0,68 bis 0,70 bit gegen 0,70 im Manuskript, siehe A1), sie trennt also Modelle nicht.',
      columns: ['Glyphe', 'Vorkommen', 'initial %', 'medial %', 'final %', 'KL (bit)'],
    },
    edge: {
      intro: (/** @type {number} */ forms, /** @type {string} */ share, /** @type {string} */ lines, /** @type {string} */ tokens) =>
        `Manche Wortformen stehen fast nur am Zeilenanfang, obwohl ihr Stamm überall vorkommt (ychor 16 von 16, aber chor randneutral). Die Normalisierung fasst Formen mit mehr als 60 % Zeileninitialanteil, die einem kurzen Präfix plus belegtem randneutralem Stamm entsprechen, mit dem Stamm zusammen, ohne Lexikon. Im Korpus (${lines} Zeilen, ${tokens} Tokens) betrifft das ${forms} Formen und ${share} der Tokens.`,
      prefixHead: ['Präfix', 'Formen'],
      control: 'Kontrolle: In Markov-2-Text mit derselben Zeilenstruktur (10 Läufe) sind es 0 bis 2 Formen und höchstens 0,04 % der Tokens. Die Kontrolle hat keine Positionsabhängigkeit; sie zeigt nur, dass die Konfinierung kein Artefakt der Glyphenstatistik ist. Die Übereinstimmung der Segmentierung mit der Grammatiktabelle ändert sich durch die Normalisierung von 100 auf 95,7 % und trennt auch vorher nicht vom Kontrolltext (Markov-2: 95,7 bis 100 %). Nicht normalisiert sind das Final-m, für das ein Zielwort fehlt, sowie CUT und Randartefakt-Check.',
    },
    images: {
      intro: (/** @type {number} */ n) => `Beschreibende Befunde der Bildanalyse an ${n} Folios mit Bildabgleich. Sie sind unabhängig vom Text und von jeder Lesung.`,
      columns: ['Merkmal', 'Folios'],
      rows: {
        layout: 'Layouttyp',
        none: 'ohne Angabe',
        redYes: 'Rotes Farbsystem aktiv',
        redNo: 'Rotes Farbsystem inaktiv',
        marker: 'Folios mit {plant}-Marker',
        zone: 'Textfreie Pflanzenzone',
        morph: 'Folios mit Pflanzenmorphologie',
      },
    },
  },
  en: {
    partA: 'Part A: Model-independent findings',
    partAIntro: 'The findings in Part A do not depend on the Hebrew reading model. They describe corpus and text and put every figure next to its control (Markov-2 text, Naibbe ciphertext, position shuffle). Every model is measured against them, including the one in Part B.',
    partB: 'Part B: Archived Hebrew reading model, status: not supported',
    partBIntro: 'Part B documents the Hebrew reading model: character mapping, lexicon, grammar, backwards test. Status: the readings have not passed the control tests so far. Part B describes the model and does not prove it.',
    sections: {
      comparison: 'Model comparison: six statistics',
      entropy: 'Entropy',
      slots: 'Positional binding of glyphs',
      edge: 'Edge glyphs (OP-A)',
      hapax: 'Hapax check (OP16)',
      images: 'Image descriptions',
      problems: 'Open problems about the manuscript',
    },
    comparison: {
      intro: 'Each model of how the manuscript might have come about is measured with the same six statistics: unigram and conditional entropy (H1, H2), positional binding of glyphs, Zipf exponent α, hapax share and mean word length. The "Manuscript" row is the mean of ten samples of the consensus corpus with 34,000 tokens each; the cipher rows are means over ten seeds.',
      finding: 'Finding: the cipher models match H1, H2 and positional binding regardless of the plaintext language, but reach only a hapax share of 0.36 to 0.46 and α of 0.90 to 0.95. Hebrew via the project mapping stays above 3 bit in H2. The pseudoword generator matches the hapax share but not α. No model reaches all six values at once.',
    },
    entropy: {
      intro: 'Word-internal entropy of the manuscript (H layer) next to reference texts, controls and the Naibbe ciphertext, in bit.',
      columns: ['Text', 'Alphabet', 'H1', 'H2'],
    },
    slots: {
      intro: 'Glyphs with the strongest binding to word position (share initial, medial, final in percent; KL divergence from the corpus position marginal, H layer, words with at least three glyphs). The binding is a property of the text. Naibbe ciphertext reaches it as well (position 0.68 to 0.70 bit against 0.70 in the manuscript, see A1), so it does not separate models.',
      columns: ['Glyph', 'Occurrences', 'initial %', 'medial %', 'final %', 'KL (bit)'],
    },
    edge: {
      intro: (/** @type {number} */ forms, /** @type {string} */ share, /** @type {string} */ lines, /** @type {string} */ tokens) =>
        `Some word forms stand almost only at line start although their stem occurs everywhere (ychor 16 of 16, while chor is edge-neutral). The normalisation merges forms with a line-initial share above 60 % that equal a short prefix plus an attested, edge-neutral stem into the stem, without a lexicon. In the corpus (${lines} lines, ${tokens} tokens) this affects ${forms} forms and ${share} of the tokens.`,
      prefixHead: ['Prefix', 'Forms'],
      control: 'Control: in Markov-2 text with the same line structure (10 runs) it affects 0 to 2 forms and at most 0.04 % of the tokens. The control has no position dependence; it only shows that the confinement is not an artefact of the glyph statistics. The normalisation changes the match of the segmentation with the grammar table from 100 to 95.7 %, and before it the match does not separate from the control text either (Markov-2: 95.7 to 100 %). Not normalised: final -m, for which no target form exists, and CUT and the edge-artifact check.',
    },
    images: {
      intro: (/** @type {number} */ n) => `Descriptive findings of the image analysis on ${n} folios with an image comparison. They are independent of the text and of any reading.`,
      columns: ['Feature', 'Folios'],
      rows: {
        layout: 'Layout type',
        none: 'not specified',
        redYes: 'Red colour system active',
        redNo: 'Red colour system inactive',
        marker: 'Folios with {plant} marker',
        zone: 'Text-free plant zone',
        morph: 'Folios with plant morphology',
      },
    },
  },
};

/** @param {'en'|'de'} [locale] */
export function partAContent(locale = 'de') {
  return PART_A_CONTENT[locale] ?? PART_A_CONTENT.de;
}

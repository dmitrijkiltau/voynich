/**
 * Bilingual prose of the findings in the system document.
 * The numbers come from the data modules (system-findings.js); only wording lives here.
 * Resolve via {@link findingsContent}.
 */
export const FINDINGS_CONTENT = {
  de: {
    intro: 'Befunde zu Korpus und Text, unabhängig von jedem Lesemodell, jeweils neben ihrer Kontrolle (Markov-2-Text, Naibbe-Chiffretext, Positions-Shuffle).',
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
      intro: 'Unigramm- und Konditionalentropie (H1, H2), Positionsbindung, Zipf α, Hapax-Anteil und mittlere Wortlänge. „Manuskript“: Mittel aus zehn Stichproben zu 34.000 Konsens-Tokens; Chiffre-Zeilen: Mittel über zehn Seeds.',
    },
    entropy: {
      intro: 'Wortinterne Entropie des Manuskripts (H-Layer) neben Referenztexten, Kontrollen und dem Naibbe-Chiffretext, jeweils in bit.',
      columns: ['Text', 'Alphabet', 'H1', 'H2'],
    },
    slots: {
      intro: 'Glyphen mit der stärksten Bindung an die Wortposition (H-Layer, Wörter ab drei Glyphen; KL gegen die Positionsverteilung des Korpus). Naibbe-Chiffretext bindet ähnlich stark (Abschnitt 1), die Bindung trennt also keine Modelle.',
      columns: ['Glyphe', 'Vorkommen', 'initial %', 'medial %', 'final %', 'KL (bit)'],
    },
    edge: {
      intro: (/** @type {number} */ forms, /** @type {string} */ share, /** @type {string} */ lines, /** @type {string} */ tokens) =>
        `Die optionale Normalisierung führt Formen mit über 60 % Zeilenanfang, die aus kurzem Präfix und randneutralem Stamm bestehen, mit dem Stamm zusammen: ${forms} Formen, ${share} von ${tokens} Tokens in ${lines} Zeilensegmenten. Kontrolle und Offenes: OP-A in Abschnitt 7.`,
      prefixHead: ['Präfix', 'Formen'],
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
    intro: 'Findings about corpus and text, independent of any reading model, each next to its control (Markov-2 text, Naibbe ciphertext, position shuffle).',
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
      intro: 'Unigram and conditional entropy (H1, H2), positional binding, Zipf α, hapax share and mean word length. “Manuscript”: mean of ten samples of 34,000 consensus tokens; cipher rows: means over ten seeds.',
    },
    entropy: {
      intro: 'Word-internal entropy of the manuscript (H layer) next to reference texts, controls and the Naibbe ciphertext, in bit.',
      columns: ['Text', 'Alphabet', 'H1', 'H2'],
    },
    slots: {
      intro: 'Glyphs most strongly bound to a word position (H layer, words of three or more glyphs; KL against the corpus position distribution). Naibbe ciphertext binds about as strongly (section 1), so the binding separates no models.',
      columns: ['Glyph', 'Occurrences', 'initial %', 'medial %', 'final %', 'KL (bit)'],
    },
    edge: {
      intro: (/** @type {number} */ forms, /** @type {string} */ share, /** @type {string} */ lines, /** @type {string} */ tokens) =>
        `The optional normalisation merges forms with a line-initial share above 60 %, made of a short prefix and an edge-neutral stem, into that stem: ${forms} forms, ${share} of ${tokens} tokens in ${lines} line segments. Control and open points: OP-A in section 7.`,
      prefixHead: ['Prefix', 'Forms'],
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
export function findingsContent(locale = 'de') {
  return FINDINGS_CONTENT[locale] ?? FINDINGS_CONTENT.de;
}

import { linkFor } from '$lib/i18n/link.js';

/**
 * Bilingual translator content (homepage launcher + /translator page). Resolve via
 * {@link translatorContent}.
 */
export const TRANSLATOR_CONTENT = {
  de: {
    title: 'Übersetzungstool',
    intro: 'EVA-Text in das Eingabefeld eingeben (Wörter durch Leerzeichen oder · getrennt; neue Zeile = neue Phrase, = markiert ein Absatzende). Das Tool durchsucht das bestätigte <a href="' + linkFor('de', '/lexikon') + '">Lexikon</a>, erkennt Präfixe und zeigt Hebräisch, Wort-für-Wort-Analyse und deutsche Bedeutung an. Unbekannte Wörter werden als solche markiert.',
    methodNote: {
      title: 'Hinweis zur Methodik',
      text: (/** @type {string} */ lexicon) => `Das Tool arbeitet auf dem bestätigten <a href="${linkFor('de', '/lexikon')}">Lexikon</a> (${lexicon} Einträge, ★★★ oder höher). Komplexe Komposita und unbekannte Wörter werden als „unbekannt“ markiert. Die Ausgabe ist eine <em>Hypothese</em>, keine fertige Übersetzung. Dieselbe Pipeline „liest“ sinnfreien Markov-Text und lateinischen Chiffretext fast genauso oft wie das Manuskript, siehe <a href="${linkFor('de', '/validierung?check=model-comparison')}">Modellvergleich</a>.`,
    },
    inputPlaceholder: "z.B.  daiin · shedy · sar · al · dam\n→ neue Zeile = neue Phrase",
    coverageLabel:    'erkannte Tokens',
    panels: {
      input:               'EVA-Eingabe',
      folio:               'Folio laden',
      analysis:            'Analyse',
      paragraphCountLabel: (/** @type {number} */ n) => `${n} Paragraphen`,
      titleCountLabel:     (/** @type {number} */ n) => `${n} Titel`,
      phraseCountLabel:    (/** @type {number} */ n) => `${n} Phrasen`,
      paragraphLabel:      (/** @type {number} */ n) => `Paragraph ${n}`,
      titleLabel:          (/** @type {number} */ n) => `Titel ${n}`,
      phraseLabel:         (/** @type {number} */ n) => `Phrase ${n}`,
      hebrew:              'Hebräisch (RTL)',
      german:              'Bedeutung (Deutsch)',
      tokens:              'Token-Analyse',
      gloss:               'Wort-für-Wort-Analyse',
    },
    clearAriaLabel:     'Eingabe löschen',
    examplesAriaLabel:  'Beispielsequenzen',
    folioAreaAriaLabel: 'Folio direkt laden',
    folioLoadAriaLabel: (/** @type {string} */ page) => `Folio ${page} laden`,
    coverageAriaLabel:  (/** @type {number} */ known, /** @type {number} */ total) => `${known} von ${total} Tokens erkannt`,
    readabilityFolioLabel: (/** @type {number} */ pct, /** @type {number} */ known, /** @type {number} */ total) => `Lesbarkeit (Folio-Konsensus): ${pct} % (${known}/${total} Tokens)`,
    paraCountTitle:     (/** @type {number} */ known, /** @type {number} */ total) => `${known} von ${total} erkannt`,
    tokensAriaLabel:    (/** @type {string} */ id) => `Erkannte Tokens ${id}`,
    glossAriaLabel:     (/** @type {string} */ id) => `Wort-für-Wort-Analyse ${id}`,
    glossColumns:       { eva: 'EVA', heb: 'Hebräisch', de: 'Bedeutung', conf: 'Konf.', type: 'Typ' },
    unknown:            'unbekannt',
    markLineEnd:        'Zeilenende (-)',
    markColophon:       'Kolophon (=)',
    grammar: {
      r41Fail:    (/** @type {string} */ reason) => `R41-Präfixhierarchie verletzt (${reason})`,
      r65Fail:    (/** @type {string} */ reason) => `R65-Glyphen-Positionsklasse verletzt (${reason === 'q' ? 'q nicht wortinitial' : 'e am Wortrand'})`,
      r40Cap:     'R40 v2: Basiswurzel ≤ 3 Konsonanten → Deckel',
      d1:         'D1: Doppelkonsonant (Phonotaktik)',
      d2:         'D2: Laryngal-Cluster (Phonotaktik)',
      connective: 'R41-Konnektiv: Präfixkette + Relativsuffix, keine lexikalische Wurzel',
      r6Death:    'R6 (Kandidat, Spr. B): sheol/shol am Zeilenende → Todesprognose; die Position ist im Korpus nicht belegt',
      r6Heal:     'R6 (Kandidat, Spr. B): or am Zeilenende → Heilungsprognose; die Position ist im Korpus nicht belegt',
      wordClass:  (/** @type {string} */ cls) => `Semantische Wortklasse: ${cls}`,
    },
    folioFilterPlaceholder: 'Folio filtern, z.B. f21v',
    folioFilterAriaLabel:   'Folio-Liste filtern',
    folioNoMatch:           'Kein Folio gefunden',
    expandAll:              'Alle aufklappen',
    collapseAll:            'Alle zuklappen',
    launcher: {
      submit: 'Übersetzen',
    },
    folioStatus: {
      local: (/** @type {string} */ page, /** @type {number} */ n) => `${page} · ${n} Abs. (lokal)`,
      error: (/** @type {string} */ page) => `Fehler: ${page} nicht gefunden`,
    },
  },
  en: {
    title: 'Translation tool',
    intro: 'Enter EVA text into the input field (words separated by spaces or ·; a new line = a new phrase, = marks a paragraph end). The tool searches the confirmed <a href="' + linkFor('en', '/lexicon') + '">lexicon</a>, recognizes prefixes, and shows Hebrew, a word-by-word analysis, and the German meaning. Unknown words are marked as such.',
    methodNote: {
      title: 'Note on methodology',
      text: (/** @type {string} */ lexicon) => `The tool works on the confirmed <a href="${linkFor('en', '/lexicon')}">lexicon</a> (${lexicon} entries, ★★★ or higher). Complex compounds and unknown words are marked as \u201Cunknown\u201D. The output is a <em>hypothesis</em>, not a finished translation. The same pipeline \u201Creads\u201D meaningless Markov text and Latin ciphertext almost as often as the manuscript, see the <a href="${linkFor('en', '/validation?check=model-comparison')}">model comparison</a>.`,
    },
    inputPlaceholder: "e.g.  daiin · shedy · sar · al · dam\n→ new line = new phrase",
    coverageLabel:    'recognized tokens',
    panels: {
      input:               'EVA input',
      folio:               'Load folio',
      analysis:            'Analysis',
      paragraphCountLabel: (/** @type {number} */ n) => `${n} paragraphs`,
      titleCountLabel:     (/** @type {number} */ n) => `${n} titles`,
      phraseCountLabel:    (/** @type {number} */ n) => `${n} phrases`,
      paragraphLabel:      (/** @type {number} */ n) => `Paragraph ${n}`,
      titleLabel:          (/** @type {number} */ n) => `Title ${n}`,
      phraseLabel:         (/** @type {number} */ n) => `Phrase ${n}`,
      hebrew:              'Hebrew (RTL)',
      german:              'Meaning (German)',
      tokens:              'Token analysis',
      gloss:               'Word-for-word analysis',
    },
    clearAriaLabel:     'Clear input',
    examplesAriaLabel:  'Example sequences',
    folioAreaAriaLabel: 'Load folio directly',
    folioLoadAriaLabel: (/** @type {string} */ page) => `Load folio ${page}`,
    coverageAriaLabel:  (/** @type {number} */ known, /** @type {number} */ total) => `${known} of ${total} tokens recognized`,
    readabilityFolioLabel: (/** @type {number} */ pct, /** @type {number} */ known, /** @type {number} */ total) => `Readability (folio consensus): ${pct} % (${known}/${total} tokens)`,
    paraCountTitle:     (/** @type {number} */ known, /** @type {number} */ total) => `${known} of ${total} recognized`,
    tokensAriaLabel:    (/** @type {string} */ id) => `Recognized tokens ${id}`,
    glossAriaLabel:     (/** @type {string} */ id) => `Word-for-word analysis ${id}`,
    glossColumns:       { eva: 'EVA', heb: 'Hebrew', de: 'Meaning', conf: 'Conf.', type: 'Type' },
    unknown:            'unknown',
    markLineEnd:        'Line end (-)',
    markColophon:       'Colophon (=)',
    grammar: {
      r41Fail:    (/** @type {string} */ reason) => `R41 prefix hierarchy violated (${reason})`,
      r65Fail:    (/** @type {string} */ reason) => `R65 glyph position class violated (${reason === 'q' ? 'q not word-initial' : 'e at word edge'})`,
      r40Cap:     'R40 v2: base root ≤ 3 consonants → cap',
      d1:         'D1: double consonant (phonotactics)',
      d2:         'D2: laryngeal cluster (phonotactics)',
      connective: 'R41 connective: prefix chain + relative suffix, no lexical root',
      r6Death:    'R6 (candidate, speech B): sheol/shol at line end → death prognosis; the position is not borne out in the corpus',
      r6Heal:     'R6 (candidate, speech B): or at line end → healing prognosis; the position is not borne out in the corpus',
      wordClass:  (/** @type {string} */ cls) => `Semantic word class: ${cls}`,
    },
    folioFilterPlaceholder: 'Filter folios, e.g. f21v',
    folioFilterAriaLabel:   'Filter folio list',
    folioNoMatch:           'No folio found',
    expandAll:              'Expand all',
    collapseAll:            'Collapse all',
    launcher: {
      submit: 'Translate',
    },
    folioStatus: {
      local: (/** @type {string} */ page, /** @type {number} */ n) => `${page} · ${n} para. (local)`,
      error: (/** @type {string} */ page) => `Error: ${page} not found`,
    },
  },
};

/**
 * Resolve the translator content for the active locale.
 * @param {'en'|'de'} [locale]
 * @returns {typeof TRANSLATOR_CONTENT.en}
 */
export function translatorContent(locale = 'de') {
  return TRANSLATOR_CONTENT[locale] ?? TRANSLATOR_CONTENT.de;
}

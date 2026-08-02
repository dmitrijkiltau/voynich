/**
 * Bilingual lexicon-section chrome (titles, table headers, filter labels).
 * The lexicon entries themselves (lexicon.data.js) keep German glosses by
 * design — see AGENTS.md. Resolve per-locale via {@link lexiconContent}.
 */
export const LEXICON_CONTENT = {
  de: {
    title: (/** @type {string} */ lexicon) => `Bestätigtes Lexikon (${lexicon} Einträge)`,
    intro: 'Alle Einträge mit ★★★ oder höher, getrennt nach Stammwörtern und abgeleiteten Formen. Klick auf das EVA-Wort fügt es in die Eingabe ein.',
    tables: {
      stems:             'A. Stammwörter',
      stemsCandidates:   'B. Stammwörter (R43 Kandidaten)',
      derived:           'C. Abgeleitete Lexikon-Einträge',
      derivedCandidates: 'D. Abgeleitete Lexikon-Einträge (R43 Kandidaten)',
    },
    columns: {
      eva:             'EVA',
      heb:             'Hebräisch',
      de:              'Bedeutung',
      layer:           'Schicht',
      isAnchor:        'Anker',
      anchorFolio:     'Folio',
      rules:           'Regeln',
      confidenceStars: 'Konf.',
      morph:           'Morph.',
      evidence:        'Evidenz',
    },
    filter: {
      searchLabel:       'Suche',
      searchPlaceholder: 'EVA, Bedeutung, Morph. …',
      clearAll:          'Alle Filter löschen',
      prefix:            'Präfix',
      suffix:            'Suffix',
      layer:             'Schicht',
      layerAll:          'Alle',
      rules:             'Regeln',
      rulesPh:           'z.B. R40',
      starsMin:          'Sterne',
      corpus:            'Korpus',
    },
    noResults:          'Keine Einträge gefunden.',
    loadingMore:        'Lade weitere Einträge …',
    candidateBadge:     'Kand.',
    opACandidateBadge:  'OP-A',
    opACandidateTitle:  'Randartefakt-Kandidat — siehe OP-A (Positions-Konfinierung), Status offen',
    uncertainTitle:     'Semantik unsicher',
    insertTitle:        (/** @type {string} */ eva) => `In Eingabe einfügen: ${eva}`,
    aliasOf:            'Alias von',
    aliases:            'Alias',
  },
  en: {
    title: (/** @type {string} */ lexicon) => `Confirmed lexicon (${lexicon} entries)`,
    intro: 'All entries rated ★★★ or higher, split into stem words and derived forms. Clicking an EVA word inserts it into the input.',
    tables: {
      stems:             'A. Stem words',
      stemsCandidates:   'B. Stem words (R43 candidates)',
      derived:           'C. Derived lexicon entries',
      derivedCandidates: 'D. Derived lexicon entries (R43 candidates)',
    },
    columns: {
      eva:             'EVA',
      heb:             'Hebrew',
      de:              'Meaning',
      layer:           'Layer',
      isAnchor:        'Anchor',
      anchorFolio:     'Folio',
      rules:           'Rules',
      confidenceStars: 'Conf.',
      morph:           'Morph.',
      evidence:        'Evidence',
    },
    filter: {
      searchLabel:       'Search',
      searchPlaceholder: 'EVA, meaning, morph. …',
      clearAll:          'Clear all filters',
      prefix:            'Prefix',
      suffix:            'Suffix',
      layer:             'Layer',
      layerAll:          'All',
      rules:             'Rules',
      rulesPh:           'e.g. R40',
      starsMin:          'Stars',
      corpus:            'Corpus',
    },
    noResults:          'No entries found.',
    loadingMore:        'Loading more entries …',
    candidateBadge:     'Cand.',
    opACandidateBadge:  'OP-A',
    opACandidateTitle:  'Margin-artifact candidate — see OP-A (position confinement), status open',
    uncertainTitle:     'Semantics uncertain',
    insertTitle:        (/** @type {string} */ eva) => `Insert into input: ${eva}`,
    aliasOf:            'Alias of',
    aliases:            'Aliases',
  },
};

/**
 * Resolve the lexicon-section chrome for the active locale.
 * @param {'en'|'de'} [locale]
 * @returns {typeof LEXICON_CONTENT.en}
 */
export function lexiconContent(locale = 'de') {
  return LEXICON_CONTENT[locale] ?? LEXICON_CONTENT.de;
}

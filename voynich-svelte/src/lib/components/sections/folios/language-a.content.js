export const LANG_A_CONTENT = {
  title: (/** @type {string} */ foliosA) => `Sprache A — Quires A–D (${foliosA})`,
  comparisonTitle: 'Sprache A vs. B — Hauptunterschiede',
  corpusTitle: 'Quires A–D — Textkorpus (alle analysierten Folios)',
  columns: {
    feature:    'Merkmal',
    langBHeader:'Sprache B (f57r, f103r)',
    langAHeader: (/** @type {string} */ foliosA) => `Sprache A (${foliosA})`,
    folio:      'Folio',
    plant:      'Pflanze',
    signal:     'Textsignal',
    confidence: 'Konf.',
  },
};

/**
 * Bilingual folio-detail chrome. Folio data itself (folio JSON, register
 * labels) keeps German values by design — see AGENTS.md. Resolve per-locale
 * via {@link folioDetailContent}.
 */
export const FOLIO_DETAIL_CONTENT = {
  de: {
    scanLink:      '2014 Scan (Beinecke Digital Library) ↗',
    transcriptionLink: 'Transkription (Voynich.nu) ↗',
    sections: {
      baseData:      'Basisdaten',
      transcribers:  'Transkriptoren',
      rules:         'Regeln',
      iconographic:  'Ikonographische Analyse',
      textSignals:   'Textsignale',
    },
    fields: {
      registerType:   'Register-Typ',
      languageClass:  'Sprach-Klasse',
      writerHand:     'Schreiber-Hand',
      botanicalId:    'Botanische ID',
      alternatives:   'Alternativen',
      petersen:       'Petersen',
      pharmacology:   'Pharmakologie',
      siglen:         'Siglen',
      illuType:       'Illustrationstyp',
      layout:         'Layout',
      signals:        'Signale',
      register:       'Register',
      leitterme:      'Leitterme',
      imageText:      'Bild-Text',
      plantMorph:     'Pflanzenmorphologie',
    },
  },
  en: {
    scanLink:      '2014 scan (Beinecke Digital Library) ↗',
    transcriptionLink: 'Transcription (Voynich.nu) ↗',
    sections: {
      baseData:      'Base data',
      transcribers:  'Transcribers',
      rules:         'Rules',
      iconographic:  'Iconographic analysis',
      textSignals:   'Text signals',
    },
    fields: {
      registerType:   'Register type',
      languageClass:  'Language class',
      writerHand:     'Scribe hand',
      botanicalId:    'Botanical ID',
      alternatives:   'Alternatives',
      petersen:       'Petersen',
      pharmacology:   'Pharmacology',
      siglen:         'Sigla',
      illuType:       'Illustration type',
      layout:         'Layout',
      signals:        'Signals',
      register:       'Register',
      leitterme:      'Key terms',
      imageText:      'Image–text',
      plantMorph:     'Plant morphology',
    },
  },
};

/**
 * Resolve the folio-detail chrome for the active locale.
 * @param {'en'|'de'} [locale]
 * @returns {typeof FOLIO_DETAIL_CONTENT.en}
 */
export function folioDetailContent(locale = 'de') {
  return FOLIO_DETAIL_CONTENT[locale] ?? FOLIO_DETAIL_CONTENT.de;
}

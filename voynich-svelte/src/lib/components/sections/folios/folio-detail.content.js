/**
 * Bilingual folio-detail chrome. Folio data itself (folio JSON, register
 * labels) keeps German values by design — see AGENTS.md. Resolve per-locale
 * via {@link folioDetailContent}.
 */
export const FOLIO_DETAIL_CONTENT = {
  de: {
    archiveNote:   'Hebräisches Lesemodell, archiviert: Es hat die Kontrolltests nicht bestanden. Diese Angaben sind kein Beleg.',
    scanLink:      '2014 Scan (Beinecke Digital Library) ↗',
    transcriptionLink: 'Transkription (Voynich.nu) ↗',
    sections: {
      baseData:      'Basisdaten',
      codicology:    'Kodikologie',
      transcribers:  'Transkriptoren',
      iconographic:  'Ikonographische Analyse',
      archive:       'Archiviertes Modell',
    },
    fields: {
      registerType:   'Register-Typ',
      languageClass:  'Sprach-Klasse',
      writerHand:     'Schreiber-Hand',
      page:           'Seite',
      leaves:         'Blatt',
      panels:         'Panels',
      bifolio:        'Bifolio',
      quire:          'Lage',
      subsets:        'Teilmengen',
      subject:        'Thema',
      text:           'Text',
      colors:         'Farben',
      botanicalId:    'Botanische ID',
      alternatives:   'Alternativen',
      petersen:       'Petersen',
      siglen:         'Siglen',
      illuType:       'Illustrationstyp',
      layout:         'Layout',
      signals:        'Signale',
      rules:          'Regeln',
      plantMorph:     'Pflanzenmorphologie',
    },
  },
  en: {
    archiveNote:   'Hebrew reading model, archived: it did not pass the control tests. This content is no evidence.',
    scanLink:      '2014 scan (Beinecke Digital Library) ↗',
    transcriptionLink: 'Transcription (Voynich.nu) ↗',
    sections: {
      baseData:      'Base data',
      codicology:    'Codicology',
      transcribers:  'Transcribers',
      iconographic:  'Iconographic analysis',
      archive:       'Archived model',
    },
    fields: {
      registerType:   'Register type',
      languageClass:  'Language class',
      writerHand:     'Scribe hand',
      page:           'Page',
      leaves:         'Leaf',
      panels:         'Panels',
      bifolio:        'Bifolio',
      quire:          'Quire',
      subsets:        'Subsets',
      subject:        'Subject',
      text:           'Text',
      colors:         'Colors',
      botanicalId:    'Botanical ID',
      alternatives:   'Alternatives',
      petersen:       'Petersen',
      siglen:         'Sigla',
      illuType:       'Illustration type',
      layout:         'Layout',
      signals:        'Signals',
      rules:          'Rules',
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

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
      imageAnalysis: 'Bildauswertung',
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
    paint: {
      title:  'Farbanteile',
      colors: { green: 'Grün', blue: 'Blau', red: 'Rot' },
      method: 'Anteil der Bildpunkte, die als grüne, blaue oder rote Farbe zählen, gemessen auf der Pergamentseite der Fotografie. Farbton und Sättigung werden gegen den Pergamentton derselben Seite bestimmt. Die 4 × 3 Felder zeigen, wo auf der Seite die Farbe liegt.',
      limits: 'Das Maß erfasst Farbe und Lage, keine Formen. Braune und ockerfarbene Bemalung zählt nicht; sehr blasse Farbe kann fehlen, kräftiges Durchscheinen und dunkle Flecken am Rand können mitzählen. Ein Test mit diesem Maß fand keinen Zusammenhang mit dem Wortschatz der Seiten (r = −0,043, p = 0,16).',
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
      imageAnalysis: 'Image analysis',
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
    paint: {
      title:  'Paint shares',
      colors: { green: 'Green', blue: 'Blue', red: 'Red' },
      method: 'Share of image points that count as green, blue or red paint, measured on the parchment page in the photograph. Hue and saturation are judged against the parchment tone of the same page. The 4 × 3 cells show where on the page the paint sits.',
      limits: 'The measure sees colour and position, not shapes. Brown and ochre paint do not count; very pale paint can be missed, strong show-through and dark stains at the edge can count. A test using this measure showed no link to the vocabulary of the pages (r = −0.043, p = 0.16).',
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

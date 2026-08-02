/**
 * Bilingual manuscript-overview content for the homepage. Resolve via
 * {@link manuscriptOverviewContent}.
 */
export const MANUSCRIPT_OVERVIEW_CONTENT = {
  de: {
    title: 'Was ist das Voynich-Manuskript?',
    bodyHtml:
      'Ein handgeschriebener Codex aus Pergament mit rund 240 erhaltenen Seiten, ursprünglich vermutlich 272 Seiten in 20 Lagen. Enthalten sind botanische Abschnitte mit über 100 nicht identifizierten Pflanzenzeichnungen, astronomisch-astrologische Diagramme mit Tierkreiszeichen, balneologische Illustrationen mit badenden Figuren in Röhrensystemen, kosmologische Faltseiten, pharmazeutische Abschnitte sowie ein durchgehender Textabschnitt ohne Illustrationen. Der gesamte Text ist in einer bislang nicht sicher entzifferten Schrift aus etwa 20 bis 25 wiederkehrenden Zeichen verfasst — bekannt als „Voynichese“.',
    facts: [
      { label: 'Signatur', value: 'Beinecke MS 408' },
      { label: 'Aufbewahrungsort', value: 'Yale University, Beinecke Rare Book & Manuscript Library' },
      { label: 'Umfang', value: 'ca. 240 erhaltene Seiten (ursprünglich ca. 272)' },
      { label: 'Maße', value: 'ca. 23,5 × 16,2 cm' },
      { label: 'Material', value: 'Pergament (Kalbshaut)' },
      { label: 'Entstehungszeitraum', value: '1404–1438 (radiokarbondatiert)' },
      { label: 'Sprache/Schrift', value: 'unbekannt („Voynichese“)' },
    ],
  },
  en: {
    title: 'What is the Voynich Manuscript?',
    bodyHtml:
      'A handwritten parchment codex of around 240 surviving pages, originally an estimated 272 pages in 20 quires. It contains botanical sections with over 100 unidentified plant drawings, astronomical-astrological diagrams with zodiac signs, balneological illustrations of bathing figures in tube systems, cosmological fold-out pages, pharmaceutical sections, and a continuous text section without illustrations. The entire text is written in a script that has not yet been reliably deciphered, made of about 20 to 25 recurring signs — known as \u201CVoynichese\u201D.',
    facts: [
      { label: 'Shelfmark', value: 'Beinecke MS 408' },
      { label: 'Location', value: 'Yale University, Beinecke Rare Book & Manuscript Library' },
      { label: 'Extent', value: 'c. 240 surviving pages (originally c. 272)' },
      { label: 'Dimensions', value: 'c. 23.5 × 16.2 cm' },
      { label: 'Material', value: 'Parchment (calfskin)' },
      { label: 'Date of origin', value: '1404–1438 (radiocarbon dated)' },
      { label: 'Language/script', value: 'unknown (\u201CVoynichese\u201D)' },
    ],
  },
};

/**
 * Resolve the manuscript-overview content for the active locale.
 * @param {'en'|'de'} [locale]
 * @returns {typeof MANUSCRIPT_OVERVIEW_CONTENT.en}
 */
export function manuscriptOverviewContent(locale = 'de') {
  return MANUSCRIPT_OVERVIEW_CONTENT[locale] ?? MANUSCRIPT_OVERVIEW_CONTENT.de;
}

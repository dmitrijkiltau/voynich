/**
 * Bilingual methodology prose used by MethodologySection, the
 * decipherment-system document (page + markdown export). Resolve via
 * {@link methodologyContent}.
 */
export const METHODOLOGY_CONTENT = {
  de: {
    title: 'Methodik',
    backwardsTest: {
      title: 'Rückwärtstest-Prinzip',
      description: 'Jede Mapping-Hypothese wird durch Rückwärtstests validiert: Ein bekanntes hebräisches oder aramäisches Wort wird nach dem vorgeschlagenen Mapping in EVA kodiert und im Voynich-Korpus gesucht. Bestätigung erfordert: (a) Vorkommen im Korpus, (b) semantisch plausible Position, (c) kontextuell passende Nachbarwörter.',
    },
    confidence: {
      title: 'Konfidenzskala',
      confidenceStars: 'Sterne',
      label: 'Bedeutung',
      criteria: 'Kriterien',
    },
    anchorFolios: {
      title: 'Anker-Folios',
    },
  },
  en: {
    title: 'Methodology',
    backwardsTest: {
      title: 'Backwards-test principle',
      description: 'Every mapping hypothesis is validated by backwards tests: a known Hebrew or Aramaic word is encoded in EVA according to the proposed mapping and searched in the Voynich corpus. Confirmation requires: (a) occurrence in the corpus, (b) a semantically plausible position, (c) contextually fitting neighboring words.',
    },
    confidence: {
      title: 'Confidence scale',
      confidenceStars: 'Stars',
      label: 'Meaning',
      criteria: 'Criteria',
    },
    anchorFolios: {
      title: 'Anchor folios',
    },
  },
};

/**
 * Resolve the methodology content for the active locale.
 * @param {'en'|'de'} [locale]
 * @returns {typeof METHODOLOGY_CONTENT.en}
 */
export function methodologyContent(locale = 'de') {
  return METHODOLOGY_CONTENT[locale] ?? METHODOLOGY_CONTENT.de;
}

/**
 * Bilingual methodology prose used by MethodologySection, the
 * archive system document (page + markdown export). Resolve via
 * {@link methodologyContent}.
 */
export const METHODOLOGY_CONTENT = {
  de: {
    title: 'Methodik',
    backwardsTest: {
      title: 'Rückwärtstest-Prinzip',
      description: 'Jede Mapping-Hypothese wird rückwärts getestet: Ein bekanntes hebräisches oder aramäisches Wort wird in EVA kodiert und im Korpus gesucht. Bestätigung verlangt Vorkommen, plausible Position und passende Nachbarwörter.',
    },
    confidence: {
      title: 'Konfidenzskala',
      confidenceStars: 'Sterne',
      label: 'Bedeutung',
      criteria: 'Kriterien',
      note: 'Sterne messen die Belegdichte eines Tokens, nicht die Richtigkeit der Lesung. Deren Status ist durchweg „ungetestet“: Keine Glosse hat einen Kontrolltest bestanden (OP15). Bei Regeln heißt „belegt“: zwei unabhängige Belege, keine bestätigte Deutung.',
    },
    anchorFolios: {
      title: 'Anker-Folios',
    },
  },
  en: {
    title: 'Methodology',
    backwardsTest: {
      title: 'Backwards-test principle',
      description: 'Every mapping hypothesis is tested backwards: a known Hebrew or Aramaic word is encoded in EVA and searched in the corpus. Confirmation requires occurrence, a plausible position and fitting neighbouring words.',
    },
    confidence: {
      title: 'Confidence scale',
      confidenceStars: 'Stars',
      label: 'Meaning',
      criteria: 'Criteria',
      note: 'Stars measure how densely a token is attested, not whether the reading is right. Reading status is “untested” throughout: no gloss has passed a control test (OP15). For rules, “attested” means two independent attestations, not a confirmed interpretation.',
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

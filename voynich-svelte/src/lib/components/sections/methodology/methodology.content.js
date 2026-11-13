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
      note: 'Die Sterne messen die Belegdichte eines Tokens im Korpus (Folios mit Mehrheitskonsens, Rückwärtstest, Kreuzregister). Sie sagen nichts über die Richtigkeit der hebräischen Lesung. Deren Status wird getrennt geführt und ist derzeit für alle Einträge „ungetestet“: Keine Glosse hat einen Kontrolltest bestanden (OP15). Für Grammatikregeln gilt dasselbe: „belegt“ heißt mindestens zwei unabhängige Korpusbelege, nicht eine bestätigte Deutung.',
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
      note: 'The stars measure how densely a token is attested in the corpus (folios with majority consensus, backwards test, cross-register). They say nothing about whether the Hebrew reading is right. That status is kept separately and is currently "untested" for every entry: no gloss has passed a control test (OP15). The same holds for grammar rules: "attested" means at least two independent corpus attestations, not a confirmed interpretation.',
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

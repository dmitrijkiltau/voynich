import { linkFor } from '$lib/i18n/link.js';

/**
 * Bilingual methodological-care content for the homepage. Resolve via
 * {@link methodicalCareContent}.
 */
export const METHODICAL_CARE_CONTENT = {
  de: {
    title: 'Methodische Sorgfalt',
    bodyHtml:
      'Keine der geprüften Erklärungen ist bewiesen. Die hebräischen Lesungen unterscheiden das Manuskript bisher nicht von sinnfreien Kontrolltexten, weder auf Wort- noch auf Satzebene; das Modell ist deshalb archiviert, und Lexikon, Grammatik und Übersetzer dokumentieren nur noch einen Arbeitsstand, keine Entzifferung. Eine verbose Chiffre erklärt die niedrige Entropie und die Positionsbindung des Manuskripts mit jeder geprüften Klartextsprache. Den hohen Anteil an Einmalwörtern zusammen mit der steilen Zipf-Kurve erklärt aber bisher kein Modell.',
    link: linkFor('de', '/validierung?check=open-problems'),
    linkLabel: '→ Alle offenen Probleme ansehen',
  },
  en: {
    title: 'Methodological care',
    bodyHtml:
      'None of the explanations tested is proven. So far the Hebrew readings do not tell the manuscript apart from meaningless control texts, neither at word nor at sentence level; the model is therefore archived, and the lexicon, grammar and translator only document work in progress, not a decipherment. A verbose cipher explains the manuscript\u2019s low entropy and positional binding with every plaintext language tested. But no model yet explains the high share of one-off words together with the steep Zipf curve.',
    link: linkFor('en', '/validation?check=open-problems'),
    linkLabel: '→ View all open problems',
  },
};

/**
 * Resolve the methodical-care content for the active locale.
 * @param {'en'|'de'} [locale]
 * @returns {typeof METHODICAL_CARE_CONTENT.en}
 */
export function methodicalCareContent(locale = 'de') {
  return METHODICAL_CARE_CONTENT[locale] ?? METHODICAL_CARE_CONTENT.de;
}

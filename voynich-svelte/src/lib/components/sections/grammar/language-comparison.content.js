/**
 * Language A vs. B section chrome, localized. Research content lives in
 * language-comparison.data.js.
 * @typedef {{
 *   title: string,
 *   lead: string,
 *   conclusionLabel: string,
 *   sharedTitle: string,
 *   differsTitle: string,
 *   comparisonTitle: string,
 *   feature: string,
 *   language: (letter: string) => string,
 *   folioCount: (total: number, analyzed: number) => string,
 *   showInRegister: string,
 *   bothLanguages: string,
 *   verdicts: Record<'shared' | 'variant' | 'register', string>,
 *   details: string,
 *   rules: string,
 *   evidenceTitle: (n: number) => string,
 *   evidenceIntro: string,
 * }} LanguageComparisonContent
 */

/** @type {Record<'de'|'en', LanguageComparisonContent>} */
export const LANGUAGE_COMPARISON_CONTENT = {
  de: {
    title: 'Sprache A vs. B',
    lead: 'Currier teilte das Manuskript 1976 statistisch in zwei „Sprachen“. Das Entzifferungssystem liest sie als Mundarten eines Textsystems: gleicher Wortschatz, gleiche Präfixe und Textbau, andere Vokalfärbung und Formeln.',
    conclusionLabel: 'Schlussfolgerung',
    sharedTitle: 'Identisch',
    differsTitle: 'Verschieden',
    comparisonTitle: 'Merkmal für Merkmal',
    feature: 'Merkmal',
    language: (letter) => `Sprache ${letter}`,
    folioCount: (total, analyzed) => `${total} Folios · ${analyzed} analysiert`,
    showInRegister: 'Im Folio-Register zeigen',
    bothLanguages: 'A = B',
    verdicts: {
      shared:   'identisch',
      variant:  'abweichend',
      register: 'Registereffekt',
    },
    details: 'Details',
    rules: 'Regeln',
    evidenceTitle: (n) => `Belege nach Lage und Bifolio (${n})`,
    evidenceIntro: 'Befunde aus der Lagen- und Bifolio-Analyse, auf denen der Vergleich beruht.',
  },
  en: {
    title: 'Language A vs B',
    lead: 'In 1976 Currier split the manuscript into two statistical “languages”. The decipherment system reads them as dialects of one text system: same vocabulary, prefixes and structure, different vowel colouring and formulas.',
    conclusionLabel: 'Conclusion',
    sharedTitle: 'Identical',
    differsTitle: 'Different',
    comparisonTitle: 'Feature by feature',
    feature: 'Feature',
    language: (letter) => `Language ${letter}`,
    folioCount: (total, analyzed) => `${total} folios · ${analyzed} analyzed`,
    showInRegister: 'Show in folio register',
    bothLanguages: 'A = B',
    verdicts: {
      shared:   'identical',
      variant:  'differs',
      register: 'register effect',
    },
    details: 'Details',
    rules: 'Rules',
    evidenceTitle: (n) => `Evidence by quire and bifolio (${n})`,
    evidenceIntro: 'Findings from the quire and bifolio analysis that the comparison rests on.',
  },
};

/** @param {'en'|'de'} [locale] @returns {LanguageComparisonContent} */
export function languageComparisonContent(locale = 'de') {
  return LANGUAGE_COMPARISON_CONTENT[locale] ?? LANGUAGE_COMPARISON_CONTENT.de;
}

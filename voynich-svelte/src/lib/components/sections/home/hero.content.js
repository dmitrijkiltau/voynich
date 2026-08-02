import { linkFor } from '$lib/i18n/link.js';

/**
 * Bilingual hero content for the homepage. Resolve via {@link heroContent}.
 */
export const HERO_CONTENT = {
  de: {
    title: 'Ein formales Framework zur Analyse des Voynich-Manuskripts',
    introHtml: 'Das Voynich-Manuskript ist bis heute nicht entziffert. Dieses Projekt prüft eine konkrete Lesehypothese: Mischna-Hebräisch mit jüdisch-aramäischen Lehnpartikeln, geschrieben in einem konsonantischen Alphabet mit Niqqud-Vokalmarkierungen — strukturiert als medizinischer Traktat im hippokratischen Schema Diagnose → Symptom → Therapie → Prognose.',
    frameworkHtml: () =>
      'Keine Entzifferungs-Behauptung, sondern ein überprüfbares Regelwerk: Jede Lesart muss dieselben Grammatikregeln bestehen. Jede Vorhersage ist dokumentiert und jeder offene Widerspruch einsehbar.',
    cmdPlaceholder: 'Springe zu Folio (z. B. f4v), suche ein Lexem oder eine Grammatikregel …',
    ctas: [
      { href: linkFor('de', '/validierung'), label: '→ Validierung ansehen', primary: true },
      { href: linkFor('de', '/lexikon'), label: '→ Lexikon durchsuchen', primary: false },
    ],
  },
  en: {
    title: 'A formal framework for analyzing the Voynich Manuscript',
    introHtml: 'The Voynich Manuscript remains undeciphered to this day. This project tests a concrete reading hypothesis: Mishnaic Hebrew with Judeo-Aramaic loan particles, written in a consonant alphabet with Niqqud vowel markings — structured as a medical treatise in the Hippocratic scheme diagnosis → symptom → therapy → prognosis.',
    frameworkHtml: () =>
      'Not a decipherment claim, but a testable rule system: every reading must pass the same grammar rules. Every prediction is documented, and every open contradiction is visible.',
    cmdPlaceholder: 'Jump to folio (e.g. f4v), search a lexeme or a grammar rule …',
    ctas: [
      { href: linkFor('en', '/validation'), label: '→ View validation', primary: true },
      { href: linkFor('en', '/lexicon'), label: '→ Browse lexicon', primary: false },
    ],
  },
};

/**
 * Resolve the hero content for the active locale.
 * @param {'en'|'de'} [locale]
 * @returns {typeof HERO_CONTENT.en}
 */
export function heroContent(locale = 'de') {
  return HERO_CONTENT[locale] ?? HERO_CONTENT.de;
}

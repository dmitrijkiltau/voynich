import { linkFor } from '$lib/i18n/link.js';

/**
 * Bilingual hero content for the homepage. Resolve via {@link heroContent}.
 */
export const HERO_CONTENT = {
  de: {
    title: 'Ein formales Framework für das Voynich-Manuskript',
    introHtml: 'Das Voynich-Manuskript ist bis heute nicht entziffert. Dieses Projekt testet eine konkrete Hypothese: Mischna-Hebräisch mit jüdisch-aramäischen Lehnpartikeln, geschrieben in einem konsonantischen Alphabet mit Niqqud-Vokalzeichen. Kein Entzifferungsanspruch, sondern ein überprüfbares Regelwerk: Jede Lesart muss dieselben Grammatikregeln bestehen, jede Vorhersage ist dokumentiert.',
    cmdPlaceholder: 'Springe zu Folio (z. B. f4v), suche ein Lexem oder eine Grammatikregel …',
    ctas: [
      { href: linkFor('de', '/validierung'), label: '→ Validierung ansehen', primary: true },
      { href: linkFor('de', '/lexikon'), label: '→ Lexikon durchsuchen', primary: false },
    ],
  },
  en: {
    title: 'A formal framework for the Voynich Manuscript',
    introHtml: 'The Voynich Manuscript is still undeciphered. This project tests one concrete hypothesis: Mishnaic Hebrew with Judeo-Aramaic loan particles, written in a consonant alphabet with Niqqud vowel markings. No decipherment claim, just a testable rule system: every reading must pass the same grammar rules, every prediction is documented.',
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

import { linkFor } from '$lib/i18n/link.js';

/**
 * Bilingual hero content for the homepage. Resolve via {@link heroContent}.
 */
export const HERO_CONTENT = {
  de: {
    title: 'Ein formales Framework zur Analyse des Voynich-Manuskripts',
    introHtml: 'Das Voynich-Manuskript ist bis heute nicht entziffert. Dieses Projekt testet eine konkrete Hypothese: Mischna-Hebräisch mit jüdisch-aramäischen Lehnpartikeln, geschrieben in einem konsonantischen Alphabet mit Niqqud-Vokalzeichen.',
    cmdPlaceholder: 'Folio (z. B. f4v), Lexem (z. B. aiin), Grammatikregel (z. B. R42)',
    ctas: [
      { href: linkFor('de', '/validierung'), label: '→ Validierung ansehen', primary: true },
      { href: linkFor('de', '/lexikon'), label: '→ Lexikon durchsuchen', primary: false },
    ],
  },
  en: {
    title: 'A formal framework for analyzing the Voynich Manuscript',
    introHtml: 'The Voynich Manuscript is still undeciphered. This project tests one concrete hypothesis: Mishnaic Hebrew with Judeo-Aramaic loan particles, written in a consonant alphabet with Niqqud vowel markings.',
    cmdPlaceholder: 'Folio (e.g. f4v), lexeme (e.g. aiin), grammar rule (e.g. R42)',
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

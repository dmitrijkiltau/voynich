import { linkFor } from '$lib/i18n/link.js';

/**
 * Bilingual hero content for the homepage. Resolve via {@link heroContent}.
 */
export const HERO_CONTENT = {
  de: {
    title: 'Das Voynich-Manuskript: Modelle im Vergleich',
    introHtml: 'Das Voynich-Manuskript ist bis heute nicht entziffert. Dieses Projekt misst konkurrierende Erklärungen — verbose Chiffren mit verschiedenen Klartextsprachen, eine hebräische Lesung, sinnfreie Generatoren — mit denselben Kennzahlen wie das Manuskript und prüft jede Lesung gegen Kontrolltexte ohne Botschaft.',
    cmdPlaceholder: 'Folio (z. B. f4v), Lexem (z. B. aiin), Grammatikregel (z. B. R42)',
    ctas: [
      { href: linkFor('de', '/validierung?check=model-comparison'), label: '→ Modellvergleich ansehen', primary: true },
      { href: linkFor('de', '/validierung'), label: '→ Alle Prüfungen', primary: false },
    ],
  },
  en: {
    title: 'The Voynich Manuscript: models compared',
    introHtml: 'The Voynich Manuscript is still undeciphered. This project measures competing explanations — verbose ciphers with different plaintext languages, a Hebrew reading, meaningless generators — with the same statistics as the manuscript, and tests every reading against control texts that carry no message.',
    cmdPlaceholder: 'Folio (e.g. f4v), lexeme (e.g. aiin), grammar rule (e.g. R42)',
    ctas: [
      { href: linkFor('en', '/validation?check=model-comparison'), label: '→ View model comparison', primary: true },
      { href: linkFor('en', '/validation'), label: '→ All checks', primary: false },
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

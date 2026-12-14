import { linkFor } from '#lib/i18n/link.js';

/**
 * One sample page per section type, shown as a scan strip below the hero.
 * @type {{ slug: string, label: { de: string, en: string } }[]}
 */
export const HERO_PAGES = [
  { slug: 'f009v', label: { de: 'Kräuter', en: 'Herbal' } },
  { slug: 'f073r', label: { de: 'Tierkreis', en: 'Zodiac' } },
  { slug: 'f078r', label: { de: 'Badende', en: 'Bathing' } },
  { slug: 'f057v', label: { de: 'Kosmologie', en: 'Cosmology' } },
  { slug: 'f099r', label: { de: 'Pharmazie', en: 'Pharmacy' } },
  { slug: 'f103r', label: { de: 'Nur Text', en: 'Text only' } },
];

/**
 * Bilingual hero content for the homepage. Resolve via {@link heroContent}.
 */
export const HERO_CONTENT = {
  de: {
    title: 'Das Voynich-Manuskript: Modelle im Vergleich',
    introHtml: 'Das Voynich-Manuskript ist nicht entziffert. Dieses Projekt prüft konkurrierende Erklärungen seines Textes, von verbosen Chiffren in mehreren Sprachen bis zu sinnfreien Generatoren.',
    pagesLabel: 'Beispielseiten je Abschnitt',
    cmdPlaceholder: 'Folio suchen (z. B. f4v)',
    ctas: [
      { href: linkFor('de', '/validierung?check=model-comparison'), label: '→ Modellvergleich ansehen', primary: true },
      { href: linkFor('de', '/folios'), label: '→ Folio-Register', primary: false },
    ],
  },
  en: {
    title: 'The Voynich Manuscript: models compared',
    introHtml: 'The Voynich Manuscript is undeciphered. This project tests competing explanations of its text, from verbose ciphers in several languages to meaningless generators.',
    pagesLabel: 'Sample pages by section',
    cmdPlaceholder: 'Search a folio (e.g. f4v)',
    ctas: [
      { href: linkFor('en', '/validation?check=model-comparison'), label: '→ View model comparison', primary: true },
      { href: linkFor('en', '/folios'), label: '→ Folio register', primary: false },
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

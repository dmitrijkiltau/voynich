import { linkFor } from '$lib/i18n/link.js';

/**
 * Bilingual "explore further" content for the homepage. Resolve via
 * {@link exploreMoreContent}.
 */
export const EXPLORE_MORE_CONTENT = {
  de: {
    title: 'Weiterführende Bereiche',
    tiles: [
      { label: 'Modellvergleich', href: linkFor('de', '/validierung?check=model-comparison') },
      { label: 'Lexikon', href: linkFor('de', '/lexikon') },
      { label: 'Grammatikregeln', href: linkFor('de', '/grammatik') },
      { label: 'Folio-Register', href: linkFor('de', '/folios') },
      { label: 'Offene Probleme', href: linkFor('de', '/validierung?check=open-problems') },
      { label: 'Zeichenmapping', href: linkFor('de', '/methodik#mapping') },
      { label: 'API-Dokumentation', href: linkFor('de', '/api.md') },
    ],
  },
  en: {
    title: 'Explore further',
    tiles: [
      { label: 'Model comparison', href: linkFor('en', '/validation?check=model-comparison') },
      { label: 'Lexicon', href: linkFor('en', '/lexicon') },
      { label: 'Grammar rules', href: linkFor('en', '/grammar') },
      { label: 'Folio register', href: linkFor('en', '/folios') },
      { label: 'Open problems', href: linkFor('en', '/validation?check=open-problems') },
      { label: 'Sign mapping', href: linkFor('en', '/methodology#mapping') },
      { label: 'API documentation', href: linkFor('en', '/api.md') },
    ],
  },
};

/**
 * Resolve the explore-more content for the active locale.
 * @param {'en'|'de'} [locale]
 * @returns {typeof EXPLORE_MORE_CONTENT.en}
 */
export function exploreMoreContent(locale = 'de') {
  return EXPLORE_MORE_CONTENT[locale] ?? EXPLORE_MORE_CONTENT.de;
}

export const LEXICON_DERIVED_CONTENT = {
  de: { title: 'Abgeleitete Einträge' },
  en: { title: 'Derived entries' },
};

/**
 * @param {'en'|'de'} [locale]
 * @returns {typeof LEXICON_DERIVED_CONTENT.en}
 */
export function lexiconDerivedContent(locale = 'de') {
  return LEXICON_DERIVED_CONTENT[locale] ?? LEXICON_DERIVED_CONTENT.de;
}

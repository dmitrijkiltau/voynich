export const LEXICON_STEMS_CONTENT = {
  de: { title: 'Stammwörter' },
  en: { title: 'Stem words' },
};

/**
 * @param {'en'|'de'} [locale]
 * @returns {typeof LEXICON_STEMS_CONTENT.en}
 */
export function lexiconStemsContent(locale = 'de') {
  return LEXICON_STEMS_CONTENT[locale] ?? LEXICON_STEMS_CONTENT.de;
}

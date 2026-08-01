/**
 * Bilingual word-class prose used by WordClassesSection and the
 * decipherment-system document (page + markdown export). Resolve via
 * {@link wordClassesContent}.
 */
export const WORD_CLASSES_CONTENT = {
  de: {
    title: 'Wortklassen-System',
    intro: 'Taxonomie der neun Wortklassen mit statistischen Exklusionsmustern.',
    exclTitle: 'Statistische Exklusionsmuster',
    exclIntroHtml: 'Drei nachgewiesene Exklusionen (alle p &lt; 0,01):',
    columns: { cls: 'Klasse', words: 'Wörter (EVA)', fn: 'Funktion im Text' },
    inLexicon: 'im Lexikon',
  },
  en: {
    title: 'Word-class system',
    intro: 'Taxonomy of the nine word classes with statistical exclusion patterns.',
    exclTitle: 'Statistical exclusion patterns',
    exclIntroHtml: 'Three demonstrated exclusions (all p &lt; 0.01):',
    columns: { cls: 'Class', words: 'Words (EVA)', fn: 'Function in the text' },
    inLexicon: 'in the lexicon',
  },
};

/**
 * Resolve the word-class content for the active locale.
 * @param {'en'|'de'} [locale]
 * @returns {typeof WORD_CLASSES_CONTENT.en}
 */
export function wordClassesContent(locale = 'de') {
  return WORD_CLASSES_CONTENT[locale] ?? WORD_CLASSES_CONTENT.de;
}

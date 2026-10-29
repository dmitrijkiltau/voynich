/**
 * Bilingual references chrome used by ReferencesSection and the
 * decipherment-system document (page + markdown export). Resolve via
 * {@link referencesContent}.
 */
export const REFERENCES_CONTENT = {
  de: {
    title: 'Verankerte Referenz-Sequenzen',
    intro: 'Die am besten verifizierten Sequenzen des Korpus, als Orientierung beim Übersetzen.',
    insertButton: 'In Übersetzer laden',
  },
  en: {
    title: 'Anchored reference sequences',
    intro: 'The best-verified sequences in the corpus, as a guide for translating.',
    insertButton: 'Load into translator',
  },
};

/**
 * Resolve the references content for the active locale.
 * @param {'en'|'de'} [locale]
 * @returns {typeof REFERENCES_CONTENT.en}
 */
export function referencesContent(locale = 'de') {
  return REFERENCES_CONTENT[locale] ?? REFERENCES_CONTENT.de;
}

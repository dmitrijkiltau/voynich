/**
 * Bilingual methodological-principles content for the homepage. Resolve via
 * {@link assumptionsContent}.
 */
export const ASSUMPTIONS_CONTENT = {
  de: {
    title: 'Methodische Grundsätze',
    description: 'Die Regeln, nach denen jedes Modell geprüft wird, gleich welche Erklärung es vertritt.',
    cards: [
      {
        title: 'Konkurrierende Modelle',
        textHtml:
          'Keine Erklärung ist gesetzt. Jedes Modell wird mit denselben Kennzahlen gemessen wie das Manuskript.',
      },
      {
        title: 'Kontrollen zuerst',
        textHtml:
          'Eine Lesung zählt erst, wenn sie das Manuskript besser liest als Texte ohne Botschaft: Markov-Text, lateinischen Chiffretext oder gemischte Glyphen.',
      },
      {
        title: 'Vorregistrierung',
        textHtml:
          'Bei vorregistrierten Tests sind Design, Texte und Entscheidungsregel vor der Messung per Hash eingefroren. Veröffentlicht wird auch, was gegen ein Modell spricht.',
      },
      {
        title: 'Bildanalyse unabhängig vom Text',
        textHtml:
          'Botanische Analysen beginnen mit der Bildbeobachtung, dann folgen eigene Kandidaten. Die Petersen-Liste dient erst am Ende zum Vergleich.',
      },
    ],
  },
  en: {
    title: 'Methodological principles',
    description: 'The rules every model is tested by, whichever explanation it stands for.',
    cards: [
      {
        title: 'Competing models',
        textHtml:
          'No explanation is taken as given. Every model is measured with the same statistics as the manuscript.',
      },
      {
        title: 'Controls first',
        textHtml:
          'A reading counts only if it reads the manuscript better than texts without a message: Markov text, Latin ciphertext or shuffled glyphs.',
      },
      {
        title: 'Pre-registration',
        textHtml:
          'In pre-registered tests, design, texts and decision rule are frozen by a hash before measuring. Results that count against a model are published too.',
      },
      {
        title: 'Image analysis independent of the text',
        textHtml:
          'Botanical analyses start with image observation, then own candidates. The Petersen list is consulted only at the end, for comparison.',
      },
    ],
  },
};

/**
 * Resolve the assumptions content for the active locale.
 * @param {'en'|'de'} [locale]
 * @returns {typeof ASSUMPTIONS_CONTENT.en}
 */
export function assumptionsContent(locale = 'de') {
  return ASSUMPTIONS_CONTENT[locale] ?? ASSUMPTIONS_CONTENT.de;
}

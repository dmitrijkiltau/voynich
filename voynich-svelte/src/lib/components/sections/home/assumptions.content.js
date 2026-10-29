/**
 * Bilingual methodological-principles content for the homepage. Resolve via
 * {@link assumptionsContent}.
 */
export const ASSUMPTIONS_CONTENT = {
  de: {
    title: 'Methodische Grundsätze',
    description: 'Die Regeln, nach denen jedes Modell geprüft wird — unabhängig davon, welche Erklärung es vertritt.',
    cards: [
      {
        title: 'Konkurrierende Modelle',
        textHtml:
          'Keine Erklärung ist gesetzt. Chiffre-, Sprach- und Zufallsmodelle werden mit denselben Kennzahlen gemessen wie das Manuskript: Entropie, Positionsbindung der Glyphen, Zipf-Kurve, Anteil der Einmalwörter, Wortlänge. Das hebräische Lesemodell, auf dem Lexikon, Grammatik und Übersetzer beruhen, ist eines davon.',
      },
      {
        title: 'Kontrollen zuerst',
        textHtml:
          'Eine Lesung zählt erst als Beleg, wenn sie das Manuskript besser liest als Texte ohne Botschaft: Markov-Text aus Voynich-Glyphen, Chiffretext eines lateinischen Klartexts, Wörter mit gemischten Glyphen. Was die Kontrollen genauso gut „lesen“, sagt nichts über die Bedeutung des Manuskripts.',
      },
      {
        title: 'Vorregistrierung',
        textHtml:
          'Bei vorregistrierten Tests stehen Design, Texte und Entscheidungsregel fest, bevor gemessen wird, und sind über einen Hash eingefroren. Ergebnisse werden auch dann veröffentlicht, wenn sie gegen ein Modell sprechen — auch gegen das hebräische.',
      },
      {
        title: 'Bildanalyse unabhängig vom Text',
        textHtml:
          'Botanische Analysen folgen einer festen Reihenfolge: zuerst unabhängige Bildbeobachtung entlang aller morphologischen Merkmale, danach eigene botanische Kandidaten. Ein Abgleich mit der bekannten Petersen-Referenzliste erfolgt ausschließlich am Ende, zu Vergleichszwecken — niemals als Ausgangshypothese.',
      },
    ],
  },
  en: {
    title: 'Methodological principles',
    description: 'The rules every model is tested by — whichever explanation it stands for.',
    cards: [
      {
        title: 'Competing models',
        textHtml:
          'No explanation is taken as given. Cipher, language and random models are measured with the same statistics as the manuscript: entropy, positional binding of the glyphs, Zipf curve, share of one-off words, word length. The Hebrew reading model behind the lexicon, grammar and translator is one of them.',
      },
      {
        title: 'Controls first',
        textHtml:
          'A reading only counts as evidence once it reads the manuscript better than texts without a message: Markov text built from Voynich glyphs, ciphertext of a Latin plaintext, words with shuffled glyphs. What the controls \u201Cread\u201D just as well says nothing about the meaning of the manuscript.',
      },
      {
        title: 'Pre-registration',
        textHtml:
          'For pre-registered tests, design, texts and decision rule are fixed before measuring and frozen by a hash. Results are published even when they count against a model — including the Hebrew one.',
      },
      {
        title: 'Image analysis independent of the text',
        textHtml:
          'Botanical analyses follow a fixed order: first independent image observation along all morphological features, then one\u2019s own botanical candidates. A comparison with the known Petersen reference list happens only at the end, for comparison purposes — never as a starting hypothesis.',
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

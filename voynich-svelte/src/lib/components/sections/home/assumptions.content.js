/**
 * Bilingual core-assumptions content for the homepage. Resolve via
 * {@link assumptionsContent}.
 */
export const ASSUMPTIONS_CONTENT = {
  de: {
    title: 'Grundannahmen des Entzifferungssystems',
    description: 'Die methodischen Leitplanken, auf denen das gesamte Entzifferungssystem aufbaut — von der Grundhypothese bis zur botanischen Prüfmethode.',
    cards: [
      {
        title: 'Grundhypothese',
        textHtml:
          'Ausgangspunkt ist ein konsonantisches Alphabet mit Niqqud-artigen Vokalmarkierungen, das Mischna-Hebräisch mit aramäischen Lehnpartikeln kodiert. Jedes EVA-Transkriptionszeichen ist positionell determiniert einem hebräischen Äquivalent zugeordnet.',
      },
      {
        title: 'Textgattung',
        textHtml:
          'Vorherrschend ist das Schema eines hippokratisch-mittelalterlichen Medizintraktats: Diagnose → Symptombeschreibung → Therapieindikation → Prognose — belegt vor allem in den botanisch-pharmazeutischen Abschnitten. Zwei Bereiche folgen einem eigenen Muster: Der astronomische Abschnitt (u. a. Folio f58r) liest sich als Register aus Pharmakopöe und Fixsternkatalog, nicht als Diagnoseschema. Das Eröffnungsfolio f1r steht als deklarativer, sui-generis-artiger Text außerhalb beider Muster.',
      },
      {
        title: 'Methodik: Rückwärtstest',
        textHtml:
          'Jede Mapping-Hypothese wird über einen Rückwärtstest geprüft: Ein bekanntes hebräisches oder aramäisches Wort wird nach dem vorgeschlagenen Mapping in die EVA-Transkription übertragen und im Korpus gesucht. Als bestätigt gilt ein Treffer nur bei tatsächlichem Vorkommen, semantisch plausibler Position und passenden Nachbarwörtern. Eine fünfstufige Konfidenzskala (1 = spekulativ bis 5 = gesichert) bewertet die Belastbarkeit jedes Lexikoneintrags.',
      },
      {
        title: 'Zeichenmapping & botanische Analyse',
        textHtml:
          'Botanische Analysen folgen einer festen Reihenfolge: zuerst unabhängige Bildbeobachtung entlang aller morphologischen Merkmale, danach eigene botanische Kandidaten. Ein Abgleich mit der bekannten Petersen-Referenzliste erfolgt ausschließlich am Ende, zu Vergleichszwecken — niemals als Ausgangshypothese.',
      },
    ],
  },
  en: {
    title: 'Core assumptions of the decipherment system',
    description: 'The methodological guardrails underlying the entire decipherment system — from the core hypothesis to the botanical verification method.',
    cards: [
      {
        title: 'Underlying hypothesis',
        textHtml:
          'The starting point is a consonant alphabet with Niqqud-like vowel markings that encodes Mishnaic Hebrew with Aramaic loan particles. Every EVA transcription sign is assigned a Hebrew equivalent, determined by position.',
      },
      {
        title: 'Text genre',
        textHtml:
          'The dominant schema is that of a Hippocratic-medieval medical treatise: diagnosis → symptom description → therapy indication → prognosis — attested mainly in the botanical-pharmaceutical sections. Two areas follow their own pattern: the astronomical section (incl. folio f58r) reads as a register of pharmacopoeia and fixed-star catalogue, not a diagnostic schema. The opening folio f1r stands as a declarative, sui-generis-style text outside both patterns.',
      },
      {
        title: 'Method: backward test',
        textHtml:
          'Every mapping hypothesis is checked via a backward test: a known Hebrew or Aramaic word is transcribed into EVA per the proposed mapping and searched in the corpus. A hit counts as confirmed only with actual occurrence, a semantically plausible position, and matching neighbor words. A five-level confidence scale (1 = speculative to 5 = secure) rates the robustness of every lexicon entry.',
      },
      {
        title: 'Sign mapping & botanical analysis',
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

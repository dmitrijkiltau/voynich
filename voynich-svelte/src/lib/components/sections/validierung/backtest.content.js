/**
 * Bilingual chrome for the backtest section. Resolve via {@link backtestContent}.
 */
export const BACKTEST_CONTENT = {
  de: {
    title: 'Rückwärtstest-Statistik',
    tabs: {
      typeI: 'Typ I',
      typeII: 'Typ II',
    },
    introHtml: (/** @type {string} */ count) => `${count} hebräische/aramäische Wörter, per Mapping in EVA kodiert, wurden im Manuskript gesucht, nicht in Kontrolltexten. <strong>Typ I</strong>: eingefrorene Vorhersagen. <strong>Typ II</strong>: post hoc. Sinnfreie Markov-2-Wörter treffen das Lexikon fast so oft (<a href="/de/validierung?check=model-comparison">Modellvergleich</a>).`,
    typeI: {
      title: 'Typ I: Echte Vorhersagen',
      noteHtml: (/** @type {string} */ count) => `${count} Wörter, <em>vor</em> jeder Folioanalyse definiert (eingefroren v7.4: dam, or, daiin, sheol, shol, dal, sar, chaiin, kaiim, chalal), nicht erweiterbar. Ob ihre Funde mehr als Zufall sind, zeigen erst Kontrollen.`,
    },
    typeII: {
      title: 'Typ II: Interne Kohärenz',
      noteHtml: (/** @type {string} */ count) => `Diese ${count} Wörter wurden <em>während</em> der Folioanalyse erstmals identifiziert. Sie belegen interne Systemkonsistenz, aber keine externe Vorhersagekraft.`,
    },
    noFpSuffix: '· Nullrate siehe unten',
    nullRate: {
      title: 'Nullrate: Zufallsstrings gleicher Länge',
      introHtml: (/** @type {number} */ draws, /** @type {number} */ seed, /** @type {number} */ margin) => `Je Vorhersage ${draws} Zufallsstrings gleicher Glyphenlänge (Seed ${seed}): <strong>Unigramm</strong> und <strong>Markov-2</strong>. Die Vorhersagen zählen nur als Beleg, wenn ihr Anteil an Korpustypen beide Nullraten um mindestens ${margin} Prozentpunkte übertrifft.`,
      columns: { cls: 'Klasse', observed: 'Vorhersagen im Korpus', unigram: 'Nullrate Unigramm', markov: 'Nullrate Markov-2', verdict: 'Urteil' },
      classes: { typeI: 'Typ I (eingefroren)', typeII: 'Typ II (post hoc)', all: 'Alle' },
      verdicts: { evidence: 'trennt von den Kontrollen', descriptive: 'Beschreibung, kein Beleg' },
      perPrediction: 'Je Vorhersage (Glyphenlänge · Nullrate Unigramm / Markov-2)',
      verdictHtml: {
        descriptive: (/** @type {number} */ observed, /** @type {number} */ best) => `<strong>Beschreibung, kein Beleg:</strong> Die Typ-I-Vorhersagen kommen zu ${observed} % im Korpus vor, zufällige Strings gleicher Länge zu ${best} %. Die Trefferquote trennt nicht vom Zufall; sie beschreibt, dass das Mapping kurze, häufige Formen erzeugt.`,
        evidence: (/** @type {number} */ observed, /** @type {number} */ best) => `<strong>Trennt von den Kontrollen:</strong> Die Typ-I-Vorhersagen kommen zu ${observed} % im Korpus vor, zufällige Strings gleicher Länge zu höchstens ${best} %.`,
      },
    },
    grid: {
      title: 'Alle Vorhersagen auf einen Blick: ein Feld je Vorhersage, anklicken springt zur Tabellenzeile',
      legend: { pass: 'bestätigt', fail: 'nicht (vollständig) bestätigt', pending: 'Prüfung ausstehend' },
      summaryAuto: (/** @type {number} */ passed, /** @type {number} */ total) => `${passed} von ${total} Belegen bestätigt`,
      summarySnapshot: (/** @type {string} */ result) => `${result} · Snapshot v7.4`,
    },
    columns: { prediction: 'Vorhersage', heb: 'Hebräisch', result: 'Befund', context: 'Kontext' },
  },
  en: {
    title: 'Backwards-test statistics',
    tabs: {
      typeI: 'Type I',
      typeII: 'Type II',
    },
    introHtml: (/** @type {string} */ count) => `${count} Hebrew/Aramaic words, encoded in EVA by the mapping, were searched in the manuscript, not in control texts. <strong>Type I</strong>: frozen predictions. <strong>Type II</strong>: post hoc. Meaningless Markov-2 words match the lexicon almost as often (<a href="/validation?check=model-comparison">model comparison</a>).`,
    typeI: {
      title: 'Type I: genuine predictions',
      noteHtml: (/** @type {string} */ count) => `${count} words defined <em>before</em> any folio analysis (frozen in v7.4: dam, or, daiin, sheol, shol, dal, sar, chaiin, kaiim, chalal), not extendable. Only controls show whether finding them beats chance.`,
    },
    typeII: {
      title: 'Type II: internal coherence',
      noteHtml: (/** @type {string} */ count) => `These ${count} words were first identified <em>during</em> the folio analysis. They attest internal consistency of the system, not external predictive power.`,
    },
    noFpSuffix: '· null rate below',
    nullRate: {
      title: 'Null rate: random strings of equal length',
      introHtml: (/** @type {number} */ draws, /** @type {number} */ seed, /** @type {number} */ margin) => `${draws} random strings of equal glyph length per prediction (seed ${seed}): <strong>unigram</strong> and <strong>Markov-2</strong>. The predictions count as evidence only if their share of corpus types beats both null rates by at least ${margin} percentage points.`,
      columns: { cls: 'Class', observed: 'Predictions in corpus', unigram: 'Null rate unigram', markov: 'Null rate Markov-2', verdict: 'Verdict' },
      classes: { typeI: 'Type I (frozen)', typeII: 'Type II (post hoc)', all: 'All' },
      verdicts: { evidence: 'separates from the controls', descriptive: 'description, not evidence' },
      perPrediction: 'Per prediction (glyph length · null rate unigram / Markov-2)',
      verdictHtml: {
        descriptive: (/** @type {number} */ observed, /** @type {number} */ best) => `<strong>Description, not evidence:</strong> the Type I predictions occur in the corpus at ${observed} %, random strings of equal length at ${best} %. The hit rate does not separate from chance; it describes that the mapping produces short, frequent forms.`,
        evidence: (/** @type {number} */ observed, /** @type {number} */ best) => `<strong>Separates from the controls:</strong> the Type I predictions occur in the corpus at ${observed} %, random strings of equal length at most at ${best} %.`,
      },
    },
    grid: {
      title: 'All predictions at a glance: one cell per prediction, a click jumps to the table row',
      legend: { pass: 'confirmed', fail: 'not (fully) confirmed', pending: 'check pending' },
      summaryAuto: (/** @type {number} */ passed, /** @type {number} */ total) => `${passed} of ${total} attestations confirmed`,
      summarySnapshot: (/** @type {string} */ result) => `${result} · snapshot v7.4`,
    },
    columns: { prediction: 'Prediction', heb: 'Hebrew', result: 'Finding', context: 'Context' },
  },
};

/**
 * Resolve the backtest section chrome for the active locale.
 * @param {'en'|'de'} [locale]
 * @returns {typeof BACKTEST_CONTENT.en}
 */
export function backtestContent(locale = 'de') {
  return BACKTEST_CONTENT[locale] ?? BACKTEST_CONTENT.de;
}

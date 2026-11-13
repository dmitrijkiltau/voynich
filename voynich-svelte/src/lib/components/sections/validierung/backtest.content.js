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
    introHtml: (/** @type {string} */ count) => `${count} hebräische/aramäische Wörter wurden nach dem Mapping in EVA kodiert und im Korpus gesucht. <strong>Typ I</strong> sind echte Vorhersagen (vor jeder Folioanalyse eingefroren), <strong>Typ II</strong> post-hoc-Entdeckungen, die interne Konsistenz belegen. Gesucht wurde nur im Manuskript, nicht in Kontrolltexten: Ob die Treffer über dem Zufall liegen, ist offen. Im Methodentest trafen sinnfreie Markov-2-Wörter das Lexikon fast so oft wie die Wörter des Manuskripts (57,7 % gegen 59,0 %, siehe <a href="/de/validierung?check=model-comparison">Modellvergleich</a>).`,
    typeI: {
      title: 'Typ I: Echte Vorhersagen',
      noteHtml: (/** @type {string} */ count) => `Diese ${count} Wörter wurden als semantische Priors <em>vor</em> jeder Folioanalyse definiert (eingefroren v7.4: dam, or, daiin, sheol, shol, dal, sar, chaiin, kaiim, chalal). Sie können nicht rückwirkend erweitert werden. Ihre Bestätigung zeigt, dass das Mapping diese Formen im Korpus findet; ob das mehr als Zufall ist, kann erst derselbe Test auf Kontrolltexten zeigen.`,
    },
    typeII: {
      title: 'Typ II: Interne Kohärenz',
      noteHtml: (/** @type {string} */ count) => `Diese ${count} Wörter wurden <em>während</em> der Folioanalyse erstmals identifiziert. Sie belegen interne Systemkonsistenz, aber keine externe Vorhersagekraft.`,
    },
    noFpSuffix: '· Nullrate siehe unten',
    nullRate: {
      title: 'Nullrate: Zufallsstrings gleicher Länge',
      introHtml: (/** @type {number} */ draws, /** @type {number} */ seed, /** @type {number} */ margin) => `Für jede Vorhersage wurden ${draws} zufällige Strings gleicher Glyphenlänge erzeugt (Seed ${seed}) und im Korpus gesucht: <strong>Unigramm</strong>-Strings aus der Zeichenhäufigkeit des Korpus und <strong>Markov-2</strong>-Strings (Glyphenkette 2. Ordnung, dieselbe Kontrolle wie im CUT- und Gibberish-Test). Der Anteil, der als Korpustyp existiert, ist die Nullrate. Die Vorhersagen zählen als Beleg nur, wenn ihre Trefferquote (Existenz im Korpus) beide Nullraten um mindestens ${margin} Prozentpunkte übertrifft.`,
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
    introHtml: (/** @type {string} */ count) => `${count} Hebrew/Aramaic words were encoded in EVA according to the mapping and searched in the corpus. <strong>Type I</strong> are genuine predictions (frozen before any folio analysis), <strong>Type II</strong> post-hoc discoveries attesting internal consistency. The search covered only the manuscript, not control texts: whether the hits are above chance is open. In the method test, meaningless Markov-2 words matched the lexicon almost as often as the manuscript's words (57.7 % vs 59.0 %, see the <a href="/validation?check=model-comparison">model comparison</a>).`,
    typeI: {
      title: 'Type I: genuine predictions',
      noteHtml: (/** @type {string} */ count) => `These ${count} words were defined as semantic priors <em>before</em> any folio analysis (frozen in v7.4: dam, or, daiin, sheol, shol, dal, sar, chaiin, kaiim, chalal). They cannot be extended retroactively. Their confirmation shows that the mapping finds these forms in the corpus; whether that is more than chance only the same test on control texts can show.`,
    },
    typeII: {
      title: 'Type II: internal coherence',
      noteHtml: (/** @type {string} */ count) => `These ${count} words were first identified <em>during</em> the folio analysis. They attest internal consistency of the system, not external predictive power.`,
    },
    noFpSuffix: '· null rate below',
    nullRate: {
      title: 'Null rate: random strings of equal length',
      introHtml: (/** @type {number} */ draws, /** @type {number} */ seed, /** @type {number} */ margin) => `For every prediction, ${draws} random strings of the same glyph length were generated (seed ${seed}) and searched in the corpus: <strong>unigram</strong> strings from the corpus character frequencies and <strong>Markov-2</strong> strings (order-2 glyph chain, the same control as in the CUT and gibberish tests). The share that exists as a corpus type is the null rate. The predictions count as evidence only when their hit rate (existence in the corpus) exceeds both null rates by at least ${margin} percentage points.`,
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

export const BACKTEST_CONTENT = {
  title: 'Rückwärtstest-Statistik',
  tabs: {
    typeI: 'Typ I',
    typeII: 'Typ II',
  },
  introHtml: (/** @type {string} */ count) => `${count} hebräische/aramäische Wörter wurden nach dem Mapping in EVA kodiert und im Korpus gesucht. <strong>Typ I</strong> sind echte Vorhersagen (vor jeder Folioanalyse eingefroren), <strong>Typ II</strong> post-hoc-Entdeckungen, die interne Konsistenz belegen. Gesucht wurde nur im Manuskript, nicht in Kontrolltexten: Ob die Treffer über dem Zufall liegen, ist offen. Im Methodentest trafen sinnfreie Markov-2-Wörter das Lexikon fast so oft wie die Wörter des Manuskripts (57,7 % gegen 59,0 %, siehe <a href="/validierung?check=model-comparison">Modellvergleich</a>).`,
  typeI: {
    title: 'Typ I — Echte Vorhersagen',
    noteHtml: (/** @type {string} */ count) => `Diese ${count} Wörter wurden als semantische Priors <em>vor</em> jeder Folioanalyse definiert (eingefroren v7.4: dam, or, daiin, sheol, shol, dal, sar, chaiin, kaiim, chalal). Sie können nicht rückwirkend erweitert werden. Ihre Bestätigung zeigt, dass das Mapping diese Formen im Korpus findet; ob das mehr als Zufall ist, kann erst derselbe Test auf Kontrolltexten zeigen.`,
  },
  typeII: {
    title: 'Typ II — Interne Kohärenz',
    noteHtml: (/** @type {string} */ count) => `Diese ${count} Wörter wurden <em>während</em> der Folioanalyse erstmals identifiziert. Sie belegen interne Systemkonsistenz, aber keine externe Vorhersagekraft.`,
  },
  noFpSuffix: '· 0 Falsch-Positive',
  grid: {
    title: 'Alle Vorhersagen auf einen Blick — ein Feld je Vorhersage, anklicken springt zur Tabellenzeile',
    legend: { pass: 'bestätigt', fail: 'nicht (vollständig) bestätigt', pending: 'Prüfung ausstehend' },
    summaryAuto: (/** @type {number} */ passed, /** @type {number} */ total) => `${passed} von ${total} Belegen bestätigt`,
    summarySnapshot: (/** @type {string} */ result) => `${result} · Snapshot v7.4`,
  },
  columns: { prediction: 'Vorhersage', heb: 'Hebräisch', result: 'Befund', context: 'Kontext' },
};

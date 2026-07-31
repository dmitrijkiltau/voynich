export const STATS_BAR_CONTENT = {
  title: 'Das Entzifferungssystem in Zahlen',
  kpis: [
    {
      href: '/lexikon',
      value: (/** @type {{ lexicon: number }} */ s) => String(s.lexicon),
      label: 'Bestätigte Lexeme',
      meta: '★★★ oder höher · Multi-Folio-attestiert',
    },
    {
      href: '/grammatik',
      value: (/** @type {{ validatedRules: number }} */ s) => String(s.validatedRules),
      label: 'Grammatikregeln',
      meta: (/** @type {{ validatedRules: number, rules: number }} */ s) =>
        `${s.validatedRules} validiert · + ${s.rules - s.validatedRules} Kandidaten mit Bestätigungsfrist`,
    },
    {
      href: '/validierung#backwards-test',
      value: (/** @type {{ backtest: string }} */ s) => s.backtest,
      label: 'Rückwärtstest Typ I',
      meta: '10 / 10 · Genuine Prä-Analyse-Vorhersagen',
    },
    {
      href: '/validierung#backwards-test',
      value: '0',
      label: 'Falsch-Positive',
      meta: (/** @type {{ backtestTotal: string }} */ s) => `${s.backtestTotal} kontrollierte Rückwärtstests`,
      metaTitle: (/** @type {{ gibberishRate: string }} */ s) =>
        `Wert aus dem Rückwärtstest-Protokoll (Typ I + II), nicht aus dem GibberishTest — dieser ist eine separate Metrik mit eigenem Testwert (${s.gibberishRate}).`,
    },
  ],
};

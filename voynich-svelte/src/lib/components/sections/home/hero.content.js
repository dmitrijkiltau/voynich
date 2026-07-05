export const HERO_CONTENT = {
  title: 'Ein formales Framework zur Analyse des Voynich-Manuskripts',
  introHtml: 'Das Voynich-Manuskript ist bis heute nicht entziffert. Dieses Projekt prüft eine konkrete Lesehypothese: Mischna-Hebräisch mit jüdisch-aramäischen Lehnpartikeln, geschrieben in einem konsonantischen Alphabet mit Niqqud-Vokalmarkierungen — strukturiert als medizinischer Traktat im hippokratischen Schema Diagnose → Symptom → Therapie → Prognose.',
  frameworkHtml: () =>
    'Keine Entzifferungs-Behauptung, sondern ein überprüfbares Regelwerk: Jede Lesart muss dieselben Grammatikregeln bestehen. Jede Vorhersage ist dokumentiert und jeder offene Widerspruch einsehbar.',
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
  ctas: [
    { href: '/validierung', label: '→ Validierung ansehen', primary: true },
    { href: '/lexikon', label: '→ Lexikon durchsuchen', primary: false },
  ],
};

export const HERO_CONTENT = {
  title: 'Ein formales Framework zur Analyse des Voynich-Manuskripts',
  introHtml: 'Das Voynich-Manuskript ist bis heute nicht entziffert. Dieses Projekt entwickelt eine <strong>falsifizierbare Lesehypothese</strong> auf Basis von Mischna-Hebräisch und jüdisch-aramäischen Lehnpartikeln. Kodiert in einem konsonantischen Alphabet mit Niqqud-Vokalmarkierungen, strukturiert als mittelalterlicher Medizintraktat im hippokratischen Schema: Diagnose → Symptom → Therapie → Prognose.',
  frameworkHtml: (/** @type {{ rules: number, lexicon: number }} */ s) =>
    `Das ist keine Entzifferungs-Behauptung. Es ist ein regelbasiertes, statistisch gehärtetes Framework mit ${s.rules} formalen Grammatikregeln, ${s.lexicon} bestätigten Lexemen und einem laufenden Falsifikationsprotokoll, welches alle offenen Widersprüche transparent dokumentiert.`,
  kpis: [
    {
      href: '/lexikon',
      value: (/** @type {{ lexicon: number }} */ s) => String(s.lexicon),
      label: 'Bestätigte Lexeme',
      meta: '★★★ oder höher · Multi-Folio-attestiert',
    },
    {
      href: '/methodik',
      value: (/** @type {{ validatedRules: number }} */ s) => String(s.validatedRules),
      label: 'Grammatikregeln',
      meta: (/** @type {{ validatedRules: number, rules: number }} */ s) =>
        `${s.validatedRules} validiert · + ${s.rules - s.validatedRules} Kandidaten mit Bestätigungsfrist`,
    },
    {
      href: '/methodik#backwards-test',
      value: (/** @type {{ backtest: string }} */ s) => s.backtest,
      label: 'Rückwärtstest Typ I',
      meta: '10 / 10 · Genuine Prä-Analyse-Vorhersagen',
    },
    {
      href: '/methodik#backwards-test',
      value: '0',
      label: 'Falsch-Positive',
      meta: (/** @type {{ backtestTotal: string }} */ s) => `${s.backtestTotal} kontrollierte Rückwärtstests`,
      metaTitle: (/** @type {{ gibberishRate: string }} */ s) =>
        `Wert aus dem Rückwärtstest-Protokoll (Typ I + II), nicht aus dem GibberishTest — dieser ist eine separate Metrik mit eigenem Testwert (${s.gibberishRate}).`,
    },
  ],
  ctas: [
    { href: '/methodik', label: '→ Methodik & Validierung ansehen', primary: true },
    { href: '/lexikon', label: '→ Lexikon durchsuchen', primary: false },
  ],
};

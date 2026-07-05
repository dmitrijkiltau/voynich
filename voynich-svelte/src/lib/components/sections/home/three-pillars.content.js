export const THREE_PILLARS_CONTENT = {
  title: 'Was dieses Framework methodisch unterscheidet',
  pillars: [
    {
      title: 'Regelbasiert & eingefroren',
      strongHtml: (/** @type {{ rules: number, validatedRules: number }} */ s) =>
        `${s.rules} Grammatikregeln mit Statusverfolgung`,
      descHtml: (/** @type {{ validatedRules: number, rules: number }} */ s) =>
        `Jede Übersetzungshypothese muss das gesamte Regelwerk bestehen. ${s.validatedRules} Regeln sind durch mindestens zwei unabhängige Folio-Belege validiert; ${s.rules - s.validatedRules} sind als Kandidaten markiert und unterliegen einer Bestätigungsfrist (Regel R43). Neue Funde können bestehende Regeln nicht nachträglich ausweiten. Das Grundgerüst ist eingefroren.`,
      link: '/grammatik',
      linkLabel: 'Regeln & Validierung prüfen →',
    },
    {
      title: 'Statistisch kontrolliert',
      strongHtml: 'GibberishTest: aktiver Schutz gegen Overfitting',
      descHtml: (/** @type {{ gibberishRate: string }} */ s) =>
        `Ein stochastischer Generator produziert Pseudowörter mit echter Voynich-Bigramm-Statistik und testet, ob das Framework sie fälschlich als hebräisch-aramäisch wertet. Aktueller Testwert: <strong>${s.gibberishRate}</strong> (Ziel: ≤ 10 %). Die Entropie-Abweichung auf Graphem-Ebene (OP3 H1) wird durch das Slot-System (R41) erklärt (ΔH_Grammatik = −0,007 bit). Die Konditionalentropie (H2) bleibt jedoch unter dem hebräischen Referenzwert — OP3 ist teilweise offen (v9.5.6).`,
      link: '/validierung',
      linkLabel: 'Validierung & Backtests ansehen →',
    },
    {
      title: 'Text-Bild-Konvergenz',
      strongHtml: 'Die Illustrationen sind Teil des medizinischen Befunds',
      descHtml: '21 von 21 analysierten Folios zeigen systematische Pflanzenteil-Annotation: Rote, flächig ausgefüllte Wurzelbereiche sind ausnahmslos textfrei. Blattbereiche (FOLIUM) sind in 25 von 25 Folios ohne Text und kein einziger Gegenbeleg. Das Bild kodiert pharmakologische Information, es ist kein Ornament.',
      link: '/folios',
      linkLabel: 'Alle Folios durchsuchen →',
    },
  ],
};

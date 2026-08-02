export const CUT_CONTENT = {
  title: 'CUT-Test — Exklusivitätsmessung',
  intro: 'Candidate Uniqueness Test: Misst, ob das Regelwerk pro EVA-Token eine dominante Lesart erzwingt oder mehrere gleichwertige zulässt. <strong>Phase 1</strong> bewertet Kandidaten gegen das Lexikon (großer TopGap = eindeutig), <strong>Phase 2</strong> erzeugt Lesarten generativ aus den formalisierten Regeln.',
  phaseNoteHtml: (/** @type {string} */ coverage) => `<strong>Phase 2 — Regelabdeckung:</strong> Generative Lesarten nutzen ausschließlich die formalisierten Regeln R1 (qo- = Vav-Verbundpräfix; nur Lesart-Komponente, Sprachverteilung nicht erzwungen), R2 (o-Position), R3/R4 (Imperfekt-Präfixe y-/t-), R40 (Kurzwurzel-Deckel), R41 (Präfix-Hierarchie), R45 (d-Relativpräfix nur vor Konsonant), R65 (Glyphen-Positionsklassen q/e) und D1/D2 (phonotaktische Warnflags, ohne Konfidenzeffekt) — ${coverage} der Grammatikregeln. Die Ergebnisse schließen OP5 daher noch nicht ab — dafür ist vollständige Regelabdeckung nötig.`,
  thresholds: {
    fail:   'Kritisch ≤ 15',
    warn:   'Warnzone 15–20',
    target: 'Zielkorridor > 20 (N ≥ 300)',
  },
  controls: {
    sampleLabel:   'Stichprobengröße',
    seedLabel:     'Seed',
    seedAuto:      '🔮 Zufall',
    seedLock:      '🔒 Fix',
    protocol:      'CUT-Protokoll',
    protocolRepeat: 'CUT-Protokoll ↺',
  },
  protocol: {
    title: (/** @type {number} */ n, /** @type {string} */ date) => `Phase 1 — Lexikon-CUT · ${n} Tokens · ${date}`,
    titlePrint: (/** @type {string} */ version, /** @type {number} */ n, /** @type {string} */ date) => `CUT-Test · v${version} · Phase 1 — Lexikon-CUT · ${n} Tokens · ${date}`,
    statLabels: {
      topGapMedian:  'TopGap-Median',
      top1Quote:     'Top-1-Quote (TopGap > 20)',
      ambiguityIndex:'Ambiguitätsindex (∅ Kandidaten)',
      sampleSize:    'N analysiert',
      distinctTypes: 'davon distinkte Typen',
    },
    hotspotLabel: 'Hotspot-Regeln (gewinnende Kandidaten, ohne Auto-Regeln)',
    verdicts: {
      fail: (/** @type {number} */ m) => `⚠ TopGap-Median ${m} — kritisch (≤ 15): Das Regelwerk erzwingt für die Stichprobe überwiegend keine eindeutige Lesart.`,
      warn: (/** @type {number} */ m) => `⚠ TopGap-Median ${m} — Warnzone (15–20): Tendenz zur Eindeutigkeit, aber noch kein klarer Zielkorridor.`,
      ok:   (/** @type {number} */ m, /** @type {number} */ n) => `✓ Phase-1-Zielkorridor erreicht (TopGap-Median ${m} > 20, N=${n} ≥ 300) — erfüllt das Phase-1-Kriterium. OP5 gilt erst mit Phase-2-Ergebnissen (generativer CUT) als geschlossen.`,
    },
  },
  baseline: {
    label:   'Vergleich',
    prevRun: 'Vorheriger Lauf',
  },
  resultsColumns: {
    num:       '#',
    token:     'Token',
    candidates:'Kandidaten',
    topGap:    'TopGap',
    best:      'Bester Kandidat',
    score:     'Score',
    stars:     'Lex★',
    topRule:   'Top-Regel',
  },
  detail: {
    heading: 'Rangliste der Kandidaten',
    noLexicon: '— (kein Lexikoneintrag)',
  },
  tableHint: 'Zeile mit Enter oder Leertaste aufklappen.',
  phase2: {
    title: 'Phase 2 — Generativer CUT',
    coverageLabel: (/** @type {string[]} */ formalized, /** @type {number} */ total) =>
      `Regelabdeckung: ${formalized.join(', ')} (${formalized.length}/${total})`,
    statLabels: {
      rejectRate: 'Ablehnungsquote (R41/R65)',
      meanBranchCount: '∅ Branch-Count',
      tokensWithBranching: 'Tokens mit Verzweigung',
      truncatedCount: 'Gekappt (Suchraum > Limit)',
    },
    rejectBreakdownLabel: 'Ablehnungsgründe',
    resultsColumns: {
      num:        '#',
      token:      'Token',
      prefixes:   'Präfixe',
      root:       'Wurzel',
      r40:        'R40',
      d1d2:       'D1/D2',
      readings:   'Lesarten',
      branchCount:'Branch-Count',
    },
    rejectedLabel: (/** @type {{rule: string, detail?: string}} */ reject) =>
      reject.rule === 'R65' ? `✗ R65 abgelehnt (${reject.detail})` : '✗ R41 abgelehnt',
    detailHeading: 'Alle generierten Lesarten',
  },
  phase2b: {
    title: 'Phase 2b — Sequenzbasierter CUT (R19)',
    coverageLabel: (/** @type {string[]} */ formalized, /** @type {number} */ total) =>
      `Sequenzregeln: ${formalized.join(', ')} (${formalized.length}/${total})`,
    noteHtml: '<strong>Phase 2b — Regelabdeckung:</strong> Anders als Phase 2 arbeitet dieser Test auf echten, geordneten Absatzsequenzen aus dem Korpus (nicht auf isolierten Tokens), da R19 (Intensivierungsrhetorik) inhärent von der Nachbarschaft zweier Tokens abhängt. R19 ist vollständig formalisiert — derselbe korpusvalidierte Detektor wie bei den Auto-Regelnachweisen. <em>R44 (Kurzwurzel-Sequenzsperre) wurde geprüft, aber bewusst nicht aufgenommen: R40s Kurzwurzel-Deckel allein trifft bereits auf 76 % aller distinkten Korpuswörter zu, d. h. „zwei kurze Wurzeln hintereinander“ ist der Regelfall, nicht die Ausnahme — ohne die R42-Kongruenz- und Funktionswort-Ausnahmen (beide nicht maschinenlesbar codiert) wäre ein Flag kein Befund, sondern nur eine Umformulierung von „Voynich-Wörter sind kurz".</em>',
    statLabels: {
      paragraphCount: 'Absätze analysiert',
      tokenCount: 'Tokens analysiert',
      intensificationCount: 'R19-Treffer',
    },
    resultsColumns: {
      num:   '#',
      folio: 'Folio',
      para:  'Absatz',
      words: 'Tokens',
      r19:   'R19',
    },
    detail: {
      r19Heading: 'R19-Treffer (Intensivierung)',
    },
  },
};

export const CUT_CONTENT = {
  title: (/** @type {string} */ version) => `CUT-Test — Exklusivitätsmessung (v${version})`,
  intro: 'Candidate Uniqueness Test (CUT), Phase 1 (Lexikon-CUT): Für ein EVA-Token werden alle plausiblen Lesarten durch Präfix-/Suffix-Stripping gegen das Lexikon erzeugt und bewertet. Misst, ob das Regelwerk pro Token eine dominante Lesart erzwingt (großer <strong>TopGap</strong>) oder mehrere gleichwertige Ableitungen zulässt (kleiner TopGap, hohe Kandidatenzahl).',
  phaseNoteHtml: '<strong>Phase 1 von 2 (OP5):</strong> Diese Messung deckt nur lexikonbasierte Kandidaten ab. Phase 2 (generativer CUT für beliebige, nicht lexikalisierte Tokens) benötigt eine maschinenlesbare EVA→Hebräisch-Graphemtabelle aus R1–R30, die noch nicht existiert — OP5 bleibt bis dahin offen, auch wenn Phase 1 den Zielkorridor erreicht.',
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
    title: (/** @type {number} */ n, /** @type {string} */ date) => `CUT-Protokoll · ${n} Tokens · ${date}`,
    titlePrint: (/** @type {string} */ version, /** @type {number} */ n, /** @type {string} */ date) => `CUT-Test · v${version} · ${n} Tokens · ${date}`,
    statLabels: {
      topGapMedian:  'TopGap-Median',
      top1Quote:     'Top-1-Quote (TopGap > 20)',
      ambiguityIndex:'Ambiguitätsindex (∅ Kandidaten)',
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
};

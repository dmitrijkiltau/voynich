export const CUT_CONTENT = {
  title: 'CUT-Test — Exklusivitätsmessung',
  tabs: {
    phase1: 'Phase 1',
    phase2: 'Phase 2',
    phase2b: 'Phase 2b',
  },
  controlCoverage: {
    heading: 'Kontroll-Abdeckung',
    intro:   'Dieselben Kennzahlen auf Voynich-ähnlichen Texten ohne Botschaft, gleich große Stichprobe: sinnfreier Markov-Text 2. Ordnung, auf alle Korpus-Tokens trainiert, und Naibbe-Chiffretext eines lateinischen Plinius-Textes. Eine Kennzahl zählt erst als Beleg für das Lesemodell, wenn das Manuskript beide Kontrollen klar übertrifft.',
    columns: ['Kennzahl', 'Voynich', 'Markov-2', 'Naibbe (Latein)'],
    note:    'Eigener Zufallsstrom aus demselben Seed; die Voynich-Stichprobe bleibt unverändert. Im Methodentest vom 28.10.2026 (2.000 Tokens je Text) lagen sichere Lesungen bei 45,2 % (Voynich), 43,6 % (Markov-2) und 43,3 % (Naibbe), siehe Modellvergleich.',
  },
  intro: 'Candidate Uniqueness Test: Misst, ob das Regelwerk pro EVA-Token eine dominante Lesart erzwingt oder mehrere gleichwertige zulässt. <strong>Phase 1</strong> bewertet Kandidaten gegen das Lexikon (großer TopGap = eindeutig), <strong>Phase 2</strong> erzeugt Lesarten generativ aus den formalisierten Regeln. Die Kennzahlen messen die innere Eindeutigkeit des Regelwerks, nicht ob der Text Hebräisch ist: Sinnfreie Kontrolltexte erreichen bisher dieselben Werte wie das Manuskript (siehe Kontroll-Abdeckung).',
  phaseNoteHtml: (/** @type {string} */ coverage) => `<strong>Phase 2 — Regelabdeckung:</strong> Generative Lesarten nutzen ausschließlich die formalisierten Regeln R1 (qo- = Vav-Verbundpräfix; nur Lesart-Komponente, Sprachverteilung nicht erzwungen), R2 (o-Position), R3/R4 (Imperfekt-Präfixe y-/t-), R8 (-aiin-Suffix diagnostisch für עַיִן, außer daiin/chaiin), R28 (y+t kombiniertes Imperfekt), R40 (Kurzwurzel-Deckel), R41 (Präfix-Hierarchie), R45 (d-Relativpräfix nur vor Konsonant), R50 (ee/oo-Vokalklärung), R59 (bare qo = Konnektiv-Partikel), R61 (ol-Präfix „über/auf“), R65 (Glyphen-Positionsklassen q/e), R66 (c-Bank-Ligatur cth/ckh/cph/cfh) und D1/D2 (phonotaktische Warnflags, ohne Konfidenzeffekt) — ${coverage} der Grammatikregeln. R17 und R30 wurden geprüft, aber bewusst nicht aufgenommen — beide brauchen Kontext (Zeilenposition/Sprachregister bzw. Kompositum-Segmentierung), den der per-Token-Generator nicht hat. Die Ergebnisse schließen OP5 daher noch nicht ab — dafür ist vollständige Regelabdeckung der als per-Token-tauglich klassifizierten Regeln nötig.`,
  // Zone names only — the ranges come from THRESHOLDS (validation.data.js zoneLabels).
  thresholds: {
    fail: 'Kritisch',
    warn: 'Warnzone',
    pass: 'Zielkorridor',
    passNote: (/** @type {number} */ n) => `(N ≥ ${n})`,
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
      ok:   (/** @type {number} */ m, /** @type {number} */ n) => `TopGap-Median ${m} > 20 (N=${n} ≥ 300) — internes Phase-1-Kriterium erfüllt. Belastbar erst, wenn das Manuskript die Kontrolltexte klar übertrifft; OP5 gilt zudem erst mit Phase-2-Ergebnissen (generativer CUT) als geschlossen.`,
    },
    // Diese Rohmetrik vermischt Abdeckung (Tokens ohne Lesart) und Buchungsredundanz
    // (mehrfache Ableitungen derselben Morphemkette) mit echter Mehrdeutigkeit —
    // siehe OP5-Audit 2026-08-01. Referenzkennzahl für OP5 ist die kollabierte
    // Exklusivitätsquote unten, nicht dieser TopGap-Median.
    rawCaveat: '↓ Diese Rohmetrik vermischt Abdeckung und Buchungsredundanz mit echter Mehrdeutigkeit — die maßgebliche OP5-Kennzahl ist die Exklusivitätsquote nach Lesarten-Kollaps unten.',
  },
  // Lesarten-Kollaps (OP5-Audit 2026-08-01): Mehrfache Ableitungen derselben
  // Morphemkette fassen sich zu einer Lesart zusammen, bevor TopGap/Exklusivität
  // gemessen werden — Kandidaten ohne jede Lesart zählen als Abdeckungslücke,
  // nicht als Mehrdeutigkeit. Siehe cut.utils.js collapseReadings/classifyReading.
  collapsed: {
    heading: 'Lesarten-Kollaps (nach Morphemketten-Identität) — OP5-Referenzkennzahl',
    thresholds: {
      fail: 'Kritisch',
      warn: 'Warnzone',
      pass: 'Zielkorridor',
      passNote: (/** @type {number} */ topGap, /** @type {number} */ n) => `bei TopGap > ${topGap} (N ≥ ${n})`,
    },
    statLabels: {
      coverage:         'Abdeckung (≥ 1 Lesart)',
      exclusivityRate:  'Exklusivitätsquote',
      topGapMedian:     'TopGap-Median (kollabiert)',
      top1Quote:        'Top-1-Quote (kollabiert)',
      ambiguityIndex:   'Ambiguitätsindex (kollabiert)',
    },
    classLabels: {
      EINDEUTIG:          'eindeutig',
      GLOSSENGLEICH:      'glossengleich',
      KONNEKTIV_FALLBACK: 'konnektiv-fallback',
      ECHT:               'echt konkurrierend',
    },
    verdicts: {
      fail: (/** @type {number} */ r) => `⚠ Exklusivitätsquote ${r} % — kritisch (< 60 %): auch nach Kollaps konkurrieren zu viele Lesarten.`,
      warn: (/** @type {number} */ r, /** @type {number} */ m) => `⚠ Exklusivitätsquote ${r} % / TopGap-Median ${m} — noch unter dem OP5-Zielkorridor (≥ 80 % bei > 20).`,
      ok:   (/** @type {number} */ r, /** @type {number} */ m) => `Exklusivitätsquote ${r} % ≥ 80 bei TopGap-Median ${m} > 20 — internes OP5-Kriterium erfüllt. Als Beleg für das Lesemodell zählt der Wert erst, wenn das Manuskript die Kontrolltexte unten klar übertrifft.`,
    },
    // Separat von fail/warn/ok oben: die Rate kann den Zielkorridor treffen, auch
    // wenn N (noch) unter der OP5-Mindestgröße liegt — dann ist die Zahl gut, aber
    // noch nicht zitierfähig. Beide Aussagen dürfen nicht in einem Verdict vermischt
    // werden (siehe OP5-Audit 2026-08-01, Reproduzierbarkeits-Korrektur). Als
    // {prefix, mid, suffix}-Teile statt fertigem String, damit die Zahlen im
    // Template als eigene Mono-Spans gerendert werden können.
    notCitable: {
      prefix: 'Noch nicht zitierfähig: N=',
      mid: ' analysierbar liegt unter der OP5-Mindestgröße von ',
      suffix: '.',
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

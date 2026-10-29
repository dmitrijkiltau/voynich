/**
 * Bilingual CUT-test chrome used by CutSection. Resolve via {@link cutContent}.
 */
export const CUT_CONTENT = {
  de: {

    title: 'CUT-Test — Exklusivitätsmessung',
    tabs: {
      phase1: 'Phase 1',
      phase2: 'Phase 2',
      phase2b: 'Phase 2b',
    },
    // Only the CUT's own figure; confident readings and lexicon hits against all
    // controls live in the model comparison (single source, model-comparison.data.js).
    controlCoverage: {
      lineHtml: (/** @type {number} */ v, /** @type {number} */ m, /** @type {number} */ n) => `<strong>Kontrollen im selben Lauf:</strong> Exklusivitätsquote Voynich ${v} %, sinnfreier Markov-2-Text ${m} %, Naibbe-Chiffretext (Latein) ${n} % — gleich große Stichproben, eigener Zufallsstrom aus demselben Seed. Sichere Lesungen und Lexikontreffer gegen alle Kontrolltexte: siehe <a href="/validierung?check=model-comparison">Modellvergleich</a>.`,
    },
    intro: 'Candidate Uniqueness Test: Misst, ob das Regelwerk pro EVA-Token eine dominante Lesart erzwingt oder mehrere gleichwertige zulässt. <strong>Phase 1</strong> bewertet Kandidaten gegen das Lexikon (großer TopGap = eindeutig), <strong>Phase 2</strong> erzeugt Lesarten generativ aus den formalisierten Regeln. Die Kennzahlen messen die innere Eindeutigkeit des Regelwerks, nicht ob der Text Hebräisch ist: Sinnfreie Kontrolltexte erreichen bisher dieselben Werte wie das Manuskript (siehe <a href="/validierung?check=model-comparison">Modellvergleich</a>).',
    phaseNoteHtml: (/** @type {string} */ coverage) => `<strong>Phase 2 — Regelabdeckung:</strong> Generative Lesarten nutzen ausschließlich die formalisierten Regeln R1 (qo- = Vav-Verbundpräfix; nur Lesart-Komponente, Sprachverteilung nicht erzwungen), R2 (o-Position), R3/R4 (Imperfekt-Präfixe y-/t-), R8 (-aiin-Suffix diagnostisch für עַיִן, außer daiin/chaiin), R28 (y+t kombiniertes Imperfekt), R40 (Kurzwurzel-Deckel), R41 (Präfix-Hierarchie), R45 (d-Relativpräfix nur vor Konsonant), R50 (ee/oo-Vokalklärung), R59 (bare qo = Konnektiv-Partikel), R61 (ol-Präfix „über/auf“), R65 (Glyphen-Positionsklassen q/e), R66 (c-Bank-Ligatur cth/ckh/cph/cfh) und D1/D2 (phonotaktische Warnflags, ohne Konfidenzeffekt) — ${coverage} der Grammatikregeln. R17 und R30 wurden geprüft, aber bewusst nicht aufgenommen — beide brauchen Kontext (Zeilenposition/Sprachregister bzw. Kompositum-Segmentierung), den der per-Token-Generator nicht hat. Die Ergebnisse schließen OP5 daher noch nicht ab — dafür ist vollständige Regelabdeckung der als per-Token-tauglich klassifizierten Regeln nötig.`,
    // Zone names only — the ranges come from THRESHOLDS (validation.data.js zoneLabels).
    thresholds: {
      fail: 'Kritisch',
      warn: 'Warnzone',
      pass: 'Ziel',
      passNote: (/** @type {number} */ n) => `(N ≥ ${n})`,
    },
    controls: {
      sampleLabel:   'Stichprobengröße',
      seedLabel:     'Seed',
      seedToggle:    'Seed fixieren',
      seedAuto:      'Neuer Seed bei jedem Lauf',
      seedLock:      'Fester Seed: Läufe reproduzierbar',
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
        pass: 'Ziel',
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
        warn: (/** @type {number} */ r, /** @type {number} */ m) => `⚠ Exklusivitätsquote ${r} % / TopGap-Median ${m} — Warnzone (Ziel: ≥ 80 % bei TopGap-Median > 20).`,
        ok:   (/** @type {number} */ r, /** @type {number} */ m) => `Exklusivitätsquote ${r} % ≥ 80 bei TopGap-Median ${m} > 20 — internes OP5-Kriterium erfüllt. Als Beleg für das Lesemodell zählt der Wert erst, wenn das Manuskript die Kontrolltexte klar übertrifft (Zeile unten).`,
      },
      // Separat von fail/warn/ok oben: die Rate kann das Ziel treffen, auch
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
      tokenTable: (/** @type {number} */ n) => `Token-Tabelle (${n} Tokens)`,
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
  },
  en: {
    title: 'CUT test — exclusivity measurement',
    tabs: {
      phase1: 'Phase 1',
      phase2: 'Phase 2',
      phase2b: 'Phase 2b',
    },
    controlCoverage: {
      lineHtml: (/** @type {number} */ v, /** @type {number} */ m, /** @type {number} */ n) => `<strong>Controls in the same run:</strong> exclusivity rate Voynich ${v} %, meaningless Markov-2 text ${m} %, Naibbe ciphertext (Latin) ${n} % — equal sample sizes, separate random stream from the same seed. Confident readings and lexicon hits against all control texts: see <a href="/validation?check=model-comparison">model comparison</a>.`,
    },
    intro: 'Candidate Uniqueness Test: measures whether the rule set forces one dominant reading per EVA token or admits several equally good ones. <strong>Phase 1</strong> scores candidates against the lexicon (large TopGap = unambiguous), <strong>Phase 2</strong> generates readings from the formalized rules. The figures measure the internal unambiguity of the rule set, not whether the text is Hebrew: meaningless control texts so far reach the same values as the manuscript (see <a href="/validation?check=model-comparison">model comparison</a>).',
    phaseNoteHtml: (/** @type {string} */ coverage) => `<strong>Phase 2 — rule coverage:</strong> Generative readings use only the formalized rules R1 (qo- = vav compound prefix; reading component only, language distribution not enforced), R2 (o position), R3/R4 (imperfect prefixes y-/t-), R8 (-aiin suffix diagnostic for עַיִן, except daiin/chaiin), R28 (y+t combined imperfect), R40 (short-root cap), R41 (prefix hierarchy), R45 (d relative prefix only before a consonant), R50 (ee/oo vowel resolution), R59 (bare qo = connective particle), R61 (ol prefix “over/on”), R65 (glyph position classes q/e), R66 (c-bench ligature cth/ckh/cph/cfh) and D1/D2 (phonotactic warning flags, no confidence effect) — ${coverage} of the grammar rules. R17 and R30 were examined but deliberately left out — both need context (line position/language register and compound segmentation, respectively) that the per-token generator does not have. The results therefore do not yet close OP5 — that requires full coverage of the rules classified as per-token capable.`,
    thresholds: {
      fail: 'Critical',
      warn: 'Warning zone',
      pass: 'Target',
      passNote: (/** @type {number} */ n) => `(N ≥ ${n})`,
    },
    controls: {
      sampleLabel:   'Sample size',
      seedLabel:     'Seed',
      seedToggle:    'Lock seed',
      seedAuto:      'New seed on every run',
      seedLock:      'Fixed seed: runs reproducible',
      protocol:      'CUT protocol',
      protocolRepeat: 'CUT protocol ↺',
    },
    protocol: {
      title: (/** @type {number} */ n, /** @type {string} */ date) => `Phase 1 — lexicon CUT · ${n} tokens · ${date}`,
      titlePrint: (/** @type {string} */ version, /** @type {number} */ n, /** @type {string} */ date) => `CUT test · v${version} · Phase 1 — lexicon CUT · ${n} tokens · ${date}`,
      statLabels: {
        topGapMedian:  'TopGap median',
        top1Quote:     'Top-1 rate (TopGap > 20)',
        ambiguityIndex:'Ambiguity index (∅ candidates)',
        sampleSize:    'N analyzed',
        distinctTypes: 'of which distinct types',
      },
      hotspotLabel: 'Hotspot rules (winning candidates, excluding auto rules)',
      rawCaveat: '↓ This raw metric mixes coverage and booking redundancy with genuine ambiguity — the authoritative OP5 figure is the exclusivity rate after reading collapse below.',
    },
    collapsed: {
      heading: 'Reading collapse (by morpheme-chain identity) — OP5 reference figure',
      thresholds: {
        fail: 'Critical',
        warn: 'Warning zone',
        pass: 'Target',
        passNote: (/** @type {number} */ topGap, /** @type {number} */ n) => `at TopGap > ${topGap} (N ≥ ${n})`,
      },
      statLabels: {
        coverage:         'Coverage (≥ 1 reading)',
        exclusivityRate:  'Exclusivity rate',
        topGapMedian:     'TopGap median (collapsed)',
        top1Quote:        'Top-1 rate (collapsed)',
        ambiguityIndex:   'Ambiguity index (collapsed)',
      },
      classLabels: {
        EINDEUTIG:          'unambiguous',
        GLOSSENGLEICH:      'same gloss',
        KONNEKTIV_FALLBACK: 'connective fallback',
        ECHT:               'genuinely competing',
      },
      verdicts: {
        fail: (/** @type {number} */ r) => `⚠ Exclusivity rate ${r} % — critical (< 60 %): even after collapse too many readings compete.`,
        warn: (/** @type {number} */ r, /** @type {number} */ m) => `⚠ Exclusivity rate ${r} % / TopGap median ${m} — warning zone (target: ≥ 80 % at TopGap median > 20).`,
        ok:   (/** @type {number} */ r, /** @type {number} */ m) => `Exclusivity rate ${r} % ≥ 80 at TopGap median ${m} > 20 — internal OP5 criterion met. The value only counts as evidence for the reading model once the manuscript clearly beats the control texts (line below).`,
      },
      notCitable: {
        prefix: 'Not yet citable: N=',
        mid: ' analyzable is below the OP5 minimum size of ',
        suffix: '.',
      },
    },
    resultsColumns: {
      num:       '#',
      token:     'Token',
      candidates:'Candidates',
      topGap:    'TopGap',
      best:      'Best candidate',
      score:     'Score',
      stars:     'Lex★',
      topRule:   'Top rule',
    },
    detail: {
      heading: 'Candidate ranking',
      noLexicon: '— (no lexicon entry)',
      tokenTable: (/** @type {number} */ n) => `Token table (${n} tokens)`,
    },
    tableHint: 'Expand a row with Enter or Space.',
    phase2: {
      title: 'Phase 2 — generative CUT',
      coverageLabel: (/** @type {string[]} */ formalized, /** @type {number} */ total) =>
        `Rule coverage: ${formalized.join(', ')} (${formalized.length}/${total})`,
      statLabels: {
        rejectRate: 'Rejection rate (R41/R65)',
        meanBranchCount: '∅ branch count',
        tokensWithBranching: 'Tokens with branching',
        truncatedCount: 'Truncated (search space > limit)',
      },
      rejectBreakdownLabel: 'Rejection reasons',
      resultsColumns: {
        num:        '#',
        token:      'Token',
        prefixes:   'Prefixes',
        root:       'Root',
        r40:        'R40',
        d1d2:       'D1/D2',
        readings:   'Readings',
        branchCount:'Branch count',
      },
      rejectedLabel: (/** @type {{rule: string, detail?: string}} */ reject) =>
        reject.rule === 'R65' ? `✗ R65 rejected (${reject.detail})` : '✗ R41 rejected',
      detailHeading: 'All generated readings',
    },
    phase2b: {
      title: 'Phase 2b — sequence-based CUT (R19)',
      coverageLabel: (/** @type {string[]} */ formalized, /** @type {number} */ total) =>
        `Sequence rules: ${formalized.join(', ')} (${formalized.length}/${total})`,
      noteHtml: '<strong>Phase 2b — rule coverage:</strong> Unlike Phase 2, this test works on real, ordered paragraph sequences from the corpus (not on isolated tokens), since R19 (intensification rhetoric) inherently depends on two tokens being neighbours. R19 is fully formalized — the same corpus-validated detector as in the automatic rule evidence. <em>R44 (short-root sequence block) was examined but deliberately left out: R40\'s short-root cap alone already applies to 76 % of all distinct corpus words, i.e. “two short roots in a row” is the rule, not the exception — without the R42 agreement and function-word exceptions (neither is encoded machine-readably), a flag would not be a finding but merely a rephrasing of “Voynich words are short”.</em>',
      statLabels: {
        paragraphCount: 'Paragraphs analyzed',
        tokenCount: 'Tokens analyzed',
        intensificationCount: 'R19 hits',
      },
      resultsColumns: {
        num:   '#',
        folio: 'Folio',
        para:  'Paragraph',
        words: 'Tokens',
        r19:   'R19',
      },
      detail: {
        r19Heading: 'R19 hits (intensification)',
      },
    },
  },
};

/**
 * Resolve the CUT content for the active locale.
 * @param {'en'|'de'} [locale]
 * @returns {typeof CUT_CONTENT.en}
 */
export function cutContent(locale = 'de') {
  return CUT_CONTENT[locale] ?? CUT_CONTENT.de;
}

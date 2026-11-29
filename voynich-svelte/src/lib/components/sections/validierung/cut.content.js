/**
 * Bilingual CUT-test chrome used by CutSection. Resolve via {@link cutContent}.
 */
export const CUT_CONTENT = {
  de: {

    title: 'CUT-Test: Exklusivitätsmessung',
    tabs: {
      phase1: 'Phase 1',
      phase2: 'Phase 2',
      phase2b: 'Phase 2b',
    },
    // Only the CUT's own figure; confident readings and lexicon hits against all
    // controls live in the model comparison (single source, model-comparison.data.js).
    controlCoverage: {
      lineHtml: (/** @type {number} */ v, /** @type {number} */ m, /** @type {number} */ n) => `<strong>Kontrollen im selben Lauf:</strong> Exklusivitätsquote Voynich ${v} %, sinnfreier Markov-2-Text ${m} %, Naibbe-Chiffretext (Latein) ${n} %. Gleich große Stichproben, eigener Zufallsstrom aus demselben Seed. Sichere Lesungen und Lexikontreffer gegen alle Kontrolltexte: siehe <a href="/validierung?check=model-comparison">Modellvergleich</a>.`,
    },
    intro: 'Erzwingt das Regelwerk pro EVA-Token eine dominante Lesart oder lässt es mehrere zu? Gemessen wird die innere Eindeutigkeit, nicht ob der Text Hebräisch ist: Sinnfreie Kontrolltexte erreichen bisher dieselben Werte (<a href="/validierung?check=model-comparison">Modellvergleich</a>).',
    phaseNoteHtml: (/** @type {string} */ coverage) => `<strong>Phase 2, Regelabdeckung:</strong> Lesarten entstehen nur aus den formalisierten Regeln (${coverage}). D1/D2 warnen nur. R17 und R30 fehlen, weil ihnen am einzelnen Token der Kontext fehlt. OP5 bleibt offen.`,
    phaseMethod: 'R1 qo- = Vav-Verbundpräfix (nur Lesart, Sprachverteilung nicht erzwungen), R2 o-Position, R3/R4 Imperfekt y-/t-, R8 -aiin als Zeichen für עַיִן (außer daiin/chaiin), R28 y+t, R40 Kurzwurzel-Deckel, R41 Präfix-Hierarchie, R45 d- nur vor Konsonant, R50 ee/oo, R59 bare qo als Konnektiv, R61 ol- „über/auf“, R65 Positionsklassen q/e, R66 Bank-Ligaturen, D1/D2 phonotaktische Flags ohne Konfidenzeffekt. R17 braucht Zeilenposition und Sprachregister, R30 eine Kompositum-Segmentierung.',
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
      title: (/** @type {number} */ n, /** @type {string} */ date) => `Phase 1: Lexikon-CUT · ${n} Tokens · ${date}`,
      titlePrint: (/** @type {string} */ version, /** @type {number} */ n, /** @type {string} */ date) => `CUT-Test · v${version} · Phase 1: Lexikon-CUT · ${n} Tokens · ${date}`,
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
      rawCaveat: '↓ Diese Rohmetrik vermischt Abdeckung und Buchungsredundanz mit echter Mehrdeutigkeit. Die maßgebliche OP5-Kennzahl ist die Exklusivitätsquote nach Lesarten-Kollaps unten.',
    },
    // Lesarten-Kollaps (OP5-Audit 2026-08-01): Mehrfache Ableitungen derselben
    // Morphemkette fassen sich zu einer Lesart zusammen, bevor TopGap/Exklusivität
    // gemessen werden — Kandidaten ohne jede Lesart zählen als Abdeckungslücke,
    // nicht als Mehrdeutigkeit. Siehe cut.utils.js collapseReadings/classifyReading.
    collapsed: {
      heading: 'Lesarten-Kollaps (nach Morphemketten-Identität): OP5-Referenzkennzahl',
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
        fail: (/** @type {number} */ r) => `⚠ Exklusivitätsquote ${r} %, kritisch (< 60 %): Auch nach Kollaps konkurrieren zu viele Lesarten.`,
        warn: (/** @type {number} */ r, /** @type {number} */ m) => `⚠ Exklusivitätsquote ${r} % / TopGap-Median ${m}: Warnzone (Ziel: ≥ 80 % bei TopGap-Median > 20).`,
        ok:   (/** @type {number} */ r, /** @type {number} */ m) => `Exklusivitätsquote ${r} % ≥ 80 bei TopGap-Median ${m} > 20: internes OP5-Kriterium erfüllt. Als Beleg für das Lesemodell zählt der Wert erst, wenn das Manuskript die Kontrolltexte klar übertrifft (Zeile unten).`,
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
      title: 'Phase 2: Generativer CUT',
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
      title: 'Phase 2b: Sequenzbasierter CUT (R19)',
      coverageLabel: (/** @type {string[]} */ formalized, /** @type {number} */ total) =>
        `Sequenzregeln: ${formalized.join(', ')} (${formalized.length}/${total})`,
      noteHtml: '<strong>Phase 2b, Regelabdeckung:</strong> Geprüft werden geordnete Absatzsequenzen, weil R19 (Intensivierung) von Nachbartokens abhängt. R19 ist vollständig formalisiert. R44 fehlt: Ein Treffer hieße nur, dass Voynich-Wörter kurz sind.',
      method: 'R40s Kurzwurzel-Deckel allein trifft 76 % aller distinkten Korpuswörter, zwei kurze Wurzeln hintereinander sind also der Regelfall. Die R42-Kongruenz- und Funktionswort-Ausnahmen sind nicht maschinenlesbar. R19 nutzt denselben korpusvalidierten Detektor wie die Auto-Regelnachweise.',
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
    title: 'CUT test: exclusivity measurement',
    tabs: {
      phase1: 'Phase 1',
      phase2: 'Phase 2',
      phase2b: 'Phase 2b',
    },
    controlCoverage: {
      lineHtml: (/** @type {number} */ v, /** @type {number} */ m, /** @type {number} */ n) => `<strong>Controls in the same run:</strong> exclusivity rate Voynich ${v} %, meaningless Markov-2 text ${m} %, Naibbe ciphertext (Latin) ${n} %. Equal sample sizes, separate random stream from the same seed. Confident readings and lexicon hits against all control texts: see <a href="/validation?check=model-comparison">model comparison</a>.`,
    },
    intro: 'Does the rule set force one dominant reading per EVA token, or admit several? This measures internal unambiguity, not whether the text is Hebrew: meaningless control texts so far reach the same values (<a href="/validation?check=model-comparison">model comparison</a>).',
    phaseNoteHtml: (/** @type {string} */ coverage) => `<strong>Phase 2, rule coverage:</strong> readings come only from the formalized rules (${coverage}). D1/D2 only warn. R17 and R30 are left out because a single token lacks the context they need. OP5 stays open.`,
    phaseMethod: 'R1 qo- = vav compound prefix (reading only, language distribution not enforced), R2 o position, R3/R4 imperfect y-/t-, R8 -aiin as a sign of עַיִן (except daiin/chaiin), R28 y+t, R40 short-root cap, R41 prefix hierarchy, R45 d- only before a consonant, R50 ee/oo, R59 bare qo as connective, R61 ol- “over/on”, R65 position classes q/e, R66 bench ligatures, D1/D2 phonotactic flags without confidence effect. R17 needs line position and language register, R30 compound segmentation.',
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
      title: (/** @type {number} */ n, /** @type {string} */ date) => `Phase 1: lexicon CUT · ${n} tokens · ${date}`,
      titlePrint: (/** @type {string} */ version, /** @type {number} */ n, /** @type {string} */ date) => `CUT test · v${version} · Phase 1: lexicon CUT · ${n} tokens · ${date}`,
      statLabels: {
        topGapMedian:  'TopGap median',
        top1Quote:     'Top-1 rate (TopGap > 20)',
        ambiguityIndex:'Ambiguity index (∅ candidates)',
        sampleSize:    'N analyzed',
        distinctTypes: 'of which distinct types',
      },
      hotspotLabel: 'Hotspot rules (winning candidates, excluding auto rules)',
      rawCaveat: '↓ This raw metric mixes coverage and booking redundancy with genuine ambiguity. The authoritative OP5 figure is the exclusivity rate after reading collapse below.',
    },
    collapsed: {
      heading: 'Reading collapse (by morpheme-chain identity): OP5 reference figure',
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
        fail: (/** @type {number} */ r) => `⚠ Exclusivity rate ${r} %, critical (< 60 %): even after collapse too many readings compete.`,
        warn: (/** @type {number} */ r, /** @type {number} */ m) => `⚠ Exclusivity rate ${r} % / TopGap median ${m}: warning zone (target: ≥ 80 % at TopGap median > 20).`,
        ok:   (/** @type {number} */ r, /** @type {number} */ m) => `Exclusivity rate ${r} % ≥ 80 at TopGap median ${m} > 20: internal OP5 criterion met. The value only counts as evidence for the reading model once the manuscript clearly beats the control texts (line below).`,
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
      title: 'Phase 2: generative CUT',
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
      title: 'Phase 2b: sequence-based CUT (R19)',
      coverageLabel: (/** @type {string[]} */ formalized, /** @type {number} */ total) =>
        `Sequence rules: ${formalized.join(', ')} (${formalized.length}/${total})`,
      noteHtml: '<strong>Phase 2b, rule coverage:</strong> the test uses ordered paragraph sequences, since R19 (intensification) depends on neighbouring tokens. R19 is fully formalized. R44 is left out: a hit would only say that Voynich words are short.',
      method: 'R40\'s short-root cap alone applies to 76 % of all distinct corpus words, so two short roots in a row are the rule. The R42 agreement and function-word exceptions are not machine-readable. R19 uses the same corpus-validated detector as the automatic rule evidence.',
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

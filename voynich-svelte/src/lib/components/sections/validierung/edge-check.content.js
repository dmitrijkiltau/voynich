/**
 * Bilingual edge-check chrome used by EdgeCheckSection. Resolve via
 * {@link edgeCheckContent}.
 */
export const EDGE_CHECK_CONTENT = {
  de: {
    title: 'Randartefakt-Prüfung: Positions-Konfinierung (OP-A)',
    intro: 'Misst pro Wortform des gesamten Korpus, wie stark ihre Vorkommen an den Zeilenrand (initial/final) gebunden sind. Extreme Randbindung bei randneutralem Stamm deutet auf einen Randallographen statt auf ein eigenständiges Wort.',
    note: 'Basis: Mehrheits-Konsens-Tokens der Textzeilen über alle Transkriptoren.',
    controls: {
      thresholdLabel: 'Min. Randanteil',
      minCountLabel: 'Min. Belege',
      protectMinCountLabel: 'Häufig ab n',
    },
    groups: {
      initial: 'INITIAL-lastig',
      final: 'FINAL-lastig',
    },
    columns: {
      eva: 'Form',
      total: 'n',
      profile: 'Randprofil',
      initial: 'initial',
      final: 'final',
      confine: 'Konfinierung',
      verdict: 'Urteil',
      detail: 'Begründung',
    },
    verdicts: {
      'MERGE/UMWIDMEN': 'Randvariante von Stamm',
      'REVIEW (geschuetzt)': 'Häufige Form',
      'Kandidat': 'Kandidat',
    },
    details: {
      merge: (/** @type {string} */ prefix, /** @type {string} */ stem, /** @type {number} */ stemPct) =>
        `Präfix '${prefix}-' auf randneutralem Stamm '${stem}' (Stamm-Rand=${stemPct}%): Verdacht auf Randvariante des Stamms`,
      protected: (/** @type {number} */ n) => `häufige Form (n=${n}) ohne randneutralen Stamm`,
    },
    profileHint: 'Randprofil: links Anteil am Zeilenanfang, rechts am Zeilenende · Strich = Min. Randanteil',
    empty: 'Keine Kandidaten über der aktuellen Schwelle.',
    more: (/** @type {number} */ n) => `+${n} mehr`,
    less: 'weniger anzeigen',
    control: {
      title: 'Kontrolle: Zeilenpositionen gemischt',
      intro: (/** @type {number} */ runs) => `Dieselben Wörter, Zeilenlängen und Worthäufigkeiten, aber zufällig auf die Zeilenpositionen verteilt (${runs} Durchläufe, fester Seed). Was auch nach dem Mischen die Schwelle überschreitet, ist Zufall, keine Randbindung des Textes.`,
      columns: { source: 'Text', initial: 'INITIAL-lastig', final: 'FINAL-lastig', merge: 'Randvariante von Stamm' },
      rows: { manuscript: 'Manuskript', shuffled: 'Gemischt (Mittel, Spanne)' },
      verdictAbove: 'Das Manuskript liegt in beiden Randrichtungen über jedem gemischten Durchlauf: Die Randbindung ist keine Folge von Häufigkeit und Zeilenlänge allein.',
      verdictWithin: 'Das Manuskript liegt in mindestens einer Randrichtung nicht über allen gemischten Durchläufen: Dort beschreiben die Kandidaten die Methode, nicht den Text.',
    },
  },
  en: {
    title: 'Edge-artifact check: positional confinement (OP-A)',
    intro: 'Measures for each word form in the whole corpus how strongly its occurrences are bound to the line edge (initial/final). Extreme edge binding on an edge-neutral stem points to an edge allograph rather than an independent word.',
    note: 'Basis: majority-consensus tokens of the text lines across all transcribers.',
    controls: {
      thresholdLabel: 'Min. edge share',
      minCountLabel: 'Min. occurrences',
      protectMinCountLabel: 'Frequent from n',
    },
    groups: {
      initial: 'INITIAL-heavy',
      final: 'FINAL-heavy',
    },
    columns: {
      eva: 'Form',
      total: 'n',
      profile: 'Edge profile',
      initial: 'initial',
      final: 'final',
      confine: 'Confinement',
      verdict: 'Verdict',
      detail: 'Reason',
    },
    verdicts: {
      'MERGE/UMWIDMEN': 'Edge variant of stem',
      'REVIEW (geschuetzt)': 'Frequent form',
      'Kandidat': 'Candidate',
    },
    details: {
      merge: (/** @type {string} */ prefix, /** @type {string} */ stem, /** @type {number} */ stemPct) =>
        `Prefix '${prefix}-' on edge-neutral stem '${stem}' (stem edge=${stemPct}%): suspected edge variant of the stem`,
      protected: (/** @type {number} */ n) => `frequent form (n=${n}) without an edge-neutral stem`,
    },
    profileHint: 'Edge profile: left share at line start, right at line end · tick = min. edge share',
    empty: 'No candidates above the current threshold.',
    more: (/** @type {number} */ n) => `+${n} more`,
    less: 'show less',
    control: {
      title: 'Control: line positions shuffled',
      intro: (/** @type {number} */ runs) => `The same words, line lengths and word frequencies, but randomly redistributed over the line positions (${runs} runs, fixed seed). Whatever still crosses the threshold after shuffling is chance, not an edge binding of the text.`,
      columns: { source: 'Text', initial: 'INITIAL-heavy', final: 'FINAL-heavy', merge: 'Edge variant of stem' },
      rows: { manuscript: 'Manuscript', shuffled: 'Shuffled (mean, range)' },
      verdictAbove: 'The manuscript lies above every shuffled run in both edge directions: the edge binding is not a consequence of frequency and line length alone.',
      verdictWithin: 'In at least one edge direction the manuscript does not exceed all shuffled runs: there the candidates describe the method, not the text.',
    },
  },
};

/**
 * Resolve the edge-check content for the active locale.
 * @param {'en'|'de'} [locale]
 * @returns {typeof EDGE_CHECK_CONTENT.en}
 */
export function edgeCheckContent(locale = 'de') {
  return EDGE_CHECK_CONTENT[locale] ?? EDGE_CHECK_CONTENT.de;
}

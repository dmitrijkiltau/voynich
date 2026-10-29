/**
 * Bilingual edge-check chrome used by EdgeCheckSection. Resolve via
 * {@link edgeCheckContent}.
 */
export const EDGE_CHECK_CONTENT = {
  de: {
    title: 'Randartefakt-Prüfung — Positions-Konfinierung (OP-A)',
    intro: 'Misst pro Lexikoneintrag, wie stark seine Vorkommen an den Zeilenrand (initial/final) gebunden sind. Extreme Randbindung bei randneutralem Stamm deutet auf einen Randallographen statt auf ein eigenständiges Lexem — solche Formen werden mit ihrem Stamm zusammengeführt, nicht gestrichen.',
    note: 'Basis: Mehrheits-Konsens-Tokens über alle Transkriptoren.',
    controls: {
      thresholdLabel: 'Min. Randanteil',
      minCountLabel: 'Min. Belege',
      protectMinCountLabel: 'Geschützt ab n',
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
      'MERGE/UMWIDMEN': 'Merge/Umwidmen',
      'REVIEW (geschuetzt)': 'Review (geschützt)',
      'Kandidat': 'Kandidat',
    },
    details: {
      merge: (/** @type {string} */ prefix, /** @type {string} */ stem, /** @type {number} */ stemPct) =>
        `Präfix '${prefix}-' auf randneutralem Stamm '${stem}' (Stamm-Rand=${stemPct}%) — Randallograph-Verdacht, keine Streichung`,
      protected: (/** @type {number} */ n) => `hochfrequentes Content-Lemma (n=${n}) — kein Streichungsurteil`,
    },
    profileHint: 'Randprofil: links Anteil am Zeilenanfang, rechts am Zeilenende · Strich = Min. Randanteil',
    empty: 'Keine Kandidaten über der aktuellen Schwelle.',
  },
  en: {
    title: 'Edge-artifact check — positional confinement (OP-A)',
    intro: 'Measures for each lexicon entry how strongly its occurrences are bound to the line edge (initial/final). Extreme edge binding on an edge-neutral stem points to an edge allograph rather than an independent lexeme — such forms are merged with their stem, not deleted.',
    note: 'Basis: majority-consensus tokens across all transcribers.',
    controls: {
      thresholdLabel: 'Min. edge share',
      minCountLabel: 'Min. occurrences',
      protectMinCountLabel: 'Protected from n',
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
      'MERGE/UMWIDMEN': 'Merge/reassign',
      'REVIEW (geschuetzt)': 'Review (protected)',
      'Kandidat': 'Candidate',
    },
    details: {
      merge: (/** @type {string} */ prefix, /** @type {string} */ stem, /** @type {number} */ stemPct) =>
        `Prefix '${prefix}-' on edge-neutral stem '${stem}' (stem edge=${stemPct}%) — suspected edge allograph, no deletion`,
      protected: (/** @type {number} */ n) => `high-frequency content lemma (n=${n}) — no deletion verdict`,
    },
    profileHint: 'Edge profile: left share at line start, right at line end · tick = min. edge share',
    empty: 'No candidates above the current threshold.',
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

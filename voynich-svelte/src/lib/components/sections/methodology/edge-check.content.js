export const EDGE_CHECK_CONTENT = {
  title: 'Randartefakt-Prüfung — Positions-Konfinierung (OP-A)',
  intro: 'Misst pro Lexikoneintrag, welcher Anteil seiner Korpusvorkommen an einer Zeilen-Randposition (zeileninitial/-final) statt in der Zeilenmitte liegt. Label-/Marginalienregister und Einzeltoken-Zeilen sind ausgeschlossen, da sie trivial randständig sind.',
  note: 'Hinweis: Diese Zahlen basieren auf Mehrheits-Konsens-Tokens über alle Transkriptoren (wie beim Rückwärtstest), das Python-Audit auf dem H-Layer allein — die Werte können daher geringfügig von der in OP-A zitierten Stichprobe abweichen.',
  controls: {
    thresholdLabel: 'Schwelle',
    minCountLabel: 'Min. Belege',
    protectMinCountLabel: 'Schutzschwelle (n)',
  },
  groups: {
    initial: 'INITIAL-lastig',
    final: 'FINAL-lastig',
  },
  columns: {
    eva: 'Form',
    total: 'n',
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
  empty: 'Keine Kandidaten über der aktuellen Schwelle.',
};

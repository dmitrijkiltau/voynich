export const EDGE_CHECK_CONTENT = {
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
  profileHint: 'Randprofil: links Anteil am Zeilenanfang, rechts am Zeilenende · Strich = Min. Randanteil',
  empty: 'Keine Kandidaten über der aktuellen Schwelle.',
};

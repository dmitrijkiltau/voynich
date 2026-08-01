export const OPEN_PROBLEMS_CONTENT = {
  title: 'Offene Probleme und ungelöste Widersprüche',
  intro: 'Ehrliche Dokumentation der statistischen Anomalien und methodischen Grenzen, die das System nicht erklärt. Eingeführt in v7.5.',
  auditNote: {
    title: 'Methodischer Vorbehalt',
    textHtml: 'Das Entzifferungssystem ist eine <strong>starke Lesehypothese</strong>, keine bewiesene Entzifferung. Die folgenden Probleme widersprechen der Hypothese nicht zwingend, müssen aber sichtbar bleiben. Interne Kohärenz beweist keine externe Gültigkeit.',
  },
  workingHypothesisLabel: 'Arbeitshypothese:',
  severity: {
    hoch:               'Schwere: hoch',
    mittel:             'Schwere: mittel',
    strukturell:        'Strukturell',
    'niedrig-mittel':   'Schwere: niedrig–mittel',
    'hoch (methodisch)':'Schwere: hoch (methodisch)',
  },
  status: {
    offen:      'offen',
    ausstehend: 'ausstehend',
    moratorium: 'Moratorium aktiv',
    gelöst:     'gelöst',
    geschlossen: 'geschlossen',
    'teilweise offen': 'teilweise offen',
    'geprüft/entlastet': 'geprüft / entlastet',
  },
  op1LinkHtml: 'Kennzahlen, Tabellen und Methode: <a href="/validierung#word-length">Wortlängen-Validierung</a>.',
  op3LinkHtml: 'Kennzahlen, Tabelle und Methode: <a href="/validierung#entropy">Entropie-Audit</a>.',
  op4CtaTitle: 'Aufruf zur Blindvalidierung',
  op4CtaHtml:
    '<p>Für Hebraisten und Aramaisten, die eine unabhängige Prüfung durchführen möchten: Das vollständige Zeichenmapping und die 10 eingefrorenen Typ-I-Anker stehen bereit.<p>Das Entzifferungssystem-Dokument ist als Markdown-Export zugänglich.</p>',
  scheolBoxTitle: 'Scheol-Verteilungsstatistik (v7.5 formalisiert)',
  scheolColumns: {
    position: 'Strukturposition',
    sheol:    'sheol/shol-Vorkommen',
    other:    'Andere Lexeme',
  },
  scheolNote: 'Diese Verteilung ist nicht die eines zufällig platzierten Begriffs. Sie folgt präzise R6 (Zeilenabschluss sheol = Tod-Prognose) und R17 (shol apokor. medial / sheol Vollform final).',
};

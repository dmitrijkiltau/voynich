/**
 * Bilingual chrome for the OpenProblemsSection. The problem entries
 * themselves (open-problems.data.js) keep German research prose by design —
 * see AGENTS.md. Resolve per-locale via {@link openProblemsContent}.
 */
export const OPEN_PROBLEMS_CONTENT = {
  de: {
    title: 'Offene Probleme und ungelöste Widersprüche',
    intro: 'Ehrliche Dokumentation der statistischen Anomalien und methodischen Grenzen, die das System nicht erklärt. Eingeführt in v7.5.',
    auditNote: {
      title: 'Methodischer Vorbehalt',
      textHtml: 'Das Entzifferungssystem ist eine <strong>starke Lesehypothese</strong>, keine bewiesene Entzifferung. Die folgenden Probleme widersprechen der Hypothese nicht zwingend, müssen aber sichtbar bleiben. Interne Kohärenz beweist keine externe Gültigkeit.',
    },
    workingHypothesisLabel: 'Arbeitshypothese:',
    matrix: {
      caption:  'Probleme nach Schwere und Status — Zeile, Spalte oder Zelle anklicken filtert die Liste',
      corner:   'Schwere ↓ · Status →',
      total:    'Summe',
      showAll:  'Alle anzeigen',
      showing:  (/** @type {number} */ n, /** @type {number} */ total) => `${n} von ${total} Problemen`,
      cell:     (/** @type {number} */ n, /** @type {string} */ severity, /** @type {string} */ status) => `${n} × Schwere ${severity}, Status ${status}`,
    },
    severityShort: {
      hoch:               'hoch',
      mittel:             'mittel',
      strukturell:        'strukturell',
      'niedrig-mittel':   'niedrig–mittel',
      'hoch (methodisch)':'hoch (methodisch)',
    },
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
    op1LinkHtml: 'Kennzahlen, Tabellen und Methode: <a href="/validierung?check=word-length">Wortlängen-Validierung</a>.',
    op2LinkHtml: 'Kennzahlen, Tabellen und Methode: <a href="/validierung?check=slot-grammar">Slot-Grammatik-Audit</a>.',
    op3LinkHtml: 'Kennzahlen, Tabelle und Methode: <a href="/validierung?check=entropy">Entropie-Audit</a>.',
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
    scheolRows: [
      ['Zeilenende / Kolophon-Final', '<strong>&gt;85 % aller Belege</strong>', 'or, dom, kaiim'],
      ['Zeilenmitte (medial)', '&lt;15 % — immer in Kompositum', '—'],
      ['Zeilenanfang', '<strong>0 %</strong>', '—'],
    ],
  },
  en: {
    title: 'Open problems and unresolved contradictions',
    intro: 'Honest documentation of the statistical anomalies and methodological limits that the system does not explain. Introduced in v7.5.',
    auditNote: {
      title: 'Methodological caveat',
      textHtml: 'The decipherment system is a <strong>strong reading hypothesis</strong>, not a proven decipherment. The following problems do not necessarily contradict the hypothesis, but they must remain visible. Internal coherence does not prove external validity.',
    },
    workingHypothesisLabel: 'Working hypothesis:',
    matrix: {
      caption:  'Problems by severity and status — click a row, column or cell to filter the list',
      corner:   'Severity ↓ · Status →',
      total:    'Total',
      showAll:  'Show all',
      showing:  (/** @type {number} */ n, /** @type {number} */ total) => `${n} of ${total} problems`,
      cell:     (/** @type {number} */ n, /** @type {string} */ severity, /** @type {string} */ status) => `${n} × severity ${severity}, status ${status}`,
    },
    severityShort: {
      hoch:               'high',
      mittel:             'medium',
      strukturell:        'structural',
      'niedrig-mittel':   'low–medium',
      'hoch (methodisch)':'high (methodological)',
    },
    severity: {
      hoch:               'Severity: high',
      mittel:             'Severity: medium',
      strukturell:        'Structural',
      'niedrig-mittel':   'Severity: low–medium',
      'hoch (methodisch)':'Severity: high (methodological)',
    },
    status: {
      offen:      'open',
      ausstehend: 'pending',
      moratorium: 'Moratorium active',
      gelöst:     'resolved',
      geschlossen: 'closed',
      'teilweise offen': 'partly open',
      'geprüft/entlastet': 'checked / cleared',
    },
    op1LinkHtml: 'Key figures, tables and method: <a href="/validation?check=word-length">Word-length validation</a>.',
    op2LinkHtml: 'Key figures, tables and method: <a href="/validation?check=slot-grammar">Slot-grammar audit</a>.',
    op3LinkHtml: 'Key figures, table and method: <a href="/validation?check=entropy">Entropy audit</a>.',
    op4CtaTitle: 'Call for blind validation',
    op4CtaHtml:
      '<p>For Hebraists and Aramaists who wish to carry out an independent check: the complete character mapping and the 10 frozen type-I anchors are ready.<p>The decipherment-system document is available as a Markdown export.</p>',
    scheolBoxTitle: 'Sheol distribution statistics (formalized in v7.5)',
    scheolColumns: {
      position: 'Structural position',
      sheol:    'sheol/shol occurrences',
      other:    'Other lexemes',
    },
    scheolNote: 'This distribution is not that of a randomly placed term. It follows precisely R6 (line-end sheol = death prognosis) and R17 (shol apocop. medial / sheol full form final).',
    scheolRows: [
      ['Line end / colophon-final', '<strong>&gt;85 % of all attestations</strong>', 'or, dom, kaiim'],
      ['Line middle (medial)', '&lt;15 % — always in compound', '—'],
      ['Line beginning', '<strong>0 %</strong>', '—'],
    ],
  },
};

/**
 * Resolve the open-problems chrome for the active locale.
 * @param {'en'|'de'} [locale]
 * @returns {typeof OPEN_PROBLEMS_CONTENT.en}
 */
export function openProblemsContent(locale = 'de') {
  return OPEN_PROBLEMS_CONTENT[locale] ?? OPEN_PROBLEMS_CONTENT.de;
}

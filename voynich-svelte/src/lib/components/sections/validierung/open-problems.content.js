/**
 * Bilingual chrome for the OpenProblemsSection. The problem entries
 * themselves live in open-problems.data.js (German source text plus an `en`
 * translation). Resolve per-locale via {@link openProblemsContent}.
 */
export const OPEN_PROBLEMS_CONTENT = {
  de: {
    title: 'Offene Probleme',
    intro: 'Befunde am Manuskript, die bisher kein getestetes Modell erklärt.',
    archived: {
      title: 'Probleme des archivierten Modells',
      intro: 'Offene und abgeschlossene Probleme des hebräischen Lesemodells. Sie bleiben als Dokumentation erhalten und werden nicht weiterbearbeitet.',
      auditNote: {
        title: 'Methodischer Vorbehalt',
        textHtml: 'Das hebräische Lesemodell ist <strong>eines von mehreren Modellen</strong> und in seiner jetzigen Form nicht gestützt: Seine Lesungen unterscheiden das Manuskript bisher nicht von sinnfreien Kontrolltexten (OP15). Die Probleme bleiben sichtbar, auch wenn sie gegen das Modell sprechen. Interne Kohärenz beweist keine externe Gültigkeit.',
      },
    },
    workingHypothesisLabel: 'Arbeitshypothese:',
    findingsLabel: 'Befunde',
    openLabel: 'Offen',
    methodLabel: 'Methode',
    testsLabel: 'Tests:',
    matrix: {
      caption:  'Probleme nach Schwere und Status. Zeile, Spalte oder Zelle anklicken filtert die Liste',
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
      'geprüft/belastet': 'geprüft / belastet',
    },
    op1LinkHtml: 'Kennzahlen, Tabellen und Methode: <a href="/validierung?check=word-length">Wortlängen-Validierung</a>.',
    op2LinkHtml: 'Kennzahlen, Tabellen und Methode: <a href="/validierung?check=slot-grammar">Slot-Grammatik-Audit</a>.',
    op3LinkHtml: 'Kennzahlen, Tabelle und Methode: <a href="/validierung?check=entropy">Entropie-Audit</a>.',
    opALinkHtml: 'Aktuelle Formen und Anteile: <a href="/validierung?check=edge-check">Randartefakt-Prüfung</a>.',
    op16LinkHtml: 'Aktuelle Zahlen: <a href="/validierung?check=hapax">Hapax-Check</a>.',
    op4CtaTitle: 'Aufruf zur Blindvalidierung',
    op4CtaHtml:
      '<p>Für Hebraisten und Aramaisten, die eine unabhängige Prüfung durchführen möchten: Das vollständige Zeichenmapping und die 10 eingefrorenen Typ-I-Anker stehen bereit.<p>Das <a href="/de/archiv/system">Systemdokument des archivierten Modells</a> ist auch als Markdown-Export zugänglich.</p>',
  },
  en: {
    title: 'Open problems',
    intro: 'Findings about the manuscript that no tested model explains so far.',
    archived: {
      title: 'Problems of the archived model',
      intro: 'Open and closed problems of the Hebrew reading model. They remain as documentation and are no longer worked on.',
      auditNote: {
        title: 'Methodological caveat',
        textHtml: 'The Hebrew reading model is <strong>one of several models</strong> and is unsupported in its current form: so far its readings do not tell the manuscript apart from meaningless control texts (OP15). The problems remain visible even where they count against the model. Internal coherence does not prove external validity.',
      },
    },
    workingHypothesisLabel: 'Working hypothesis:',
    findingsLabel: 'Findings',
    openLabel: 'Open',
    methodLabel: 'Method',
    testsLabel: 'Tests:',
    matrix: {
      caption:  'Problems by severity and status. Click a row, column or cell to filter the list',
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
      'geprüft/belastet': 'checked / counts against',
    },
    op1LinkHtml: 'Key figures, tables and method: <a href="/validation?check=word-length">Word-length validation</a>.',
    op2LinkHtml: 'Key figures, tables and method: <a href="/validation?check=slot-grammar">Slot-grammar audit</a>.',
    op3LinkHtml: 'Key figures, table and method: <a href="/validation?check=entropy">Entropy audit</a>.',
    opALinkHtml: 'Current forms and shares: <a href="/validation?check=edge-check">Edge-artifact check</a>.',
    op16LinkHtml: 'Current figures: <a href="/validation?check=hapax">Hapax check</a>.',
    op4CtaTitle: 'Call for blind validation',
    op4CtaHtml:
      '<p>For Hebraists and Aramaists who wish to carry out an independent check: the complete character mapping and the 10 frozen type-I anchors are ready.<p>The <a href="/archive/system">system document of the archived model</a> is also available as a Markdown export.</p>',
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

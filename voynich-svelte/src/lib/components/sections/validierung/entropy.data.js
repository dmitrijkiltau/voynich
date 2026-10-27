// Audit OP3 (v9.9.5) — Konditionalentropie H2 gegen selbst geladenen WLC-
// Referenztext (25 Bücher, OSIS-XML, entropy_validation-Toolkit), statt
// gegen zitierte Zahlen. Statische Messergebnisse einer externen Analyse
// (op3_entropy_test.py, lokale Stolfi-Transkription + WLC-Referenzkorpus,
// Generator-Abfrage gegen /api/gibberish/protocol); nicht aus LEXICON/STATS
// ableitbar, daher als Datenkonstanten hinterlegt. Quellcode und Rohdaten:
// siehe Download-Link in EntropySection.svelte.

export const ENTROPY_STATS = [
  { label: 'Voynich H-Layer — EVA (wortintern)', h1: '3,860', h2: '2,122', highlight: 'voynich', corpus: 'voynich' },
  { label: 'WLC Hebräisch — vokalisiert (Niqqud, ohne Kantillation)', h1: '4,833', h2: '3,338', highlight: 'ref', corpus: 'wlc' },
  { label: 'WLC Hebräisch — unvokalisiert', h1: '4,232', h2: '3,896', highlight: 'ref', corpus: 'wlc' },
  { label: 'WLC Aramäisch — vokalisiert (Niqqud)', h1: '4,757', h2: '3,150', highlight: 'ref', corpus: 'wlc' },
  { label: 'WLC Aramäisch — unvokalisiert', h1: '4,242', h2: '3,647', highlight: 'ref', corpus: 'wlc' },
  { label: 'Generator /api/gibberish/protocol (Ø 3 Seeds)', h1: '3,811', h2: '2,451', highlight: 'control', corpus: 'control' },
];

export const SOURCES = [
  { name: 'Westminster Leningrad Codex (WLC)', license: 'Text: Public Domain · Annotation: CC BY 4.0', href: 'https://github.com/openscriptures/morphhb' },
];

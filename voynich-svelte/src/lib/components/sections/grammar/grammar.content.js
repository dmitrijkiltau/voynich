export const GRAMMAR_CONTENT = {
  title: 'Grammatik — Präfixe, Suffixe & Schemata',
  intro: 'Die wichtigsten morphologischen Regeln für das Lesen von EVA-Sequenzen.',
  tabs: {
    prefix: 'Präfix-System',
    suffix: 'Suffix-System',
    schemata: 'Schemata',
  },
  verbParadigm: {
    title: 'Verb-Paradigma y+k+[Terminus] — 6 bestätigt + 1 Kandidat ★★ provisorisch (f16r, R43)',
    intro: 'Alle klinischen Ankerbegriffe erhalten eine Verbform durch Präfix-Schichtung <span class="eva">y</span> + <span class="eva">k</span> + Terminus (fünf positiv, ein negativ, ein Kandidat):',
    legend: {
      negative: 'Negativ (ungünstige Prognose)',
      candidate: 'Kandidat — provisorisch, geringe Beleglage',
    },
  },
  prognosisA: {
    title: 'Prognose-Schema Quire A (Kräuter, Spr. A)',
    intro: 'Jeder Paragraph folgt dem botanischen Schema:',
    steps: {
      symptom:   'Symptom (links)',
      separator: 'Trennmarker',
      therapy:   'Therapie (rechts)',
      prognosis: 'sheol / or<br>Prognose',
      colon:     'Kolophon',
    },
  },
  prognosisT: {
    title: 'Prognose-Schema Quire T / Sprache B',
    intro: 'Jeder vollständige Paragraph folgt dem Schema:',
    steps: {
      verdict:   'daiin<br>Urteil',
      condition: 'shedy+X',
      finding:   'Befund',
      goal:      'lchedy<br>Therapieziel',
      prognosis: 'Prognose (Tod/Heilung)',
    },
  },
  columns: {
    eva:        'EVA',
    evaPrefix:  'EVA-Präfix',
    heb:        'Hebräisch',
    fn:         'Kernfunktion',
    example:    'Beispiel',
    confidence: 'Konf.',
    de:         'Bedeutung',
    folio:      'Erstbeleg',
  },
  detail: {
    example: 'Beispiel-Übersetzung',
  },
};

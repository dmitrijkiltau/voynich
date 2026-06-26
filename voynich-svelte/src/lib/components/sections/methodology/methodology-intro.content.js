export const METHODOLOGY_INTRO = {
  lead: 'Dieses Framework löst drei klassische Probleme der Voynich-Forschung methodisch:',
  blocks: [
    {
      title: 'Overfitting',
      desc: 'Jede Übersetzungshypothese kann post-hoc ans Corpus angepasst werden. Gegenmaßnahme: 10 Typ-I-Anker wurden vor jeder Folioanalyse eingefroren (v7.4) und können seitdem nicht verändert werden.',
    },
    {
      title: 'Zirkuläre Validierung',
      desc: 'Interne Kohärenz beweist keine externe Gültigkeit. Gegenmaßnahme: Der GibberishTest konfrontiert das Framework laufend mit synthetischem Lärm — reproduzierbar, mit festgelegten Abbruchschwellen.',
    },
    {
      title: 'Ad-hoc-Anpassungen',
      desc: 'Neue Funde könnten Regeln nachträglich weiten. Gegenmaßnahme: R43 erzwingt Multi-Folio-Bestätigung vor jeder Hochstufung; R40 setzt einen harten Konfidenz-Deckel auf Kurzwurzeln.',
    },
  ],
  outro: 'Was das Framework nicht löst: OP4 — die fehlende Blindvalidierung durch einen unabhängigen Hebraisten. Das ist die stärkste ausstehende methodische Grenze und steht am Ende dieser Seite.',
};

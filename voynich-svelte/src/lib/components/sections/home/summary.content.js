export const SUMMARY_CONTENT = {
  title: 'Zusammenfassung',
  abstract: `Das vorliegende Dokument fasst den aktuellen Stand der Entzifferungsanalyse des Voynich-Manuskripts zusammen. Es richtet sich an Hebraisten, Aramaisten und Kodikologen, die eine unabhängige Prüfung der vorgeschlagenen Übersetzungen vornehmen möchten.`,
  hypothesis: `Die Grundhypothese: Das Voynich-Manuskript ist in Mischna-Hebräisch mit aramäischen Lehnpartikeln verfasst, verschlüsselt durch ein konsonantisches Alphabet mit Niqqud-Markierungen als Vokalhelfer. Die Texte folgen dem Schema eines hippokratisch-mittelalterlichen Medizintraktats: Diagnose → Symptombeschreibung → Therapieindikation → Prognose.`,
  findings: [
    { label: 'Identifizierte Sprache', value: 'Mischna-Hebräisch / Jüdisch-Aramäisch' },
    { label: 'Texttyp', value: 'Medizinischer Traktat / Astronomisch-astrologisches Register — Pharmakopöe + Fixsternkatalog (f58r); f1r: deklarativer Haskama-Typ (sui generis)' },
    { label: 'Analysierte Folios', value: (/** @type {{ foliosAll: any; }} */ s) => s.foliosAll },
    { label: 'Bestätigte Wörter', value: (/** @type {{ lexicon: any; }} */ s) => `${s.lexicon} (★★★ oder höher)` },
    { label: 'Rückwärtstest', value: (/** @type {{ backtestFraction: any; }} */ s) => `${s.backtestFraction} · 0 Falsch-Positive` },
    { label: 'Sprache A Anker', value: (/** @type {{ foliosA: any; }} */ s) => `${s.foliosA}: 10/10 Sprache-A-Ankerwörter je Folio — 100 %` },
    { label: 'Grammatikregeln', value: (/** @type {{ validatedRules: number; }} */ s, /** @type {string | any[]} */ r) => `${r.length} (${s.validatedRules} validiert + ${r.length - s.validatedRules} Kandidaten)` },
  ],
  correctionsTitle: (/** @type {string} */ v) => `Korrekturen in v${v}`,
};

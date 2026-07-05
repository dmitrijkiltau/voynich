export const SUMMARY_CONTENT = {
  title: 'Aktueller Stand',
  // Used by the mapping document route — not displayed on the home page
  abstract: 'Das vorliegende Dokument fasst den aktuellen Stand der Entzifferungsanalyse des Voynich-Manuskripts zusammen. Es richtet sich an Hebraisten, Aramaisten und Kodikologen, die eine unabhängige Prüfung der vorgeschlagenen Übersetzungen vornehmen möchten.',
  hypothesis: 'Die Grundhypothese: Das Voynich-Manuskript ist in Mischna-Hebräisch mit aramäischen Lehnpartikeln verfasst, verschlüsselt durch ein konsonantisches Alphabet mit Niqqud-Markierungen als Vokalhelfer. Die Texte folgen dem Schema eines hippokratisch-mittelalterlichen Medizintraktats: Diagnose → Symptombeschreibung → Therapieindikation → Prognose.',
  // Used on the home page ("Aktueller Stand" at bottom)
  statsHtml: (/** @type {{ foliosAnalyzed: number, foliosTotal: number, folioCoverage: number, cutRuleCoverage: string, edgeMergeCandidates: string, openProblemsCount: number }} */ s) =>
    `${s.foliosAnalyzed} von ${s.foliosTotal} <a href="/folios">Folios analysiert</a> (${s.folioCoverage} %) · CUT-Test-Regelabdeckung <a href="/validierung#cut">${s.cutRuleCoverage}</a> · <a href="/validierung#edge-check">${s.edgeMergeCandidates} Randartefakt-Kandidaten</a> in Prüfung · <a href="/validierung#open-problems">${s.openProblemsCount} offene Probleme</a> transparent dokumentiert.`,
  audienceHtml: 'Das Framework richtet sich an Hebraisten, Aramaisten und Kodikologen, die die vorgeschlagenen Lesarten unabhängig prüfen möchten — alle Daten sind per API und Markdown-Export zugänglich.',
};

import { linkFor } from '$lib/i18n/link.js';

/**
 * Bilingual "current status" summary used by the decipherment-system document
 * (page + markdown export). Keys are German/English pairs; resolve via
 * {@link summaryContent}.
 */
export const SUMMARY_CONTENT = {
  de: {
    title: 'Aktueller Stand',
    // Used by the mapping document route — not displayed on the home page
    abstract: 'Das vorliegende Dokument fasst den aktuellen Stand der Entzifferungsanalyse des Voynich-Manuskripts zusammen. Es richtet sich an Hebraisten, Aramaisten und Kodikologen, die eine unabhängige Prüfung der vorgeschlagenen Übersetzungen vornehmen möchten.',
    hypothesis: 'Die Grundhypothese: Das Voynich-Manuskript ist in Mischna-Hebräisch mit aramäischen Lehnpartikeln verfasst, verschlüsselt durch ein konsonantisches Alphabet mit Niqqud-Markierungen als Vokalhelfer. Die Texte folgen dem Schema eines hippokratisch-mittelalterlichen Medizintraktats: Diagnose → Symptombeschreibung → Therapieindikation → Prognose.',
    // Used on the home page ("Aktueller Stand" at bottom)
    statsHtml: (/** @type {{ foliosAnalyzed: number, foliosTotal: number, folioCoverage: number, cutRuleCoverage: string, edgeMergeCandidates: string, openProblemsCount: number }} */ s) =>
      `${s.foliosAnalyzed} von ${s.foliosTotal} <a href="${linkFor('de', '/folios')}">Folios analysiert</a> (${s.folioCoverage} %) · CUT-Test-Regelabdeckung <a href="${linkFor('de', '/validierung#cut')}">${s.cutRuleCoverage}</a> · <a href="${linkFor('de', '/validierung#edge-check')}">${s.edgeMergeCandidates} Randartefakt-Kandidaten</a> in Prüfung · <a href="${linkFor('de', '/validierung#open-problems')}">${s.openProblemsCount} offene Probleme</a> transparent dokumentiert.`,
    audienceHtml: 'Das Framework richtet sich an Hebraisten, Aramaisten und Kodikologen, die die vorgeschlagenen Lesarten unabhängig prüfen möchten — alle Daten sind per API und Markdown-Export zugänglich.',
  },
  en: {
    title: 'Current Status',
    // Used by the mapping document route — not displayed on the home page
    abstract: 'This document summarizes the current state of the decipherment analysis of the Voynich Manuscript. It addresses Hebraists, Aramaicists, and codicologists who wish to independently verify the proposed translations.',
    hypothesis: 'The core hypothesis: The Voynich Manuscript is written in Mishnaic Hebrew with Aramaic loan particles, encoded in a consonant alphabet with Niqqud markings as vowel helpers. The texts follow the scheme of a Hippocratic–medieval medical treatise: diagnosis → symptom description → therapy indication → prognosis.',
    // Used on the home page ("Current Status" at bottom)
    statsHtml: (/** @type {{ foliosAnalyzed: number, foliosTotal: number, folioCoverage: number, cutRuleCoverage: string, edgeMergeCandidates: string, openProblemsCount: number }} */ s) =>
      `${s.foliosAnalyzed} of ${s.foliosTotal} <a href="${linkFor('en', '/folios')}">folios analyzed</a> (${s.folioCoverage} %) · CUT-test rule coverage <a href="${linkFor('en', '/validation#cut')}">${s.cutRuleCoverage}</a> · <a href="${linkFor('en', '/validation#edge-check')}">${s.edgeMergeCandidates} edge-artifact candidates</a> under review · <a href="${linkFor('en', '/validation#open-problems')}">${s.openProblemsCount} open problems</a> documented transparently.`,
    audienceHtml: 'The framework addresses Hebraists, Aramaicists, and codicologists who wish to independently verify the proposed readings — all data is accessible via API and Markdown export.',
  },
};

/**
 * Resolve the summary content for the active locale.
 * @param {'en'|'de'} [locale]
 * @returns {typeof SUMMARY_CONTENT.en}
 */
export function summaryContent(locale = 'de') {
  return SUMMARY_CONTENT[locale] ?? SUMMARY_CONTENT.de;
}

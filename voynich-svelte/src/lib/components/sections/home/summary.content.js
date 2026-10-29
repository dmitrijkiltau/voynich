import { linkFor } from '$lib/i18n/link.js';

/**
 * Bilingual "current status" summary used by the decipherment-system document
 * (Markdown export + the /decipherment-system page). Not rendered on the
 * homepage. Keys are German/English pairs; resolve via {@link summaryContent}.
 */
export const SUMMARY_CONTENT = {
  de: {
    title: 'Aktueller Stand',
    abstract: 'Das vorliegende Dokument fasst das hebräische Lesemodell zusammen — eines von mehreren Modellen, die das Projekt gegen das Manuskript und gegen Kontrolltexte prüft. Es richtet sich an Hebraisten, Aramaisten und Kodikologen, die die vorgeschlagenen Lesungen unabhängig prüfen möchten.',
    hypothesis: 'Das Modell: Das Voynich-Manuskript ist in Mischna-Hebräisch mit aramäischen Lehnpartikeln verfasst, verschlüsselt durch ein konsonantisches Alphabet mit Niqqud-Markierungen als Vokalhelfer; die Texte folgen dem Schema eines hippokratisch-mittelalterlichen Medizintraktats (Diagnose → Symptombeschreibung → Therapieindikation → Prognose). Stand: Die Lesungen unterscheiden das Manuskript bisher nicht von sinnfreien Kontrolltexten, und die Zeichenzuordnung erzeugt aus hebräischem Text keine Voynich-Statistik. Das Modell gilt daher in seiner jetzigen Form als nicht gestützt.',
    statsHtml: (/** @type {{ foliosAnalyzed: number, foliosTotal: number, folioCoverage: number, cutRuleCoverage: string, edgeMergeCandidates: string, openProblemsCount: number }} */ s) =>
      `${s.foliosAnalyzed} von ${s.foliosTotal} <a href="${linkFor('de', '/folios')}">Folios analysiert</a> (${s.folioCoverage} %) · CUT-Test-Regelabdeckung <a href="${linkFor('de', '/validierung?check=cut')}">${s.cutRuleCoverage}</a> · <a href="${linkFor('de', '/validierung?check=edge-check')}">${s.edgeMergeCandidates} Randartefakt-Kandidaten</a> in Prüfung · <a href="${linkFor('de', '/validierung?check=open-problems')}">${s.openProblemsCount} offene Probleme</a> transparent dokumentiert.`,
    audienceHtml: 'Das Framework richtet sich an Hebraisten, Aramaisten und Kodikologen, die die vorgeschlagenen Lesarten unabhängig prüfen möchten — alle Daten sind per API und Markdown-Export zugänglich.',
  },
  en: {
    title: 'Current Status',
    abstract: 'This document summarizes the Hebrew reading model — one of several models the project tests against the manuscript and against control texts. It addresses Hebraists, Aramaicists, and codicologists who wish to independently verify the proposed readings.',
    hypothesis: 'The model: the Voynich Manuscript is written in Mishnaic Hebrew with Aramaic loan particles, encoded in a consonant alphabet with Niqqud markings as vowel helpers; the texts follow the scheme of a Hippocratic–medieval medical treatise (diagnosis → symptom description → therapy indication → prognosis). Status: so far the readings do not tell the manuscript apart from meaningless control texts, and the character mapping does not turn Hebrew text into Voynich statistics. In its current form the model is therefore considered unsupported.',
    statsHtml: (/** @type {{ foliosAnalyzed: number, foliosTotal: number, folioCoverage: number, cutRuleCoverage: string, edgeMergeCandidates: string, openProblemsCount: number }} */ s) =>
      `${s.foliosAnalyzed} of ${s.foliosTotal} <a href="${linkFor('en', '/folios')}">folios analyzed</a> (${s.folioCoverage} %) · CUT-test rule coverage <a href="${linkFor('en', '/validation?check=cut')}">${s.cutRuleCoverage}</a> · <a href="${linkFor('en', '/validation?check=edge-check')}">${s.edgeMergeCandidates} edge-artifact candidates</a> under review · <a href="${linkFor('en', '/validation?check=open-problems')}">${s.openProblemsCount} open problems</a> documented transparently.`,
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

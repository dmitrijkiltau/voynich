import { linkFor } from '$lib/i18n/link.js';

/**
 * Bilingual "current status" summary of the archived model, used by the archive system
 * document (Markdown export + the /archive/system page). Keys are German/English pairs;
 * resolve via {@link summaryContent}.
 */
export const SUMMARY_CONTENT = {
  de: {
    title: 'Aktueller Stand',
    abstract: 'Dieses Dokument fasst das hebräische Lesemodell zusammen, eines von mehreren Modellen, die das Projekt gegen Manuskript und Kontrolltexte prüft. Es richtet sich an Hebraisten, Aramaisten und Kodikologen, die die vorgeschlagenen Lesungen unabhängig prüfen möchten.',
    hypothesis: 'Das Modell: Mischna-Hebräisch mit aramäischen Lehnpartikeln in konsonantischem Alphabet mit Niqqud als Vokalhelfern, im Schema eines Medizintraktats. Nicht gestützt: Die Lesungen unterscheiden das Manuskript nicht von sinnfreien Kontrollen, und die Zuordnung erzeugt keine Voynich-Statistik.',
    statsHtml: (/** @type {{ foliosAnalyzed: number, foliosTotal: number, folioCoverage: number, cutRuleCoverage: string, edgeMergeCandidates: string, openProblemsCount: number }} */ s) =>
      `${s.foliosAnalyzed} von ${s.foliosTotal} <a href="${linkFor('de', '/folios')}">Folios analysiert</a> (${s.folioCoverage} %) · CUT-Test-Regelabdeckung <a href="${linkFor('de', '/archive/validation?check=cut')}">${s.cutRuleCoverage}</a> · <a href="${linkFor('de', '/validation?check=edge-check')}">${s.edgeMergeCandidates} Randartefakt-Kandidaten</a> in Prüfung · <a href="${linkFor('de', '/validierung?check=open-problems')}">${s.openProblemsCount} offene Probleme</a> transparent dokumentiert.`,
    audienceHtml: 'Das Framework richtet sich an Hebraisten, Aramaisten und Kodikologen, die die vorgeschlagenen Lesarten unabhängig prüfen möchten. Alle Daten sind per API und Markdown-Export zugänglich.',
  },
  en: {
    title: 'Current Status',
    abstract: 'This document summarizes the Hebrew reading model, one of several models the project tests against the manuscript and control texts. It addresses Hebraists, Aramaicists, and codicologists who wish to independently verify the proposed readings.',
    hypothesis: 'The model: Mishnaic Hebrew with Aramaic loan particles, in a consonant alphabet with niqqud as vowel helpers, following a medical treatise. Unsupported: its readings do not tell the manuscript from meaningless controls, and its mapping yields no Voynich statistics.',
    statsHtml: (/** @type {{ foliosAnalyzed: number, foliosTotal: number, folioCoverage: number, cutRuleCoverage: string, edgeMergeCandidates: string, openProblemsCount: number }} */ s) =>
      `${s.foliosAnalyzed} of ${s.foliosTotal} <a href="${linkFor('en', '/folios')}">folios analyzed</a> (${s.folioCoverage} %) · CUT-test rule coverage <a href="${linkFor('en', '/archive/validation?check=cut')}">${s.cutRuleCoverage}</a> · <a href="${linkFor('en', '/validation?check=edge-check')}">${s.edgeMergeCandidates} edge-artifact candidates</a> under review · <a href="${linkFor('en', '/validation?check=open-problems')}">${s.openProblemsCount} open problems</a> documented transparently.`,
    audienceHtml: 'The framework addresses Hebraists, Aramaicists, and codicologists who wish to independently verify the proposed readings. All data is available via API and Markdown export.',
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

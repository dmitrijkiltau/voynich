/**
 * Bilingual chrome of the system document and the validation protocols (pages and
 * Markdown exports). The chrome of the archived model's documents extends it, see
 * ../archive/archive-doc.chrome.js.
 *
 * Resolve per-locale via {@link docChrome}.
 */

const DOC_CHROME_DE = {
  title: 'Systemdokument',
  subtitle: (/** @type {string} */ v, /** @type {string} */ d) => `Version ${v} · ${d}`,
  languages: (/** @type {string | number} */ n) => `Sprachen A & B · Folios ${n}`,
  docNote: 'Dieses Dokument ist ein Forschungshilfsmittel. Es beschreibt Korpus und Text unabhängig von jedem Modell. Kein Modell ist bewiesen.',
  toc: 'Inhaltsangabe',
  changesTitle: (/** @type {string} */ v) => `Korrekturen in v${v}`,
  colSeverity: 'Schwere',
  colStatus: 'Status',
  colWorkingHyp: 'Arbeitshypothese',
  problemTitle: (/** @type {string} */ id, /** @type {string} */ title) => `${id}: ${title}`,
  validationTitle: 'Voynich-Manuskript: Validierungsprotokolle',
  validationSubtitle: (/** @type {string} */ v, /** @type {string} */ d) => `Version ${v} · ${d} · Modellvergleich, Testregister, Hapax-Check, offene Probleme am Manuskript`,
  validationFooter: (/** @type {string} */ v, /** @type {string} */ d) => `Voynich-Manuskript: Validierungsprotokolle · Version ${v} · ${d}`,
};

/** @typedef {typeof DOC_CHROME_DE} DocChrome */

/** @type {DocChrome} */
const DOC_CHROME_EN = {
  title: 'System document',
  subtitle: (/** @type {string} */ v, /** @type {string} */ d) => `Version ${v} · ${d}`,
  languages: (/** @type {string | number} */ n) => `Languages A & B · Folios ${n}`,
  docNote: 'This document is a research aid. It describes corpus and text independent of any model. No model is proven.',
  toc: 'Contents',
  changesTitle: (/** @type {string} */ v) => `Corrections in v${v}`,
  colSeverity: 'Severity',
  colStatus: 'Status',
  colWorkingHyp: 'Working hypothesis',
  problemTitle: (/** @type {string} */ id, /** @type {string} */ title) => `${id}: ${title}`,
  validationTitle: 'Voynich Manuscript: Validation protocols',
  validationSubtitle: (/** @type {string} */ v, /** @type {string} */ d) => `Version ${v} · ${d} · Model comparison, test register, hapax check, open problems about the manuscript`,
  validationFooter: (/** @type {string} */ v, /** @type {string} */ d) => `Voynich Manuscript: Validation protocols · Version ${v} · ${d}`,
};

/** @type {Record<'de'|'en', DocChrome>} */
export const DOC_CHROME = { de: DOC_CHROME_DE, en: DOC_CHROME_EN };

/**
 * Resolve the document chrome for the active locale.
 * @param {'en'|'de'} [locale]
 * @returns {DocChrome}
 */
export function docChrome(locale = 'de') {
  return DOC_CHROME[locale] ?? DOC_CHROME.de;
}

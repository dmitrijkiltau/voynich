import { version } from '../../package.json';
import { FOLIO_PAGES, LACUNA } from './components/sections/folios/folio.data.js';
import { totals as _folioTotals } from './components/sections/folios/folio-register.data.js';
import { MANUSCRIPT_PROBLEMS, localizedProblem } from './components/sections/validierung/open-problems.data.js';
import { FOLIO_LANG, FOLIO_IDS, buildFolioRangeStr } from './folio-index.js';
import { buildEdgeStats, runEdgeCheck, edgeCandidateSummary } from './components/sections/validierung/edge-check.utils.js';
import { MODEL_COUNT, TEST_COUNT, PREREGISTERED_COUNT } from './components/sections/validierung/model-comparison.data.js';
import { dateLabel } from './i18n/messages.js';

// Site-wide, model-independent data. The lexicon, rules and figures of the archived
// Hebrew reading model live in components/sections/archive/ (model.js, model-stats.js).

export { FOLIO_PAGES, LACUNA };

export { toStars, isConf5, starRating } from './star-utils.js';

const _aFolios  = FOLIO_IDS.filter(id => FOLIO_LANG[id] === 'A');
const _bFolios  = FOLIO_IDS.filter(id => FOLIO_LANG[id] === 'B');
const _abFolios = FOLIO_IDS.filter(id => FOLIO_LANG[id] === null);

/** @type {Array<{ de: string, en: string }>} */
export const FOLIO_SECTIONS = [
  { de: 'Kräuter A',     en: 'Herbal A' },
  { de: 'Kräuter B',     en: 'Herbal B' },
  { de: 'Astronomisch',  en: 'Astronomical' },
  { de: 'Zodiak',        en: 'Zodiac' },
  { de: 'Biologisch',    en: 'Biological' },
  { de: 'Pharmazeutisch', en: 'Pharmaceutical' },
  { de: 'Rezepte',       en: 'Recipes' },
];

export const STATS = {
  version,
  // Separate each change on a new line and keep only the new changes since the last release.
  changelog: [
    {
      de: 'Korpusbasis: Ring-, Zentrums- und Speichentexte von 35 Loci zählen nicht mehr als Textzeilen',
      en: 'Corpus base: ring, centre and spoke texts of 35 loci no longer count as text lines',
    },
    {
      de: 'Archiv-Evidenz: R7, R9, R11 und R17 lesen nur Textzeilen, ohne Labels, Titel und Ringtexte',
      en: 'Archive evidence: R7, R9, R11 and R17 read text lines only, without labels, titles and ring text',
    },
  ],
  date: dateLabel('de'),
  edgeMergeCandidates: (() => {
    const stats = buildEdgeStats();
    const rows = runEdgeCheck([...stats.keys()], stats);
    return String(edgeCandidateSummary(rows).mergeCandidateCount);
  })(),
  foliosA: buildFolioRangeStr(_aFolios),
  foliosB: buildFolioRangeStr(_bFolios),
  foliosAB: buildFolioRangeStr(_abFolios),
  foliosAll: buildFolioRangeStr(FOLIO_IDS),
  foliosAnalyzed: _folioTotals.totalConfirmed,
  foliosTotal: _folioTotals.totalAnalyzable,
  folioCoverage: Math.round(_folioTotals.pctAnalyzed),
  openProblemsCount: MANUSCRIPT_PROBLEMS.length,
};

/** @param {'en'|'de'} [_locale] @returns {string} */
export function pageKicker(_locale) {
  return `Voynich Manuscript Research Framework · Version ${version}`;
}

/** @param {'en'|'de'} locale @param {string} title @returns {string} */
export function pageTitle(locale, title) {
  return `${title} · Voynich Manuscript Research Framework ${version}`;
}

/** @param {'en'|'de'} locale @returns {string} */
export function pageFooterSubtitle(locale) {
  const s = getStats(locale);
  return locale === 'de'
    ? `${MODEL_COUNT} Modellvarianten · ${TEST_COUNT} kontrollierte Tests (${PREREGISTERED_COUNT} vorregistriert) · ${s.foliosAnalyzed} Folios analysiert`
    : `${MODEL_COUNT} model variants · ${TEST_COUNT} controlled tests (${PREREGISTERED_COUNT} pre-registered) · ${s.foliosAnalyzed} folios analyzed`;
}

/** @param {'en'|'de'} locale @returns {typeof STATS} */
export function getStats(locale) {
  if (locale === 'de') return STATS;
  return { ...STATS, date: dateLabel('en') };
}

/**
 * Bars of an open-problem finding in one locale, each value formatted as stored.
 * @param {import('./components/sections/validierung/open-problems.data.js').FindingBars} bars
 * @param {'en'|'de'} locale
 */
function resolveBars({ caption, unit, marker, rows }, locale) {
  return {
    caption: caption[locale],
    unit,
    marker: marker && { value: marker.value, label: marker.label[locale] },
    rows: rows.map((r) => ({
      label: r.label[locale],
      value: r.value,
      text: `${r.value.toLocaleString(locale, { minimumFractionDigits: r.digits, maximumFractionDigits: r.digits })} ${unit}`,
    })),
  };
}

/**
 * Open problem in the requested locale with its live placeholders filled in; the one
 * place that resolves them, for the page, the exports and llms.txt. The placeholders of
 * the archived model are passed in by resolveModelProblem (archive/model-stats.js).
 * @param {import('./components/sections/validierung/open-problems.data.js').OpenProblem} problem
 * @param {'en'|'de'} locale
 * @param {Record<string, string | number>} [extra]
 * @returns {import('./components/sections/validierung/open-problems.data.js').ResolvedOpenProblem}
 */
export function resolveOpenProblem(problem, locale, extra = {}) {
  /** @type {Record<string, string | number>} */
  const values = { EDGE_MERGE_CANDIDATES: STATS.edgeMergeCandidates, ...extra };
  /** @param {string} text */
  const fill = (text) => Object.entries(values).reduce((out, [key, value]) => out.replaceAll(`{{${key}}}`, String(value)), text);
  const p = localizedProblem(problem, locale);
  return {
    ...p,
    problem: fill(p.problem),
    findings: p.findings.map((f) => ({
      text: fill(f[locale]),
      tests: f.tests ?? [],
      ...(f.key && { key: { value: fill(f.key.value[locale]), label: fill(f.key.label[locale]) } }),
      ...(f.bars && { bars: resolveBars(f.bars, locale) }),
    })),
    open: p.open?.map((q) => fill(q[locale])),
    method: p.method && fill(p.method[locale]),
  };
}

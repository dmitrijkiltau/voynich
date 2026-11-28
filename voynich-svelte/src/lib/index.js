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
      de: 'Neue Farbmessung der Kräuterseiten: sie misst die ganze Pergamentseite gegen deren eigenen Pergamentton und erfasst damit auch blasse Blätter, Blau und Rot weit vollständiger',
      en: 'New paint measure for the herbal pages: it measures the whole parchment page against its own parchment tone and so captures pale leaves, blue and red far more completely',
    },
    {
      de: 'Neue Ebene Farbmessung auf Folio-Seiten: Sie hebt auf dem Scan die Bildpunkte hervor, die als grüne, blaue oder rote Farbe zählen, und rahmt die gemessene Seite',
      en: 'New paint measure layer on folio pages: it highlights on the scan the image points counted as green, blue or red paint and frames the measured page',
    },
    {
      de: 'Test Bild und Text mit der neuen Farbmessung: weiter kein Zusammenhang nachweisbar (112 Seiten)',
      en: 'Image and text test with the new paint measure: still no link shown (112 pages)',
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
 * Open problem in the requested locale with its live placeholders filled in; the one
 * place that resolves them, for the page, the exports and llms.txt. The placeholders of
 * the archived model are passed in by resolveModelProblem (archive/model-stats.js).
 * @param {import('./components/sections/validierung/open-problems.data.js').OpenProblem} problem
 * @param {'en'|'de'} locale
 * @param {Record<string, string | number>} [extra]
 */
export function resolveOpenProblem(problem, locale, extra = {}) {
  /** @type {Record<string, string | number>} */
  const values = { EDGE_MERGE_CANDIDATES: STATS.edgeMergeCandidates, ...extra };
  /** @param {string} text */
  const fill = (text) => Object.entries(values).reduce((out, [key, value]) => out.replaceAll(`{{${key}}}`, String(value)), text);
  const p = localizedProblem(problem, locale);
  return { ...p, problem: fill(p.problem), hypothesis: fill(p.hypothesis) };
}

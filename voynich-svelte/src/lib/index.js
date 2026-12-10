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
      de: 'Korpusbasis: Jeder Locus hat eine Klasse (Text, Label, Ring, Radialtext); alle Statistiken lesen dieselbe Basis',
      en: 'Corpus base: every locus has a class (text, label, ring, radial text); all statistics read the same base',
    },
    {
      de: 'Worthäufigkeiten: Positionen zählen nur in Textzeilen, Vorkommen außerhalb stehen in nonParagraphCount',
      en: 'Word frequencies: positions count only in text lines, occurrences elsewhere go to nonParagraphCount',
    },
    {
      de: 'Worthäufigkeiten: paragraphCount zählt Absätze des Texts statt Locus-Typen',
      en: 'Word frequencies: paragraphCount counts paragraphs of the text instead of locus types',
    },
    {
      de: 'Zipf und Glyphenpositionen lesen nur den Text, ohne Labels, Ringe und Radialtext',
      en: 'Zipf and glyph positions read the text only, without labels, rings and radial text',
    },
    {
      de: 'Hapax-Prüfung: Alle Label-Loci zählen als Labels, nicht nur L-Loci',
      en: 'Hapax check: every label locus counts as a label, not only L loci',
    },
    {
      de: 'Randglyphen-Prüfung liest nur Textzeilen',
      en: 'Edge glyph check reads text lines only',
    },
    {
      de: 'Folio-API: Konsens jedes Locus in Seitenreihenfolge, mit Klasse, Rolle und Absatz',
      en: 'Folio API: consensus of every locus in page order, with class, role and paragraph',
    },
    {
      de: 'Folio-Ansicht: Bildfilter mit Voreinstellungen',
      en: 'Folio view: image filters with presets',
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
    findings: p.findings.map((f) => ({ text: fill(f[locale]), tests: f.tests ?? [] })),
    open: p.open?.map((q) => fill(q[locale])),
    method: p.method && fill(p.method[locale]),
  };
}

/**
 * Figures of the archived Hebrew reading model: the site statistics plus lexicon, backtest,
 * CUT and gibberish figures. Loading it runs the seeded protocols, which takes seconds;
 * code that only needs the model's data imports model.js.
 */
import { STATS, getStats, resolveOpenProblem } from '$lib';
import { LEXICON, RULES } from './model.js';
import { TESTED, STATS as BACKTEST_STATS } from '../validierung/backtest.data.js';
import { deriveBacktestStats } from '../validierung/backtest.runner.js';
import { computeRuleCoverage, computeTotalRuleCoverage } from '../validierung/cut-generative.utils.js';
import { SEQUENTIAL_FORMALIZED_RULES } from '../validierung/cut-sequential.utils.js';
import { RELEASE_RUN } from '../validierung/validation.data.js';
import { releaseCut, releaseGibberish, releaseBacktestNull } from '../validierung/protocol.cache.js';

const { numI: _btNumI, numII: _btNumII, pctI: _btPctI, pctII: _btPctII } =
  deriveBacktestStats(TESTED, BACKTEST_STATS);
const _compact     = (/** @type {string} */ n) => n.replace(/ /g, '');
const _pct         = (/** @type {number} */ p) => `${Math.round(p)}%`;
// Same seeded runs as the validation overview and each check's first run.
const _gibberishMean = releaseGibberish(LEXICON).protocol.mean.toFixed(1);
const _cutRun = releaseCut(LEXICON);
const _cutPhase1 = _cutRun.phase1;
const _backtestNull = releaseBacktestNull();
const _gibberishRate = {
  de: `${_gibberishMean.replace('.', ',')} % (Seed ${RELEASE_RUN.seed})`,
  en: `${_gibberishMean}% (seed ${RELEASE_RUN.seed})`,
};
const _cutTopGapMedian = {
  de: `${_cutPhase1.topGapMedian} (Seed ${RELEASE_RUN.seed}, N=${_cutPhase1.sampleSize})`,
  en: `${_cutPhase1.topGapMedian} (seed ${RELEASE_RUN.seed}, N=${_cutPhase1.sampleSize})`,
};

/** The site statistics plus the figures of the archived model. */
export const MODEL_STATS = {
  ...STATS,
  lexicon: LEXICON.filter((/** @type {any} */ e) => !e.candidate).length,
  lexiconAll: LEXICON.length,
  lexiconHapax: LEXICON.filter((/** @type {any} */ e) => e.hapax).length,
  rules: RULES.length,
  validatedRules: RULES.filter(r => !r.candidate).length,
  backtest: '100%',
  backtestFraction: `Typ I: ${_compact(_btNumI)} (${_pct(_btPctI)}) · Typ II: ${_compact(_btNumII)} (${_pct(_btPctII)})`,
  backtestTotal: String(TESTED.length),
  backtestPctI: _btPctI,
  backtestPctII: _btPctII,
  // Null rate of the backwards test (release seed): random strings of the predictions'
  // lengths that exist as corpus types, see backtest-null.utils.js.
  backtestNull: _backtestNull,
  // Control texts of the release CUT run (exclusivity after reading collapse).
  cutExclusivity: _cutPhase1.exclusivityRate,
  cutExclusivityMarkov: _cutRun.controls.markov.exclusivityRate,
  cutExclusivityNaibbe: _cutRun.controls.naibbe.exclusivityRate,
  cutReadable: _cutPhase1.readableSampleSize,
  cutCoverage: _cutPhase1.coverage,
  cutSampleSize: _cutPhase1.sampleSize,
  cutTopGapMedianCollapsed: _cutPhase1.topGapMedianCollapsed,
  gibberishRate: _gibberishRate.de,
  cutTopGapMedian: _cutTopGapMedian.de,
  // Union of Phase 2 (per-token) and Phase 2b (sequence-based, R19) formalized rules —
  // the system-wide total, distinct from Phase 2's own in-section badge (cut.content.js
  // phase2.coverageLabel), which intentionally stays scoped to its own 15 rules.
  cutRuleCoverage: computeTotalRuleCoverage(SEQUENTIAL_FORMALIZED_RULES, RULES),
  // Phase 2 alone (per-token rules), as OP5 states it.
  cutPhase2Coverage: (() => {
    const { rulesFormalized, rulesTotal } = computeRuleCoverage(RULES);
    return `${rulesFormalized.length}/${rulesTotal}`;
  })(),
};

/** @param {'en'|'de'} locale @returns {typeof MODEL_STATS} */
export function getModelStats(locale) {
  if (locale === 'de') return MODEL_STATS;
  return {
    ...MODEL_STATS,
    date: getStats(locale).date,
    backtestFraction: `Type I: ${_compact(_btNumI)} (${_pct(_btPctI)}) · Type II: ${_compact(_btNumII)} (${_pct(_btPctII)})`,
    gibberishRate: _gibberishRate.en,
    cutTopGapMedian: _cutTopGapMedian.en,
  };
}

/**
 * Open problem with every live placeholder filled in, those of the archived model included.
 * Use it for the problems of the archived model.
 * @param {import('../validierung/open-problems.data.js').OpenProblem} problem
 * @param {'en'|'de'} locale
 */
export function resolveModelProblem(problem, locale) {
  const s = getModelStats(locale);
  return resolveOpenProblem(problem, locale, {
    RULE_COUNT: s.rules,
    LEXIKON_COUNT: s.lexicon,
    LEXIKON_ALL: s.lexiconAll,
    CUT_TOPGAP_MEDIAN: s.cutTopGapMedian,
    CUT_RULE_COVERAGE: s.cutRuleCoverage,
    CUT_PHASE2_COVERAGE: s.cutPhase2Coverage,
    CUT_SAMPLE: s.cutSampleSize,
    CUT_READABLE: s.cutReadable,
    CUT_COVERAGE: s.cutCoverage,
    CUT_EXCLUSIVITY: s.cutExclusivity,
    CUT_EXCLUSIVITY_MARKOV: s.cutExclusivityMarkov,
    CUT_EXCLUSIVITY_NAIBBE: s.cutExclusivityNaibbe,
    CUT_TOPGAP_COLLAPSED: s.cutTopGapMedianCollapsed,
    BACKTEST_NULL_MARKOV: s.backtestNull.typeI.markov,
    BACKTEST_NULL_UNIGRAM: s.backtestNull.typeI.unigram,
  });
}

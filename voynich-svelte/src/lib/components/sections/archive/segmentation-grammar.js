/**
 * The archived Hebrew reading model's check of the statistical segmentation: matches the
 * salient affix candidates against its hand-made affix table (grammar.data.js).
 */
import { GRAMMAR_PREFIXES_DISPLAY, GRAMMAR_SUFFIXES } from '../grammar/grammar.data.js';
import { salientForms } from '../validierung/segmentation.utils.js';
import { DEFAULT_PARAMS, getSegmentationCandidates } from '../validierung/segmentation.cache.js';

/** @typedef {import('../validierung/segmentation.utils.js').AffixCandidate} AffixCandidate */

/**
 * @typedef {{
 *   confirmedPrefixes: AffixCandidate[], novelPrefixes: AffixCandidate[], unconfirmedPrefixes: string[],
 *   confirmedSuffixes: AffixCandidate[], novelSuffixes: AffixCandidate[], unconfirmedSuffixes: string[],
 *   matchRate: number,
 * }} SegmentationComparison
 */

/**
 * Buckets statistically salient candidates (above the branching/support
 * thresholds) against the hand-authored D2 grammar tables (grammar.data.js):
 * confirmed (salient + in grammar), novel (salient, not yet in grammar —
 * research leads), unconfirmed (in grammar, but not statistically salient).
 * Prefixes are compared against GRAMMAR_PREFIXES_DISPLAY's full surface-form
 * set (all documented D2 prefixes, incl. k-/sh-/she-/op-/of- — NOT the
 * mechanical-only PREFIX_STRIPPING subset used for greedy affix stripping
 * elsewhere), so prefixes and suffixes are checked against the same table tier.
 * Never mutates the grammar tables.
 * @param {AffixCandidate[]} candidates  from buildAffixCandidates()
 * @param {{ minBranchingFactor?: number, minSupport?: number }} [opts]
 * @returns {SegmentationComparison}
 */
export function compareToGrammar(candidates, opts = {}) {
	const { minBranchingFactor = 5, minSupport = 10 } = opts;

	const prefixSet = new Set(GRAMMAR_PREFIXES_DISPLAY.flatMap(p => p.surfaceForms));
	const suffixSet = new Set(GRAMMAR_SUFFIXES.map(s => s.eva.replace(/^-/, '')));

	const salient = candidates.filter(c => c.branchingFactor >= minBranchingFactor && c.support >= minSupport);
	const { prefixForms: salientPrefixList, suffixForms: salientSuffixList } = salientForms(candidates, { minBranchingFactor, minSupport });
	const salientPrefixForms = new Set(salientPrefixList);
	const salientSuffixForms = new Set(salientSuffixList);

	const confirmedPrefixes = salient.filter(c => c.position === 'prefix' && prefixSet.has(c.form));
	const novelPrefixes = salient.filter(c => c.position === 'prefix' && !prefixSet.has(c.form));
	const unconfirmedPrefixes = [...prefixSet].filter(p => !salientPrefixForms.has(p));

	const confirmedSuffixes = salient.filter(c => c.position === 'suffix' && suffixSet.has(c.form));
	const novelSuffixes = salient.filter(c => c.position === 'suffix' && !suffixSet.has(c.form));
	const unconfirmedSuffixes = [...suffixSet].filter(s => !salientSuffixForms.has(s));

	const totalGrammar = prefixSet.size + suffixSet.size;
	const totalConfirmed = confirmedPrefixes.length + confirmedSuffixes.length;
	const matchRate = totalGrammar ? totalConfirmed / totalGrammar : 0;

	return {
		confirmedPrefixes, novelPrefixes, unconfirmedPrefixes,
		confirmedSuffixes, novelSuffixes, unconfirmedSuffixes,
		matchRate,
	};
}
/**
 * Renders a SegmentationComparison as the "matchRate 100 %, 12/12 Präfixe + 9/9 Suffixe
 * …" fragment quoted in R65.notes (grammar-rules.data.js) — computed here instead of
 * hardcoded so the rule text can't drift from the live grammar-table size again (e.g.
 * when a suffix like -t is added to GRAMMAR_SUFFIXES).
 * @param {SegmentationComparison} comparison
 * @returns {string}
 */
export function formatSegmentationMatch(comparison) {
	const totalPrefixes = comparison.confirmedPrefixes.length + comparison.unconfirmedPrefixes.length;
	const totalSuffixes = comparison.confirmedSuffixes.length + comparison.unconfirmedSuffixes.length;
	const unconfirmedCount = comparison.unconfirmedPrefixes.length + comparison.unconfirmedSuffixes.length;
	const matchPct = Math.round(comparison.matchRate * 100);
	return `matchRate ${matchPct} %, ${comparison.confirmedPrefixes.length}/${totalPrefixes} Präfixe + ${comparison.confirmedSuffixes.length}/${totalSuffixes} Suffixe der Grammatiktabelle hypothesenfrei wiedergefunden, ${unconfirmedCount} unbestätigte Kandidaten`;
}

/** @type {ReturnType<typeof compareToGrammar> | null} */
let _defaultComparison = null;

/** Lazily-computed, memoized comparison of the default-params candidates with the affix table. */
export function getDefaultGrammarComparison() {
	const { numMerges, minBranchingFactor, minSupport } = DEFAULT_PARAMS;
	_defaultComparison ??= compareToGrammar(getSegmentationCandidates(numMerges), { minBranchingFactor, minSupport });
	return _defaultComparison;
}

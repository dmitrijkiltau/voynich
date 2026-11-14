/**
 * Shared, cached segmentation state (BPE training + default-params clustering result).
 * Backing both /api/segmentation (parametrized) and the lexicon-entry enrichment
 * (fixed default view), so neither retrains BPE independently — training is the
 * expensive step (see segmentation.utils.js).
 */

import { TOKEN_INDEX } from '$lib/components/sections/lexicon/lexicon.meta.js';
import {
	wordCountsFromTokenIndex, trainBPE, buildAffixCandidates, dominantBoundaryTags,
	compareToGrammar, salientForms, buildStemProfiles, filterSuffixDominantStems, clusterStems,
} from './segmentation.utils.js';
import { edgeStatsFromLines, corpusLines } from './edge-check.utils.js';
import { buildEdgeNormalization, applyNormalization } from './edge-normalize.utils.js';

const CACHE_MAX = 50;

export const wordCounts = wordCountsFromTokenIndex(TOKEN_INDEX);
// Per-word "positional role" tags (phrase/paragraph end, adjacency to a {plant}
// marker) — folded into stem context alongside prefix/suffix.
export const boundaryTags = dominantBoundaryTags(TOKEN_INDEX);

/** @type {{ counts: Map<string, number>, forms: number } | null} */
let _normalized = null;

/**
 * Word counts after the OP-A normalisation (edge-allograph forms merged into their
 * stems, see edge-normalize.utils.js) and the number of rewritten forms. Computed on
 * first use: it needs one corpus scan for the line positions.
 */
export function getNormalizedWordCounts() {
	if (!_normalized) {
		const normalization = buildEdgeNormalization(edgeStatsFromLines(corpusLines()));
		_normalized = { counts: applyNormalization(wordCounts, normalization), forms: normalization.size };
	}
	return _normalized;
}

/** @type {Map<string, ReturnType<typeof buildAffixCandidates>>} */
const trainingCache = new Map();

/**
 * Cached BPE training + affix-candidate extraction, keyed by numMerges and
 * whether the OP-A normalisation ran first.
 * @param {number} numMerges
 * @param {boolean} [normalize]
 */
export function getSegmentationCandidates(numMerges, normalize = false) {
	const key = `${numMerges}${normalize ? 'n' : ''}`;
	let candidates = trainingCache.get(key);
	if (!candidates) {
		const counts = normalize ? getNormalizedWordCounts().counts : wordCounts;
		const { segmented } = trainBPE(counts, numMerges);
		candidates = buildAffixCandidates(segmented, counts);
		trainingCache.set(key, candidates);
		if (trainingCache.size > CACHE_MAX) {
			const first = /** @type {string} */ (trainingCache.keys().next().value);
			trainingCache.delete(first);
		}
	}
	return candidates;
}

// Mirrors /api/segmentation's own query-param defaults — the "default view" used
// wherever a single, non-parametrized segmentation snapshot is needed (e.g. per
// lexicon-entry enrichment).
const DEFAULT_PARAMS = {
	numMerges: 250,
	minBranchingFactor: 5,
	minSupport: 10,
	minSimilarity: 0.3,
	minStemSupport: 15,
	suffixDominance: 0.8,
};

/** @type {{ comparison: ReturnType<typeof compareToGrammar>, clusters: ReturnType<typeof clusterStems> } | null} */
let _defaultResult = null;

/** Lazily-computed, memoized default-params segmentation snapshot (comparison + clusters). */
export function getDefaultSegmentationResult() {
	if (_defaultResult) return _defaultResult;

	const { numMerges, minBranchingFactor, minSupport, minSimilarity, minStemSupport, suffixDominance } = DEFAULT_PARAMS;
	const candidates = getSegmentationCandidates(numMerges);
	const comparison = compareToGrammar(candidates, { minBranchingFactor, minSupport });
	const forms = salientForms(candidates, { minBranchingFactor, minSupport });
	const rawProfiles = buildStemProfiles(wordCounts, forms.prefixForms, forms.suffixForms, 2, boundaryTags);
	const { stemProfiles } = filterSuffixDominantStems(rawProfiles, wordCounts, { threshold: suffixDominance });
	const clusters = clusterStems(stemProfiles, { minSimilarity, minStemSupport });

	_defaultResult = { comparison, clusters };
	return _defaultResult;
}

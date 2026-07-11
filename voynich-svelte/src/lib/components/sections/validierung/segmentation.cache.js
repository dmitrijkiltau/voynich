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

const CACHE_MAX = 50;

export const wordCounts = wordCountsFromTokenIndex(TOKEN_INDEX);
// Per-word "positional role" tags (phrase/paragraph end, adjacency to a {plant}
// marker) — folded into stem context alongside prefix/suffix.
export const boundaryTags = dominantBoundaryTags(TOKEN_INDEX);

/** @type {Map<number, ReturnType<typeof buildAffixCandidates>>} */
const trainingCache = new Map();

/**
 * Cached BPE training + affix-candidate extraction, keyed by numMerges.
 * @param {number} numMerges
 */
export function getSegmentationCandidates(numMerges) {
	let candidates = trainingCache.get(numMerges);
	if (!candidates) {
		const { segmented } = trainBPE(wordCounts, numMerges);
		candidates = buildAffixCandidates(segmented, wordCounts);
		trainingCache.set(numMerges, candidates);
		if (trainingCache.size > CACHE_MAX) {
			const first = /** @type {number} */ (trainingCache.keys().next().value);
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

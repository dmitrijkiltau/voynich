/**
 * Shared, cached segmentation state (BPE training + default-params clustering result).
 * Backing both /api/segmentation (parametrized) and the lexicon-entry enrichment
 * (fixed default view), so neither retrains BPE independently — training is the
 * expensive step (see segmentation.utils.js).
 */

import { TOKEN_INDEX, WORD_INDEX } from '$lib/components/sections/lexicon/lexicon.meta.js';
import { createRng, trainMarkov2, generateMarkov2Word } from '../home/gibberish.utils.js';
import { NAIBBE_SAMPLE } from './naibbe-sample.data.js';
import { RELEASE_RUN } from './validation.data.js';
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

/**
 * @typedef {{ id: 'voynich'|'markov'|'naibbe', size: number, candidates: ReturnType<typeof buildAffixCandidates> }} ControlCandidates
 */

/** @type {Map<number, ControlCandidates[]>} */
const controlCache = new Map();

/** @type {ReturnType<typeof trainMarkov2> | null} */
let _markov = null;

/**
 * Affix candidates of three equally sized token samples, trained and measured the
 * same way: a random draw from the manuscript, order-2 Markov text trained on the
 * corpus (meaningless, with its local glyph statistics) and Naibbe ciphertext of a
 * Latin plaintext. The sample size is the Naibbe sample's, the only one of fixed size.
 * Shows how many salient affix forms the pipeline finds in texts without a message.
 * @param {number} numMerges
 * @returns {ControlCandidates[]}
 */
export function getControlCandidates(numMerges) {
	const cached = controlCache.get(numMerges);
	if (cached) return cached;

	const size = NAIBBE_SAMPLE.length;
	const rng = createRng(RELEASE_RUN.seed);
	_markov ??= trainMarkov2(WORD_INDEX);

	// Token draw proportional to the corpus counts (cumulative table + binary search).
	const words = [...wordCounts.keys()];
	let total = 0;
	const cumulative = words.map((w) => (total += /** @type {number} */ (wordCounts.get(w))));
	const drawVoynich = () => {
		const r = rng() * total;
		let lo = 0, hi = cumulative.length - 1;
		while (lo < hi) {
			const mid = (lo + hi) >> 1;
			if (cumulative[mid] > r) hi = mid; else lo = mid + 1;
		}
		return words[lo];
	};

	/** @type {Record<ControlCandidates['id'], string[]>} */
	const samples = {
		voynich: Array.from({ length: size }, drawVoynich),
		markov: Array.from({ length: size }, () => generateMarkov2Word(/** @type {NonNullable<typeof _markov>} */ (_markov), rng)).filter(Boolean),
		naibbe: NAIBBE_SAMPLE,
	};

	const result = /** @type {ControlCandidates['id'][]} */ (['voynich', 'markov', 'naibbe']).map((id) => {
		/** @type {Map<string, number>} */
		const counts = new Map();
		for (const w of samples[id]) counts.set(w, (counts.get(w) ?? 0) + 1);
		const { segmented } = trainBPE(counts, numMerges);
		return { id, size: samples[id].length, candidates: buildAffixCandidates(segmented, counts) };
	});

	controlCache.set(numMerges, result);
	return result;
}

/** Total token count of the corpus word counts (scales the controls' support threshold). */
export const corpusTokenCount = [...wordCounts.values()].reduce((sum, n) => sum + n, 0);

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

/** @type {{ comparison: ReturnType<typeof compareToGrammar>, clusters: ReturnType<typeof clusterStems>, salientCount: number } | null} */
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

	const salientCount = candidates.filter((c) => c.branchingFactor >= minBranchingFactor && c.support >= minSupport).length;

	_defaultResult = { comparison, clusters, salientCount };
	return _defaultResult;
}

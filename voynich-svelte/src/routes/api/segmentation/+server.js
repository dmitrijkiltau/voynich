import { json } from '@sveltejs/kit';
import { TOKEN_INDEX } from '$lib/components/sections/lexicon/lexicon.meta.js';
import {
	wordCountsFromTokenIndex, trainBPE, buildAffixCandidates, compareToGrammar,
	salientForms, buildStemProfiles, filterSuffixDominantStems, clusterStems,
	dominantBoundaryTags,
} from '$lib/components/sections/validierung/segmentation.utils.js';
import { version } from '../../../../package.json';

const MIN_MERGES = 10;
const MAX_MERGES = 2000;
const DEFAULT_MERGES = 250;
const CACHE_MAX = 50;

const wordCounts = wordCountsFromTokenIndex(TOKEN_INDEX);
// Per-word "positional role" tags (phrase/paragraph end, adjacency to a {plant}
// marker) — same TOKEN_INDEX occurrence flags the frequencies API surfaces as
// phraseEnd/paragraphEnd/*Plant — folded into stem context alongside prefix/suffix.
const boundaryTags = dominantBoundaryTags(TOKEN_INDEX);

// Only the BPE-training step (the expensive part) is cached, keyed by numMerges —
// the grammar comparison and stem clustering are cheap re-derivations from the
// cached candidates, mirroring the client-side split in SegmentationSection.svelte
// (sessionStorage caches the trained result, thresholds re-derive reactively).
/** @type {Map<number, ReturnType<typeof buildAffixCandidates>>} */
const trainingCache = new Map();

/** @param {number} numMerges */
function getCandidates(numMerges) {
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

/** @param {import('$lib/components/sections/validierung/segmentation.utils.js').AffixCandidate} a
 *  @param {import('$lib/components/sections/validierung/segmentation.utils.js').AffixCandidate} b */
function sortByBranching(a, b) {
	return b.branchingFactor - a.branchingFactor || b.support - a.support;
}

/**
 * @param {URL} url
 * @returns {{ numMerges: number, minBranchingFactor: number, minSupport: number, minSimilarity: number, minStemSupport: number, excludeSuffixDominant: boolean, suffixDominance: number, detail: boolean } | Response}
 */
function parseParams(url) {
	const numMergesParam = url.searchParams.get('numMerges');
	let numMerges = DEFAULT_MERGES;
	if (numMergesParam !== null) {
		numMerges = parseInt(numMergesParam, 10);
		if (isNaN(numMerges) || numMerges < MIN_MERGES || numMerges > MAX_MERGES) {
			return json(
				{ error: `numMerges must be between ${MIN_MERGES} and ${MAX_MERGES}` },
				{ status: 400 },
			);
		}
	}

	const minBranchingFactor = Math.max(1, parseInt(url.searchParams.get('minBranchingFactor') ?? '5', 10) || 5);
	const minSupport = Math.max(1, parseInt(url.searchParams.get('minSupport') ?? '10', 10) || 10);
	const minSimilarity = Math.min(1, Math.max(0.05, parseFloat(url.searchParams.get('minSimilarity') ?? '0.3') || 0.3));
	const minStemSupport = Math.max(1, parseInt(url.searchParams.get('minStemSupport') ?? '15', 10) || 15);
	// Suffix-Dominanz-Vorfilter (v9.7.7 Section-C-Test 1; v9.7.9 audit Abschnitt C):
	// excludes suffix-dominant units (e.g. dy, ol, ey) from stem clustering by default.
	const excludeSuffixDominant = url.searchParams.get('excludeSuffixDominant') !== 'false';
	const suffixDominance = Math.min(1, Math.max(0, parseFloat(url.searchParams.get('suffixDominance') ?? '0.8') || 0.8));
	const detail = url.searchParams.get('detail') === 'true';

	return { numMerges, minBranchingFactor, minSupport, minSimilarity, minStemSupport, excludeSuffixDominant, suffixDominance, detail };
}

export function GET({ url }) {
	const parsed = parseParams(url);
	if (parsed instanceof Response) return parsed;
	const {
		numMerges, minBranchingFactor, minSupport, minSimilarity, minStemSupport,
		excludeSuffixDominant, suffixDominance, detail,
	} = parsed;

	const candidates = getCandidates(numMerges);
	const cmp = compareToGrammar(candidates, { minBranchingFactor, minSupport });
	const forms = salientForms(candidates, { minBranchingFactor, minSupport });
	const rawProfiles = buildStemProfiles(wordCounts, forms.prefixForms, forms.suffixForms, 2, boundaryTags);
	const { stemProfiles, suffixCandidates } = excludeSuffixDominant
		? filterSuffixDominantStems(rawProfiles, wordCounts, { threshold: suffixDominance })
		: { stemProfiles: rawProfiles, suffixCandidates: /** @type {string[]} */ ([]) };
	const clusters = clusterStems(stemProfiles, { minSimilarity, minStemSupport });

	return json({
		version,
		meta: {
			numMerges, minBranchingFactor, minSupport, minSimilarity, minStemSupport,
			excludeSuffixDominant, suffixDominance,
			wordCount: wordCounts.size,
			suffixCandidateCount: suffixCandidates.length,
			suffixCandidates: detail ? suffixCandidates.sort() : undefined,
		},
		comparison: {
			matchRate: cmp.matchRate,
			confirmedPrefixes: [...cmp.confirmedPrefixes].sort(sortByBranching),
			confirmedSuffixes: [...cmp.confirmedSuffixes].sort(sortByBranching),
			unconfirmedPrefixes: cmp.unconfirmedPrefixes,
			unconfirmedSuffixes: cmp.unconfirmedSuffixes,
			// "novel" can run into the hundreds — counts always included, full
			// lists only on request (detail=true) to keep the default payload small.
			novelPrefixCount: cmp.novelPrefixes.length,
			novelSuffixCount: cmp.novelSuffixes.length,
			novelPrefixes: detail ? [...cmp.novelPrefixes].sort(sortByBranching) : undefined,
			novelSuffixes: detail ? [...cmp.novelSuffixes].sort(sortByBranching) : undefined,
		},
		clusters: clusters.map(c => ({
			stems: c.stems,
			totalSupport: c.totalSupport,
			sharedPrefixes: c.sharedPrefixes,
			sharedSuffixes: c.sharedSuffixes,
			sharedBoundaryTags: c.sharedBoundaryTags,
			exampleWords: c.exampleWords,
		})),
	}, {
		headers: { 'Access-Control-Allow-Origin': '*' },
	});
}

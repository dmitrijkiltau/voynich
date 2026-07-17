import { json } from '@sveltejs/kit';
import { LEXICON } from '$lib';
import { TOKEN_INDEX } from '$lib/components/sections/lexicon/lexicon.meta.js';
import { RULES } from '$lib/components/sections/grammar/grammar-rules.data.js';
import { createRng } from '$lib/components/sections/home/gibberish.utils.js';
import { buildSamplePool, seededSample, scoreSampledTokens, op5Verdict } from '$lib/components/sections/validierung/cut.utils.js';
import { runGenerativeCutProtocol } from '$lib/components/sections/validierung/cut-generative.utils.js';
import { version } from '../../../../package.json';

const MIN_SAMPLE = 50;
const MAX_SAMPLE = 1000;
const DEFAULT_SAMPLE = 300;
const CACHE_MAX = 50;

/** @type {Map<string, { phase1: import('$lib/components/sections/validierung/cut.utils.js').CutProtocolResult, phase2: import('$lib/components/sections/validierung/cut-generative.utils.js').GenerativeCutProtocolResult }>} */
const cache = new Map();

/** @param {number} seed @param {number} sampleSize @param {boolean} perToken */
function buildResponse(seed, sampleSize, perToken) {
	const cacheKey = `${seed}-${sampleSize}`;
	let cached = cache.get(cacheKey);

	if (!cached) {
		const rng = createRng(seed);
		const pool = buildSamplePool(TOKEN_INDEX);
		const sampled = seededSample(pool, sampleSize, rng);

		const phase1 = scoreSampledTokens(sampled, LEXICON);
		const phase2 = runGenerativeCutProtocol(sampled, RULES);

		cached = { phase1, phase2 };
		cache.set(cacheKey, cached);
		if (cache.size > CACHE_MAX) {
			const first = /** @type {string} */ (cache.keys().next().value);
			cache.delete(first);
		}
	}

	const { phase1, phase2 } = cached;

	return {
		version,
		meta: {
			seed,
			sampleSize: phase1.sampleSize,
			distinctTypeCount: phase1.distinctTypeCount,
			date: new Date().toISOString().slice(0, 10),
		},
		phase1: {
			topGapMedian: phase1.topGapMedian,
			top1Quote: phase1.top1Quote,
			ambiguityIndex: phase1.ambiguityIndex,
			sampleSize: phase1.sampleSize,
			distinctTypeCount: phase1.distinctTypeCount,
			hotspotRules: phase1.hotspotRules,
			verdict: op5Verdict(phase1.topGapMedian, phase1.sampleSize),
			perToken: perToken ? phase1.perToken : [],
		},
		phase2: {
			rejectRate: phase2.rejectRate,
			r41RejectCount: phase2.r41RejectCount,
			r65RejectCount: phase2.r65RejectCount,
			meanBranchCount: phase2.meanBranchCount,
			tokensWithBranching: phase2.tokensWithBranching,
			truncatedCount: phase2.truncatedCount,
			coverage: phase2.coverage,
			perToken: perToken ? phase2.perToken : [],
		},
	};
}

/**
 * @param {URL} url
 * @returns {{ sampleSize: number, seed: number, perToken: boolean } | Response}
 */
function parseParams(url) {
	const sampleSizeParam = url.searchParams.get('sampleSize');
	let sampleSize = DEFAULT_SAMPLE;
	if (sampleSizeParam !== null) {
		sampleSize = parseInt(sampleSizeParam, 10);
		if (isNaN(sampleSize) || sampleSize < MIN_SAMPLE || sampleSize > MAX_SAMPLE) {
			return json(
				{ error: `sampleSize must be between ${MIN_SAMPLE} and ${MAX_SAMPLE}` },
				{ status: 400 },
			);
		}
	}

	const seedParam = url.searchParams.get('seed');
	let seed;
	if (seedParam !== null) {
		seed = parseInt(seedParam, 10);
		if (isNaN(seed)) {
			return json({ error: 'seed must be a number' }, { status: 400 });
		}
	} else {
		seed = Date.now();
	}

	const perToken = url.searchParams.get('perToken') !== 'false';
	return { sampleSize, seed, perToken };
}

export function GET({ url }) {
	const parsed = parseParams(url);
	if (parsed instanceof Response) return parsed;

	const { sampleSize, seed, perToken } = parsed;
	const body = buildResponse(seed, sampleSize, perToken);
	return json(body, {
		headers: { 'Access-Control-Allow-Origin': '*' },
	});
}

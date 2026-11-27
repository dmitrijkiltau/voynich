import { json } from '@sveltejs/kit';
import { LEXICON } from '$lib/components/sections/archive/model.js';
import { createRng, generateHapax } from '$lib/components/sections/validierung/random-text.utils.js';
import { analyzeWord, computeRunStats, computeGraphemeEntropy, computeConditionalEntropy, computeWordEntropy } from '$lib/components/sections/archive/gibberish.utils.js';
import { version } from '../../../../../package.json';

const MIN_WORDS = 10;
const MAX_WORDS = 500;
const CACHE_MAX = 50;

/** @type {Map<string, any>} */
const cache = new Map();

/** @param {number} seed @param {number} wordCount @param {boolean} perWord */
function buildResponse(seed, wordCount, perWord) {
	const cacheKey = `${seed}-${wordCount}`;
	let cached = cache.get(cacheKey);

	if (!cached) {
		const rng = createRng(seed);
		const evaSet = new Set(LEXICON.map(e => e.eva));
		const words = Array.from({ length: wordCount }, () => analyzeWord(generateHapax(evaSet, rng), LEXICON));
		const rawStrings = words.map(r => r.word);
		const stats = computeRunStats(words);
		const { H: graphH } = computeGraphemeEntropy(rawStrings);
		const { H: graphH2 } = computeConditionalEntropy(rawStrings);
		const { H: wordH } = computeWordEntropy(rawStrings);

		cached = { stats: { ...stats, graphH, graphH2, wordH }, words };
		cache.set(cacheKey, cached);
		if (cache.size > CACHE_MAX) {
			const first = /** @type {string} */ (cache.keys().next().value);
			cache.delete(first);
		}
	}

	const { stats, words } = cached;

	return {
		version,
		meta: { seed, wordCount },
		run: {
			fpRate: stats.fpRate,
			total: stats.total,
			lexhits: stats.lexhits,
			passed: stats.passed,
			capped: stats.capped,
			invalid: stats.invalid,
			d1count: stats.d1count,
			d2count: stats.d2count,
			graphH: stats.graphH,
			graphH2: stats.graphH2,
			wordH: stats.wordH,
			words: perWord ? words : words.map((/** @type {{ word: string }} */ w) => w.word),
		},
	};
}

/** @param {URL} url @returns {{ wordCount: number, seed: number, perWord: boolean } | Response} */
function parseParams(url) {
	const wordCountParam = url.searchParams.get('wordCount');
	let wordCount = 50;
	if (wordCountParam !== null) {
		wordCount = parseInt(wordCountParam, 10);
		if (isNaN(wordCount) || wordCount < MIN_WORDS || wordCount > MAX_WORDS) {
			return json({ error: `wordCount must be between ${MIN_WORDS} and ${MAX_WORDS}` }, { status: 400 });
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

	const perWord = url.searchParams.get('perWord') !== 'false';
	return { wordCount, seed, perWord };
}

export function GET({ url }) {
	const parsed = parseParams(url);
	if (parsed instanceof Response) return parsed;

	const { wordCount, seed, perWord } = parsed;
	const body = buildResponse(seed, wordCount, perWord);
	return json(body, {
		headers: { 'Access-Control-Allow-Origin': '*' },
	});
}

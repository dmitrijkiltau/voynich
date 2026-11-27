import { json } from '@sveltejs/kit';
import { LEXICON } from '$lib/components/sections/archive/model.js';
import { runProtocol, runControlProtocols, analyzeWord } from '$lib/components/sections/archive/gibberish.utils.js';
import { WORD_INDEX } from '$lib/token-index.js';
import { NAIBBE_SAMPLE } from '$lib/components/sections/validierung/naibbe-sample.data.js';
import { version } from '../../../../../package.json';

const MIN_WORDS = 10;
const MAX_WORDS = 500;
const MIN_RUNS = 1;
const MAX_RUNS = 100;
const CACHE_MAX = 50;

/** @type {Map<string, any>} */
const cache = new Map();

/** @param {number} seed @param {number} wordCount @param {number} runCount @param {boolean} perWord */
function buildResponse(seed, wordCount, runCount, perWord) {
	const cacheKey = `${seed}-${wordCount}-${runCount}`;
	let result = cache.get(cacheKey);

	if (!result) {
		result = {
			...runProtocol(LEXICON, wordCount, runCount, seed),
			controls: runControlProtocols(LEXICON, WORD_INDEX, NAIBBE_SAMPLE, wordCount, runCount, seed),
		};
		cache.set(cacheKey, result);
		if (cache.size > CACHE_MAX) {
			const first = /** @type {string} */ (cache.keys().next().value);
			cache.delete(first);
		}
	}

	const { runs, mean, sd, min, max, meanGraphH, meanGraphH2, meanGraphH_raw, meanWordH, genValidation, controls } = result;
	/** @param {{ mean: number, sd: number, min: number, max: number, rates: number[], lexiconShare: number }} c */
	const control = (c) => ({ fpRate: +c.mean.toFixed(1), sd: +c.sd.toFixed(1), min: c.min, max: c.max, lexiconShare: +c.lexiconShare.toFixed(1), rates: c.rates });

	return {
		version,
		meta: { seed, wordCount, runCount },
		protocol: {
			mean: +mean.toFixed(1),
			sd: +sd.toFixed(1),
			min,
			max,
			meanGraphH,
			meanGraphH2,
			meanGraphH_raw,
			meanWordH,
			genValidation,
			controls: {
				markov: control(controls.markov),
				naibbe: control(controls.naibbe),
				generatorLexiconShare: +controls.generatorLexiconShare.toFixed(1),
			},
			runs: runs.map((/** @type {{ run: number, fpRate: number, total: number, lexhits: number, passed: number, capped: number, invalid: number, d1count: number, d2count: number, graphH: number, graphH2: number, wordH: number, graphH_raw: number, words: string[] }} */ r) => ({
				run: r.run,
				fpRate: r.fpRate,
				total: r.total,
				lexhits: r.lexhits,
				passed: r.passed,
				capped: r.capped,
				invalid: r.invalid,
				d1count: r.d1count,
				d2count: r.d2count,
				graphH: r.graphH,
				graphH2: r.graphH2,
				wordH: r.wordH,
				graphH_raw: r.graphH_raw,
				words: perWord ? r.words.map((/** @type {string} */ w) => analyzeWord(w, LEXICON)) : r.words,
			})),
		},
	};
}

/** @param {URL} url @returns {{ wordCount: number, runCount: number, seed: number, perWord: boolean } | Response} */
function parseParams(url) {
	const wordCountParam = url.searchParams.get('wordCount');
	let wordCount = 50;
	if (wordCountParam !== null) {
		wordCount = parseInt(wordCountParam, 10);
		if (isNaN(wordCount) || wordCount < MIN_WORDS || wordCount > MAX_WORDS) {
			return json({ error: `wordCount must be between ${MIN_WORDS} and ${MAX_WORDS}` }, { status: 400 });
		}
	}

	const runCountParam = url.searchParams.get('runCount');
	let runCount = 10;
	if (runCountParam !== null) {
		runCount = parseInt(runCountParam, 10);
		if (isNaN(runCount) || runCount < MIN_RUNS || runCount > MAX_RUNS) {
			return json({ error: `runCount must be between ${MIN_RUNS} and ${MAX_RUNS}` }, { status: 400 });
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

	const perWord = url.searchParams.get('perWord') === 'true';
	return { wordCount, runCount, seed, perWord };
}

export function GET({ url }) {
	const parsed = parseParams(url);
	if (parsed instanceof Response) return parsed;

	const { wordCount, runCount, seed, perWord } = parsed;
	const body = buildResponse(seed, wordCount, runCount, perWord);
	return json(body, {
		headers: { 'Access-Control-Allow-Origin': '*' },
	});
}

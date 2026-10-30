import { json } from '@sveltejs/kit';
import { FOLIO_LANG } from '$lib/components/sections/lexicon/lexicon.meta.js';
import { createRng, generateWord } from '$lib/components/sections/home/gibberish.utils.js';
import { FIT_MAX_RANK, zipfStats } from '$lib/components/sections/validierung/zipf.utils.js';
import { ZIPF_REFERENCE, SOURCE_KEYS } from '$lib/components/sections/validierung/zipf.data.js';
import { corpusSources } from '$lib/components/sections/validierung/corpora.data.js';
import { deriveParagraphInfo } from '$lib/eva-utils.js';
import { version } from '../../../../package.json';

const _folioModules = /** @type {Record<string, any>} */ (
	import.meta.glob('../../../lib/folios/*.json', { eager: true })
);

/** Number of most frequent words returned per Voynich series (hover labels). */
const TOP_WORDS = 25;

/** Every consensus token of the corpus, with the Currier language of its folio. */
const TOKENS = /** @type {{ word: string, lang: 'A' | 'B' | null }[]} */ ([]);

for (const mod of Object.values(_folioModules)) {
	const data = /** @type {any} */ (mod.default ?? mod);
	const paragraphs = /** @type {Record<string, Record<string, string>> | undefined} */ (data?.transcriptions?.paragraphs);
	if (!paragraphs) continue;
	const lang = FOLIO_LANG[data.folio] ?? null;

	for (const [para, variants] of Object.entries(paragraphs)) {
		for (const tok of deriveParagraphInfo(para, variants).tokens) {
			if (tok.word) TOKENS.push({ word: tok.word, lang });
		}
	}
}

/** Seed of the size-matched Currier-B sample — fixed, so the series is stable across requests. */
const MATCH_SEED = 1;

/**
 * Random token sample without replacement (partial Fisher–Yates).
 * @param {string[]} words
 * @param {number} n
 * @param {number} seed
 */
function sampleTokens(words, n, seed) {
	const pool = [...words];
	const rng = createRng(seed);
	for (let i = 0; i < n; i++) {
		const j = i + Math.floor(rng() * (pool.length - i));
		[pool[i], pool[j]] = [pool[j], pool[i]];
	}
	return pool.slice(0, n);
}

const WORDS_A = TOKENS.filter((t) => t.lang === 'A').map((t) => t.word);
const WORDS_B = TOKENS.filter((t) => t.lang === 'B').map((t) => t.word);

// The corpus is static per build, so the Voynich series are computed once.
// α, type count and hapax share depend strongly on corpus size, so Currier B
// (about twice as large as A) is also given as a sample of A's size.
const VOYNICH = {
	voynich: zipfStats(TOKENS.map((t) => t.word), TOP_WORDS),
	voynichA: zipfStats(WORDS_A, TOP_WORDS),
	voynichB: zipfStats(WORDS_B, TOP_WORDS),
	voynichBMatched: zipfStats(sampleTokens(WORDS_B, Math.min(WORDS_A.length, WORDS_B.length), MATCH_SEED)),
};

/** @type {Map<number, ReturnType<typeof zipfStats>>} */
const CONTROL_CACHE = new Map();

/**
 * Control series: as many independent pseudo-words from the site's own Markov
 * generator (gibberish.utils.js) as the corpus has tokens — a memoryless source
 * with Voynich-like glyph statistics.
 * @param {number} seed
 */
function controlSeries(seed) {
	let stats = CONTROL_CACHE.get(seed);
	if (!stats) {
		const rng = createRng(seed);
		stats = zipfStats(Array.from({ length: TOKENS.length }, () => generateWord(rng)));
		if (CONTROL_CACHE.size > 20) CONTROL_CACHE.clear();
		CONTROL_CACHE.set(seed, stats);
	}
	return stats;
}

export function GET({ url }) {
	const seed = parseInt(url.searchParams.get('seed') ?? '1', 10);
	if (!Number.isFinite(seed)) {
		return json({ error: 'seed must be an integer.' }, {
			status: 400, headers: { 'Access-Control-Allow-Origin': '*' },
		});
	}

	return json({
		version,
		params: { seed },
		meta: { fitMaxRank: FIT_MAX_RANK, matchSeed: MATCH_SEED },
		series: { ...VOYNICH, control: controlSeries(seed) },
		reference: ZIPF_REFERENCE,
		sources: corpusSources(SOURCE_KEYS, 'en'),
		toolkit: { downloadUrl: `${url.origin}/downloads/zipf-validation.zip`, scripts: ['zipf_reference.py', 'fetch_wlc.py', 'fetch_mishnah.py', 'fetch_italian.py', 'fetch_latin.py', 'fetch_extra.py', 'reference_texts.py'] },
	}, {
		headers: { 'Access-Control-Allow-Origin': '*' },
	});
}

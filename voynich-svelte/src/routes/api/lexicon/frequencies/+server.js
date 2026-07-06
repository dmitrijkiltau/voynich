import { json } from '@sveltejs/kit';
import { TOKEN_INDEX } from '$lib/components/sections/lexicon/lexicon.meta.js';
import { deriveParagraphInfo } from '$lib/eva-utils.js';
import { version } from '../../../../../package.json';

const _folioModules = /** @type {Record<string, any>} */ (
	import.meta.glob('../../../../lib/folios/*.json', { eager: true })
);

/**
 * @param {string | null} raw
 * @param {number} def
 * @returns {number}
 */
function parseMin(raw, def) {
	const v = parseInt(raw ?? String(def), 10);
	return Number.isFinite(v) ? Math.max(0, v) : def;
}

/**
 * @param {Array<{ item: string }>} entries
 * @param {string} sort
 * @param {string} order
 * @returns {Array<{ item: string }>}
 */
function sortEntries(entries, sort, order) {
	const dir = order === 'asc' ? 1 : -1;
		return entries.sort((a, b) => {
		const aVal = /** @type {any} */ (a)[sort];
		const bVal = /** @type {any} */ (b)[sort];
		if (typeof aVal === 'number' && typeof bVal === 'number') {
			return (aVal - bVal) * dir || a.item.localeCompare(b.item);
		}
		return (String(aVal)?.localeCompare(String(bVal)) ?? 0) * dir || a.item.localeCompare(b.item);
	});
}

// ── Word frequency index ──────────────────────────────────────────────────────
// Computed once at module load (mirrors NGRAM_INDEX below) — wordFrequencies()
// used to re-scan and re-parse every folio JSON on every request, even though
// FrequencyPanel.svelte refetches this endpoint on every filter change.

/** @type {Record<string, { count: number, folios: Set<string>, prefix: number, suffix: number }>} */
const WORD_INDEX = {};

for (const mod of Object.values(_folioModules)) {
	const data = /** @type {any} */ (mod.default ?? mod);
	const paragraphs = /** @type {Record<string, Record<string, string>> | undefined} */ (data?.transcriptions?.paragraphs);
	if (!paragraphs) continue;
	const folio = /** @type {string} */ (data.folio);

	for (const [para, variants] of Object.entries(paragraphs)) {
		const info = deriveParagraphInfo(para, variants);
		if (!info.tokens.length) continue;

		const firstWord = info.tokens[0].word;
		const lastWord = info.tokens[info.tokens.length - 1].word;

		const seen = new Set();
		for (let i = 0; i < info.tokens.length; i++) {
			const tok = info.tokens[i];
			if (seen.has(tok.word)) continue;
			seen.add(tok.word);

			const entry = (WORD_INDEX[tok.word] ??= { count: 0, folios: new Set(), prefix: 0, suffix: 0 });
			entry.count++;
			entry.folios.add(folio);
			if (tok.word === firstWord) entry.prefix++;
			if (tok.word === lastWord) entry.suffix++;
		}
	}
}

/**
 * Filter/sort the precomputed word-frequency index (paragraph-start/-end counts
 * are "prefix"/"suffix").
 * @param {number} min
 * @param {number} limit
 * @param {number} maxLength
 * @param {number} minPrefix
 * @param {number} minSuffix
 * @param {string} search
 * @param {string} sort
 * @param {string} order
 * @returns {{ item: string, count: number, prefix: number, suffix: number, folioCount: number }[]}
 */
function wordFrequencies(min, limit, maxLength, minPrefix, minSuffix, search, sort, order) {
	const results = Object.entries(WORD_INDEX)
		.map(([item, f]) => ({ item, count: f.count, prefix: f.prefix, suffix: f.suffix, folioCount: f.folios.size }))
		.filter(e => e.count >= min && e.item.length <= maxLength && e.prefix >= minPrefix && e.suffix >= minSuffix)
		.filter(e => !search || e.item.includes(search));

	return /** @type {any} */ (sortEntries(results, sort, order)).slice(0, limit);
}

// ── Letter-combination index ─────────────────────────────────────────────────
// "Buchstaben" unifies single letters, bigrams, trigrams, … into one frequency
// table keyed by lettercombination length, computed once at module load.

/** @type {Record<string, { total: number, prefix: number, suffix: number, word: number, length: number }>} */
const NGRAM_INDEX = {};
let LONGEST_WORD_LENGTH = 0;

for (const [word, occurrences] of Object.entries(TOKEN_INDEX)) {
	const weight = occurrences.length;
	LONGEST_WORD_LENGTH = Math.max(LONGEST_WORD_LENGTH, word.length);

	for (let n = 1; n <= word.length; n++) {
		const seen = new Set();
		for (let i = 0; i <= word.length - n; i++) {
			const gram = word.slice(i, i + n);
			if (n > 1 && seen.has(gram)) continue;
			seen.add(gram);

			const entry = (NGRAM_INDEX[gram] ??= { total: 0, prefix: 0, suffix: 0, word: 0, length: n });
			entry.total += weight;
			if (i === 0) entry.prefix += weight;
			if (i === word.length - n) entry.suffix += weight;
		}
	}

	const entry = (NGRAM_INDEX[word] ??= { total: 0, prefix: 0, suffix: 0, word: 0, length: word.length });
	entry.word += weight;
}

// Longest lettercombination length that still has at least two distinct entries —
// the ceiling for the "min length" filter, so it can't be pushed past the point
// where there's nothing left to compare.
const _lengthCounts = /** @type {Record<number, number>} */ ({});
for (const gram of Object.keys(NGRAM_INDEX)) {
	_lengthCounts[gram.length] = (_lengthCounts[gram.length] ?? 0) + 1;
}
let MAX_USEFUL_NGRAM_LENGTH = 1;
for (const [len, count] of Object.entries(_lengthCounts)) {
	if (count >= 2) MAX_USEFUL_NGRAM_LENGTH = Math.max(MAX_USEFUL_NGRAM_LENGTH, Number(len));
}

/**
 * Filter/sort the precomputed letter-combination index.
 * @param {number} min
 * @param {number} limit
 * @param {number} length
 * @param {number} minPrefix
 * @param {number} minSuffix
 * @param {number} minWord
 * @param {string} search
 * @param {string} sort
 * @param {string} order
 * @returns {{ item: string, total: number, prefix: number, suffix: number, word: number, length: number }[]}
 */
function ngramFrequencies(min, limit, length, minPrefix, minSuffix, minWord, search, sort, order) {
	const results = Object.entries(NGRAM_INDEX)
		.map(([item, counts]) => ({ item, ...counts }))
		.filter(e => e.total >= min && e.length === length && e.prefix >= minPrefix && e.suffix >= minSuffix && e.word >= minWord)
		.filter(e => !search || e.item.includes(search));

	return /** @type {any} */ (sortEntries(results, sort, order)).slice(0, limit);
}

export function GET({ url }) {
	const type = url.searchParams.get('type') || 'words';
	if (!['words', 'letters'].includes(type)) {
		return json({ error: `Unknown type "${type}". Use words or letters.` }, {
			status: 400, headers: { 'Access-Control-Allow-Origin': '*' },
		});
	}

	const min = parseMin(url.searchParams.get('min'), 1);
	const limit = Math.max(1, Math.min(10000, parseInt(url.searchParams.get('limit') ?? '1000', 10) || 1000));
	const maxLength = parseMin(url.searchParams.get('maxLength'), LONGEST_WORD_LENGTH);
	const length = parseMin(url.searchParams.get('length'), 1);
	const minPrefix = parseMin(url.searchParams.get('minPrefix'), 0);
	const minSuffix = parseMin(url.searchParams.get('minSuffix'), 0);
	const minWord = parseMin(url.searchParams.get('minWord'), 0);
	const search = url.searchParams.get('search') ?? '';
	let sort = url.searchParams.get('sort') || (type === 'words' ? 'count' : 'total');
	const order = url.searchParams.get('order') || 'desc';

	const SORTABLE = type === 'words'
		? ['item', 'count', 'prefix', 'suffix', 'folioCount']
		: ['item', 'total', 'prefix', 'suffix', 'word'];

	if (!SORTABLE.includes(sort)) sort = SORTABLE[1];

	const data = type === 'words'
		? wordFrequencies(min, limit, maxLength, minPrefix, minSuffix, search, sort, order)
		: ngramFrequencies(min, limit, length, minPrefix, minSuffix, minWord, search, sort, order);

	return json({
		version, type, total: data.length,
		params: { min, limit, maxLength, length, minPrefix, minSuffix, minWord, search, sort, order },
		meta: { longestWordLength: LONGEST_WORD_LENGTH, maxUsefulNgramLength: MAX_USEFUL_NGRAM_LENGTH },
		data,
	}, {
		headers: { 'Access-Control-Allow-Origin': '*' },
	});
}

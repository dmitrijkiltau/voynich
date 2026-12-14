/**
 * Seeded random numbers, the glyph tokenizer and the meaningless-text generators used by
 * the validation checks as controls. Independent of any reading model. The Python audit
 * tools reproduce createRng() bit by bit.
 */

// ── Markov transition matrix for EVA structures ───────────────

/** Start probabilities for word-initial graphemes (outermost morphological layer).
 * @type {[string,number][]} 
 */
export const STARTS = [
	['d', 14], ['ch', 9], ['k', 8], ['o', 10], ['qo', 5], ['sh', 7], ['s', 4],
	['t', 4],  ['y', 5],  ['l', 5], ['c', 3],  ['p', 2],  ['f', 1],  ['r', 2],
];

/** Fallback pool for mid-word graphemes (used when no transition entry is found).
 * @type {[string,number][]} 
 */
export const MIDDLES = [
	['a', 7],  ['ai', 6], ['aiin', 8], ['o', 8],  ['or', 4],  ['al', 4],  ['ol', 3],
	['ch', 5], ['sh', 3], ['k', 4],    ['e', 4],  ['ee', 3],  ['dy', 4],  ['ky', 3],
	['r', 4],  ['l', 4],  ['n', 3],    ['d', 3],  ['s', 2],   ['chy', 3], ['m', 2],
];

/** Probabilities for typical Voynich word endings.
 * @type {[string,number][]} 
 */
export const ENDINGS = [
	['y', 18], ['n', 7], ['r', 6], ['aiin', 12], ['m', 5], ['l', 5],
	['dy', 7], ['in', 4], ['or', 4], ['ol', 3],   ['al', 3],
];

/**
 * Bigram transition matrix for Hebrew-phonographic EVA generation.
 * Encodes which grapheme Y follows grapheme X, producing realistic
 * consonant roots and vowel structures (CV syllable patterns).
 *
 * Design rules applied:
 *   - Consonants transition to vowel helpers or soft bridges (CV syllables).
 *   - Vowel helpers / diphthongs transition to consonants or affixes.
 *   - 'ai' → consonants only (never 'i', which would produce pathological 'aii...' chains).
 *   - 'dy/ky/chy' → vowels only (no 'y'; these graphemes already carry an implicit y-close).
 *
 * @type {Record<string, [string, number][]>}
 */
export const TRANSITIONS = {
	// Consonants → prefer vowel helpers or soft transitions (CV syllables)
	'd':  [['a', 30], ['ai', 20], ['e', 15], ['o', 15], ['y', 10], ['or', 10]],
	'ch': [['a', 35], ['ai', 25], ['e', 15], ['o', 15], ['y', 10]],
	'k':  [['a', 30], ['ai', 20], ['e', 20], ['o', 15], ['y', 15]],
	'sh': [['a', 30], ['ai', 20], ['e', 15], ['o', 15], ['y', 10], ['or', 10]],
	's':  [['a', 35], ['ai', 20], ['e', 15], ['o', 15], ['y', 15]],
	't':  [['a', 25], ['ai', 20], ['e', 15], ['o', 15], ['y', 15], ['or', 10]],
	'y':  [['k', 30], ['ch', 25], ['s', 15], ['t', 15], ['d', 15]],
	'l':  [['c', 20], ['k', 20],  ['ch', 20], ['o', 15], ['a', 15], ['e', 10]],
	'c':  [['h', 45], ['a', 20],  ['o', 20], ['e', 15]],
	'p':  [['a', 30], ['o', 30],  ['chy', 20], ['e', 20]],
	'f':  [['a', 35], ['o', 25],  ['e', 20], ['y', 20]],
	'r':  [['a', 30], ['ai', 20], ['e', 20], ['o', 20], ['y', 10]],
	'v':  [['a', 30], ['e', 30],  ['o', 20], ['y', 20]],

	// Vowel helpers / diphthongs → transition to consonants or affixes
	'a':    [['r', 20], ['l', 20], ['n', 15], ['d', 15], ['m', 15], ['y', 15]],
	// 'ai' → consonants only; never 'i' (avoids pathological 'aii...' chains)
	'ai':   [['n', 30], ['r', 20], ['l', 20], ['d', 15], ['m', 15]],
	'aiin': [['y', 30], ['d', 20], ['r', 20], ['m', 15], ['l', 15]],
	'e':    [['e', 40], ['r', 15], ['l', 15], ['n', 10], ['d', 10], ['dy', 10]],
	'ee':   [['d', 25], ['y', 25], ['r', 20], ['l', 15], ['ch', 15]],
	'o':    [['r', 25], ['l', 25], ['k', 15], ['ch', 15], ['d', 10], ['s', 10]],
	'or':   [['a', 30], ['o', 20], ['y', 25], ['d', 15], ['l', 10]],
	'al':   [['a', 25], ['o', 25], ['y', 20], ['d', 15], ['m', 15]],
	'ol':   [['a', 25], ['o', 25], ['y', 20], ['d', 15], ['m', 15]],

	// Grammatical suffixes → 'dy/ky/chy' carry an implicit y-close; never transition to 'y'
	'dy':   [['a', 35], ['o', 35], ['e', 30]],
	'ky':   [['a', 35], ['o', 35], ['e', 30]],
	'chy':  [['a', 35], ['o', 35], ['e', 30]],
	'm':    [['y', 35], ['a', 25], ['e', 20], ['o', 20]],
	'n':    [['y', 35], ['a', 25], ['e', 20], ['o', 20]],
	'h':    [['y', 35], ['a', 25], ['e', 20], ['o', 20]],

	// Complex grapheme clusters
	'qo':   [['k', 35], ['ch', 25], ['l', 15], ['d', 15], ['t', 10]],
};

/**
 * Mulberry32 seeded PRNG — produces deterministic floats in [0, 1).
 * @param {number} seed
 * @returns {() => number}
 */
export function createRng(seed) {
	let s = seed | 0;
	return () => {
		s = (s + 0x6d2b79f5) | 0;
		let t = Math.imul(s ^ (s >>> 15), 1 | s);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/** Fresh random seed for an unlocked run — short enough to read and retype. */
export function freshSeed() {
	return Math.floor(Math.random() * 1e6);
}

/** @param {[string,number][]} opts @param {() => number} [rng] */
export function weightedChoice(opts, rng = Math.random) {
	let sum = 0;
	for (const [,w] of opts) sum += w;
	let r = rng() * sum;
	for (const [val, w] of opts) { r -= w; if (r < 0) return val; }
	return opts[opts.length - 1][0];
}

/**
 * Generates a pseudo-word via the stochastic Markov transition matrix.
 * @param {() => number} [rng]
 */
export function generateWord(rng = Math.random) {
	let current = weightedChoice(STARTS, rng);
	let word = current;
	const steps = 2 + Math.floor(rng() * 3);
	for (let i = 0; i < steps; i++) {
		const nextOptions = TRANSITIONS[current] || MIDDLES;
		const next = weightedChoice(nextOptions, rng);
		word += next;
		current = next;
	}
	word += weightedChoice(ENDINGS, rng);
	return word;
}

/**
 * GPA-1: discard any word that matches a real corpus token;
 * regenerate until a genuine hapax (0 corpus occurrences) is found.
 * @param {Set<string>} evaSet
 * @param {() => number} [rng]
 */
export function generateHapax(evaSet, rng = Math.random) {
	let word;
	let i = 0;
	do { word = generateWord(rng); i++; }
	while (i < 30 && evaSet.has(word));
	return word;
}

// ── Glyph tokenizer ──────────────────────────────────────────────────────────

// R66: c + Galgenkonsonant (t/k/p/f) + h is paleographically ONE glyph (grammar-rules.data.js
// R66.syntax), not a three-way c/t/h decomposition — without this, tokenize() would split
// e.g. "cth" into three separate consonant tokens, and D2 (LARYNGEAL_SET below) would then
// misflag every Bank-cluster word as a ch+h laryngeal adjacency, since h here carries no
// sound of its own.
export const BANK_CLUSTERS = ['cth', 'ckh', 'cph', 'cfh'];

export const MULTI = [...BANK_CLUSTERS, 'aiin', 'sh', 'ch', 'ee', 'ii', 'oo', 'ai'];

/** @param {string} s @returns {string[]} */
export function tokenize(s) {
	const toks = [];
	let i = 0;
	while (i < s.length) {
		const m = MULTI.find(t => s.startsWith(t, i));
		if (m) { toks.push(m); i += m.length; }
		else   { toks.push(s[i]); i++; }
	}
	return toks;
}

// ── Order-2 glyph Markov control ─────────────────────────────────────────────

/**
 * Order-2 Markov chain over glyph units (tokenize()), trained on every corpus
 * token: meaningless words with the manuscript's local glyph statistics.
 * @param {Record<string, { count: number }>} wordIndex - word → corpus count
 * @returns {Map<string, [string, number][]>} state "a\u0000b" → weighted next units ('$' = word end)
 */
export function trainMarkov2(wordIndex) {
	/** @type {Map<string, Map<string, number>>} */
	const counts = new Map();
	for (const [word, { count }] of Object.entries(wordIndex)) {
		const seq = ['^', '^', ...tokenize(word), '$'];
		for (let i = 2; i < seq.length; i++) {
			const key = `${seq[i - 2]}\u0000${seq[i - 1]}`;
			let next = counts.get(key);
			if (!next) counts.set(key, (next = new Map()));
			next.set(seq[i], (next.get(seq[i]) ?? 0) + count);
		}
	}
	return new Map([...counts].map(([key, next]) => [key, [...next]]));
}

/**
 * @param {Map<string, [string, number][]>} model - from trainMarkov2()
 * @param {() => number} [rng]
 */
export function generateMarkov2Word(model, rng = Math.random) {
	let a = '^', b = '^', word = '';
	for (let n = 0; n < 16; n++) {
		const next = weightedChoice(/** @type {[string, number][]} */ (model.get(`${a}\u0000${b}`)), rng);
		if (next === '$') break;
		word += next;
		a = b;
		b = next;
	}
	return word;
}

/**
 * Alternative readings of the transcription alphabet: rewrite words by
 * source → target rules and measure them. Exploratory. The script
 * scripts/alphabet_lab/lab.py computes the same figures.
 */
import { BANK_CLUSTERS, MULTI, createRng, generateMarkov2Word, tokenize, trainMarkov2 } from './random-text.utils.js';
import READINGS from './alphabet-readings.json';
import { zipfStats } from './zipf.utils.js';

/** @typedef {Record<string, string>} Rules - source → target */

/**
 * @typedef {Object} ReadingStats
 * @property {number} h1 - character unigram entropy (bit)
 * @property {number} h2 - conditional bigram entropy within words (bit)
 * @property {number} posMI - mutual information of glyph and word position (bit)
 * @property {number} alpha - Zipf exponent
 * @property {number} hapax - share of types occurring once
 * @property {number} meanLen - characters per word
 * @property {number} types
 */

/**
 * Splits words into the units the rules can hit: longest source first, benched
 * gallows stay whole unless a rule names them.
 * @param {string[]} sources
 * @returns {(word: string) => string[]}
 */
function splitter(sources) {
	const units = [...new Set([...sources, ...BANK_CLUSTERS])].sort((a, b) => b.length - a.length);
	return (word) => {
		/** @type {string[]} */
		const out = [];
		for (let i = 0; i < word.length;) {
			const unit = units.find((u) => word.startsWith(u, i)) ?? word[i];
			out.push(unit);
			i += unit.length;
		}
		return out;
	};
}

/** @param {string[]} units @param {Rules} rules */
const rewrite = (units, rules) => units.map((u) => (Object.hasOwn(rules, u) ? rules[u] : u)).join('');

/**
 * One simultaneous pass per word, so rules never chain.
 * @param {Rules} rules
 * @returns {(word: string) => string}
 */
export function makeReader(rules) {
	const split = splitter(Object.keys(rules));
	return (word) => rewrite(split(word), rules);
}

/**
 * Template reading: every sign that occurs in the words (most frequent first) and
 * every combination counted as one glyph, each mapped to itself.
 * @param {string[]} words
 * @returns {Rules}
 */
export function identityRules(words) {
	/** @type {Map<string, number>} */
	const freq = new Map();
	for (const w of words) for (const c of w) count(freq, c);
	const singles = [...freq].sort((a, b) => b[1] - a[1]).map(([c]) => c);
	return Object.fromEntries([...singles, ...MULTI].map((unit) => [unit, unit]));
}

/**
 * The prepared readings plus the all-glyphs template.
 * @param {string[]} words
 * @returns {Record<string, Rules>}
 */
export function presetRules(words) {
	return { ...READINGS, 'all-glyphs': identityRules(words) };
}

/**
 * Saved state of the lab: browser storage, export file, and (with `rules` as an
 * object) the request body of /api/alphabet-lab.
 * @typedef {{ rules: [string, string][], text: string, folio: string, paragraph: string }} Settings
 */

/**
 * @param {unknown} data - parsed JSON; `rules` as object or list of pairs
 * @returns {Settings | null} null when it holds no rules
 */
export function parseSettings(data) {
	const d = /** @type {any} */ (data);
	if (!d || typeof d.rules !== 'object' || d.rules === null) return null;
	const pairs = Array.isArray(d.rules) ? d.rules : Object.entries(d.rules);
	if (!pairs.every((/** @type {unknown} */ p) => Array.isArray(p) && p.length === 2 && p.every((v) => typeof v === 'string'))) return null;
	/** @param {unknown} v */
	const str = (v) => (typeof v === 'string' ? v : '');
	return { rules: pairs, text: str(d.text ?? d.word), folio: str(d.folio), paragraph: str(d.paragraph) };
}

/**
 * @param {import('$lib/corpus.js').CorpusLocus[]} loci
 * @returns {Map<string, import('$lib/corpus.js').CorpusLocus[]>} folio → its loci, in order
 */
export function lociByFolio(loci) {
	/** @type {Map<string, import('$lib/corpus.js').CorpusLocus[]>} */
	const pages = new Map();
	for (const l of loci) {
		const list = pages.get(l.folio);
		if (list) list.push(l);
		else pages.set(l.folio, [l]);
	}
	return pages;
}

/** @param {Iterable<number>} counts */
function entropy(counts) {
	const list = [...counts];
	const n = list.reduce((a, b) => a + b, 0);
	return -list.reduce((h, c) => h + (c / n) * Math.log2(c / n), 0);
}

/** @param {Map<string, number>} map @param {string} key */
const count = (map, key) => map.set(key, (map.get(key) ?? 0) + 1);

/** @param {string[]} words @returns {ReadingStats} */
export function measureWords(words) {
	/** @type {Map<string, number>} */ const unigrams = new Map();
	/** @type {Map<string, number>} */ const bigrams = new Map();
	/** @type {Map<string, number>} */ const contexts = new Map();
	/** @type {Map<string, number>} */ const joint = new Map();
	/** @type {Map<string, number>} */ const glyphs = new Map();
	/** @type {Map<string, number>} */ const positions = new Map();
	let chars = 0;
	let placed = 0;

	for (const word of words) {
		chars += word.length;
		for (let i = 0; i < word.length; i++) {
			count(unigrams, word[i]);
			if (i + 1 < word.length) {
				count(bigrams, word.slice(i, i + 2));
				count(contexts, word[i]);
			}
		}
		const units = tokenize(word);
		if (units.length < 3) continue;
		units.forEach((g, k) => {
			const position = k === 0 ? 'I' : k === units.length - 1 ? 'F' : 'M';
			count(joint, `${g} ${position}`);
			count(glyphs, g);
			count(positions, position);
			placed++;
		});
	}

	let posMI = 0;
	for (const [key, c] of joint) {
		const [g, position] = key.split(' ');
		posMI += (c / placed) * Math.log2((c * placed) / (/** @type {number} */ (glyphs.get(g)) * /** @type {number} */ (positions.get(position))));
	}

	const zipf = zipfStats(words);
	return {
		h1: entropy(unigrams.values()),
		h2: entropy(bigrams.values()) - entropy(contexts.values()),
		posMI,
		alpha: zipf.alpha,
		hapax: zipf.hapax / zipf.types,
		meanLen: chars / words.length,
		types: zipf.types,
	};
}

/**
 * Applies the rules to the corpus and reports what changed.
 * @param {string[]} words
 * @param {Rules} rules
 */
export function applyReading(words, rules) {
	/** @type {Map<string, number>} */
	const freq = new Map();
	for (const w of words) count(freq, w);

	const read = makeReader(rules);
	const table = new Map([...freq.keys()].map((w) => [w, read(w)]));
	/** @type {Map<string, string[]>} */
	const byTarget = new Map();
	for (const [source, target] of table) {
		const list = byTarget.get(target);
		if (list) list.push(source);
		else byTarget.set(target, [source]);
	}

	const changed = [...freq]
		.filter(([w]) => table.get(w) !== w)
		.sort((a, b) => b[1] - a[1])
		.map(([source, n]) => ({ source, target: /** @type {string} */ (table.get(source)), n }));

	return {
		stats: measureWords(words.map((w) => /** @type {string} */ (table.get(w)))),
		changed,
		changedTokens: changed.reduce((a, c) => a + c.n, 0),
		merged: [...byTarget].filter(([, sources]) => sources.length > 1).map(([target, sources]) => ({ target, sources })),
	};
}

/** Word lengths the hit rates are reported for: short words hit any list by chance. */
const MIN_LENGTHS = [1, 3, 5];

/** @param {string} w - matching form: lower case, ё counts as е */
const fold = (w) => w.normalize('NFC').toLowerCase().replaceAll('ё', 'е');

/**
 * Share of tokens found in the list, per minimum length.
 * @param {{ word: string, n: number }[]} tokens
 * @param {Set<string>} list
 */
function hitRates(tokens, list) {
	const hits = MIN_LENGTHS.map(() => 0);
	const totals = MIN_LENGTHS.map(() => 0);
	for (const { word, n } of tokens) {
		const hit = list.has(fold(word));
		MIN_LENGTHS.forEach((min, i) => {
			if (word.length < min) return;
			totals[i] += n;
			if (hit) hits[i] += n;
		});
	}
	return hits.map((h, i) => (totals[i] ? h / totals[i] : 0));
}

/** @param {string[]} words */
function frequencies(words) {
	/** @type {Map<string, number>} */
	const freq = new Map();
	for (const w of words) count(freq, w);
	return freq;
}

/**
 * Control text: meaningless order-2 Markov words with the manuscript's glyph
 * sequences, about as many as given.
 * @param {string[]} words
 * @returns {(rng: () => number) => string[]}
 */
export function markovGenerator(words) {
	const model = trainMarkov2(Object.fromEntries([...frequencies(words)].map(([w, n]) => [w, { count: n }])));
	return (rng) => Array.from({ length: words.length }, () => generateMarkov2Word(model, rng)).filter(Boolean);
}

/**
 * How many read words stand in a word list, against two controls: meaningless
 * Markov-2 words read with the same rules, and the manuscript read with the
 * rule targets shuffled among the sources.
 * @param {string[]} words
 * @param {Rules} rules
 * @param {string[]} entries - the word list
 * @param {{ seed: number, shuffles: number, markovRuns: number }} options
 */
export function testWordlist(words, rules, entries, { seed, shuffles, markovRuns }) {
	const list = new Set(entries.map(fold));
	const rng = createRng(seed);
	const freq = frequencies(words);
	const split = splitter(Object.keys(rules));
	const parts = [...freq].map(([word, n]) => ({ units: split(word), n }));
	/** @param {Rules} table */
	const read = (table) => parts.map(({ units, n }) => ({ word: rewrite(units, table), n }));

	const manuscript = read(rules);
	const own = hitRates(manuscript, list);

	const generate = markovGenerator(words);
	const reader = makeReader(rules);
	const markov = Array.from({ length: markovRuns }, () => {
		const generated = frequencies(generate(rng));
		return hitRates([...generated].map(([w, n]) => ({ word: reader(w), n })), list);
	});

	const sources = Object.keys(rules);
	const shuffled = Array.from({ length: shuffles }, () => {
		const targets = Object.values(rules);
		for (let i = targets.length - 1; i > 0; i--) {
			const j = Math.floor(rng() * (i + 1));
			[targets[i], targets[j]] = [targets[j], targets[i]];
		}
		return hitRates(read(Object.fromEntries(sources.map((s, i) => [s, targets[i]]))), list);
	});

	const mixed = manuscript.filter(({ word }) => /\p{Script=Latin}/u.test(word) && /\p{Script=Cyrillic}/u.test(word));

	return {
		entries: list.size,
		mixedScriptTokens: mixed.reduce((a, t) => a + t.n, 0),
		rates: MIN_LENGTHS.map((minLength, i) => {
			const m = markov.map((r) => r[i]);
			const s = shuffled.map((r) => r[i]).sort((a, b) => a - b);
			return {
				minLength,
				manuscript: own[i],
				markov: m.length ? { mean: m.reduce((a, b) => a + b, 0) / m.length, min: Math.min(...m), max: Math.max(...m) } : null,
				shuffled: s.length ? { median: s[Math.floor(s.length / 2)], p95: s[Math.floor(s.length * 0.95)], max: s[s.length - 1], atLeast: s.filter((v) => v >= own[i]).length, runs: s.length } : null,
			};
		}),
	};
}

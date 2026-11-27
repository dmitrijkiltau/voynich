/**
 * Hapax check (OP16 extension): are the types that occur exactly once names?
 *
 * Base reading: majority consensus (deriveParagraphInfo, the same source as the
 * edge check and the CUT sample), certain tokens only. A hapax is a type with
 * exactly one occurrence in the whole corpus (every locus register). Registers:
 * `P…` loci are running text, `L…` loci are labels; other registers count for
 * the hapax definition but not for the register comparison.
 *
 * Predictions, each against a control (verdict logic: hapax.content.js):
 *   1. hapax tokens are over-represented in label loci
 *   2. … and at the first token of a paragraph (also without gallows-initial words,
 *      because the large initials are transcribed unevenly)
 *   3. hapax types are farther from the nearest frequent type than same-length
 *      non-hapax types, beyond what Markov-2 text of the same size shows
 * The position table also splits running text by line position (first token of a
 * line, last token, middle; paragraph starts stay their own row, one-token lines
 * count for none of the three), against the same shuffle.
 * Controls: a position shuffle of the same tokens (predictions 1 and 2, band
 * 2.5 %–97.5 %) and an order-2 glyph Markov text (prediction 3).
 *
 * scripts/audit_tools/hapax_name_test.py is a port of this file (same RNG, same
 * canonical orders, same sampling): change both together and compare the
 * outputs with `hapax_name_test.py --compare <response of /api/hapax>`.
 */

import { deriveParagraphInfo } from '$lib/eva-utils.js';
import { createRng, tokenize } from '$lib/components/sections/validierung/random-text.utils.js';
import { FOLIO_IDS } from '$lib/folio-index.js';
import { RELEASE_RUN } from './validation.data.js';

const _folioModules = /** @type {Record<string, any>} */ (
	import.meta.glob('../../../folios/*.json', { eager: true })
);

/** Locus name: kind letters, optional paragraph number, line number (`P.1`, `P2.7`, `L1.3`, `P.11a`). */
const LOCUS_RE = /^([A-Za-z]+)(\d*)\.(\d+)/;
/** Word-initial gallows glyphs (including the bench ligatures). */
const GALLOWS_RE = /^(?:cth|ckh|cph|cfh|[ktpf])/;

export const HAPAX_PARAMS = {
	seed: RELEASE_RUN.seed,
	shuffles: 200,
	/** A type is "frequent" from this many occurrences. */
	frequent: 10,
	/** Hapax types sampled for the distance test (and the same number of matched non-hapax types). */
	sample: 600,
	/** Edit distances are capped here (a distance of `cap` means "cap or more"). */
	cap: 4,
	/** Prediction 3 holds when hapax are this much farther than non-hapax … */
	minGap: 0.3,
	/** … and this much more than the Markov control shows. */
	minGapOverControl: 0.15,
};

/**
 * @typedef {'label' | 'text' | 'other'} HapaxRegister
 * @typedef {'first' | 'last' | 'mid' | null} LineEdge position within a running-text line; null outside running text and in one-token lines
 * @typedef {{ word: string, register: HapaxRegister, start: boolean, edge: LineEdge, folio: string, locus: string }} HapaxToken
 */

/** @type {HapaxToken[] | null} */
let _corpus = null;

/**
 * Every certain consensus token of the corpus in canonical order (folios sorted
 * by id, loci in file order). `start` marks the first token of a paragraph in
 * running text: first line of a paragraph, or the line after one that ended
 * with the paragraph marker.
 * @returns {HapaxToken[]}
 */
export function buildHapaxCorpus() {
	if (_corpus) return _corpus;
	const folios = Object.values(_folioModules)
		.map((mod) => /** @type {any} */ (mod.default ?? mod))
		.filter((data) => data?.transcriptions?.paragraphs && data.folio)
		.sort((a, b) => (a.folio < b.folio ? -1 : a.folio > b.folio ? 1 : 0));

	/** @type {HapaxToken[]} */
	const out = [];
	for (const data of folios) {
		let prevEndedParagraph = false;
		for (const [locus, variants] of Object.entries(/** @type {Record<string, Record<string, string>>} */ (data.transcriptions.paragraphs))) {
			const m = LOCUS_RE.exec(locus);
			if (!m) continue;
			const kind = m[1];
			const line = Number(m[3]);
			const register = kind === 'P' ? 'text' : kind === 'L' ? 'label' : 'other';
			const all = deriveParagraphInfo(locus, variants).tokens;
			const certain = all.filter((t) => t.word && !t.uncertain && !/[*?]/.test(t.word));
			const opens = register === 'text' && (line === 1 || prevEndedParagraph);
			certain.forEach((t, i) => {
				const edge = register === 'text' && certain.length > 1 ? (i === 0 ? 'first' : i === certain.length - 1 ? 'last' : 'mid') : null;
				out.push({ word: t.word, register, start: opens && i === 0, edge, folio: data.folio, locus });
			});
			if (register === 'text') prevEndedParagraph = all.at(-1)?.postMarkers.includes('colophon') ?? false;
		}
	}
	_corpus = out;
	return out;
}

/**
 * Capped Levenshtein distance: the true distance, or `cap` when it is `cap` or more.
 * @param {string} a
 * @param {string} b
 * @param {number} cap
 */
export function levenshteinCapped(a, b, cap) {
	if (a === b) return 0;
	if (Math.abs(a.length - b.length) >= cap) return cap;
	const n = b.length;
	const row = new Uint8Array(n + 1);
	for (let j = 0; j <= n; j++) row[j] = j;
	for (let i = 1; i <= a.length; i++) {
		let diag = row[0];
		row[0] = i;
		let min = i;
		const ca = a.charCodeAt(i - 1);
		for (let j = 1; j <= n; j++) {
			const up = row[j];
			let v = diag + (ca === b.charCodeAt(j - 1) ? 0 : 1);
			if (up + 1 < v) v = up + 1;
			if (row[j - 1] + 1 < v) v = row[j - 1] + 1;
			diag = up;
			row[j] = v;
			if (v < min) min = v;
		}
		if (min >= cap) return cap;
	}
	return Math.min(row[n], cap);
}

/**
 * Edit distance from a word to the nearest other type in `frequent` (capped).
 * @param {string} word
 * @param {string[]} frequent
 * @param {number} [cap]
 */
export function nearestDistance(word, frequent, cap = HAPAX_PARAMS.cap) {
	let best = cap;
	for (const f of frequent) {
		if (f === word) continue;
		const d = levenshteinCapped(word, f, best);
		if (d < best) best = d;
		if (best === 1) break;
	}
	return best;
}

/**
 * Nearest frequent type itself (for the table and the lexicon pane): same search,
 * returns the type too. `unique` is true when no other frequent type is as close,
 * so the neighbour is determined by form alone.
 * @param {string} word
 * @param {string[]} frequent
 * @param {number} [cap]
 * @returns {{ eva: string | null, distance: number, unique: boolean }}
 */
export function nearestFrequent(word, frequent, cap = HAPAX_PARAMS.cap) {
	let best = cap, found = /** @type {string | null} */ (null), ties = 0;
	for (const f of frequent) {
		if (f === word) continue;
		const d = levenshteinCapped(word, f, best + 1);
		if (d < best) { best = d; found = f; ties = 1; }
		else if (d === best && best < cap) ties++;
	}
	return { eva: found, distance: best, unique: ties === 1 };
}

/** Counts per word. @param {string[]} words */
function countWords(words) {
	/** @type {Map<string, number>} */
	const counts = new Map();
	for (const w of words) counts.set(w, (counts.get(w) ?? 0) + 1);
	return counts;
}

/** Sorted array, code-unit order (the Python port sorts the same way for ASCII). @param {Iterable<string>} items */
const sorted = (items) => [...items].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

/**
 * Partial Fisher–Yates sample, same draw order as cut.utils.js seededSample.
 * @param {string[]} pool
 * @param {number} n
 * @param {() => number} rng
 */
function sample(pool, n, rng) {
	const arr = pool.slice();
	const take = Math.min(n, arr.length);
	for (let i = 0; i < take; i++) {
		const j = i + Math.floor(rng() * (arr.length - i));
		[arr[i], arr[j]] = [arr[j], arr[i]];
	}
	return arr.slice(0, take);
}

/**
 * Order-2 glyph Markov text with canonical (sorted) option order, so the port can
 * reproduce it exactly. @param {string[]} words @param {number} n @param {() => number} rng
 */
function markovText(words, n, rng) {
	/** @type {Map<string, Map<string, number>>} */
	const counts = new Map();
	for (const w of words) {
		const seq = ['^', '^', ...tokenize(w), '$'];
		for (let i = 2; i < seq.length; i++) {
			const key = `${seq[i - 2]}\u0000${seq[i - 1]}`;
			let next = counts.get(key);
			if (!next) counts.set(key, (next = new Map()));
			next.set(seq[i], (next.get(seq[i]) ?? 0) + 1);
		}
	}
	/** @type {Map<string, [string, number][]>} */
	const model = new Map();
	for (const [key, next] of counts) model.set(key, sorted(next.keys()).map((u) => [u, /** @type {number} */ (next.get(u))]));

	const out = [];
	while (out.length < n) {
		let a = '^', b = '^', word = '';
		for (let step = 0; step < 16; step++) {
			const opts = /** @type {[string, number][]} */ (model.get(`${a}\u0000${b}`));
			let sum = 0;
			for (const [, w] of opts) sum += w;
			let r = rng() * sum;
			let pick = opts[opts.length - 1][0];
			for (const [u, w] of opts) { r -= w; if (r < 0) { pick = u; break; } }
			if (pick === '$') break;
			word += pick;
			a = b;
			b = pick;
		}
		if (word) out.push(word);
	}
	return out;
}

/**
 * Mean nearest-frequent distance of sampled hapax types against same-length non-hapax types.
 * @param {string[]} hapaxTypes sorted
 * @param {string[]} otherTypes sorted (1 < count < frequent)
 * @param {string[]} frequent
 * @param {number} size
 * @param {number} seed
 */
function distanceGap(hapaxTypes, otherTypes, frequent, size, seed) {
	const rng = createRng(seed);
	/** @type {Map<number, string[]>} */
	const byLength = new Map();
	for (const t of otherTypes) {
		const list = byLength.get(t.length);
		if (list) list.push(t); else byLength.set(t.length, [t]);
	}
	let sumH = 0, sumO = 0, n = 0;
	for (const h of sample(hapaxTypes, size, rng)) {
		const pool = byLength.get(h.length);
		if (!pool) continue;
		sumH += nearestDistance(h, frequent);
		sumO += nearestDistance(pool[Math.floor(rng() * pool.length)], frequent);
		n++;
	}
	return { hapax: n ? sumH / n : NaN, other: n ? sumO / n : NaN, n };
}

/**
 * Share of tokens at the given positions that are hapaxes.
 * @param {HapaxToken[]} tokens
 * @param {string[]} words words standing at the positions (shuffled or observed)
 * @param {Set<string>} hapax
 */
function registerShares(tokens, words, hapax) {
	const c = { label: [0, 0], text: [0, 0], start: [0, 0], other: [0, 0], lineFirst: [0, 0], lineLast: [0, 0], lineMid: [0, 0] };
	const edgeGroup = { first: c.lineFirst, last: c.lineLast, mid: c.lineMid };
	tokens.forEach((t, i) => {
		const hit = hapax.has(words[i]) ? 1 : 0;
		const g = t.register === 'label' ? c.label : t.start ? c.start : c.other;
		g[0]++; g[1] += hit;
		if (t.register === 'text') { c.text[0]++; c.text[1] += hit; }
		if (t.register === 'text' && !t.start && t.edge) { const e = edgeGroup[t.edge]; e[0]++; e[1] += hit; }
	});
	const share = (/** @type {number[]} */ [n, h]) => (n ? h / n : NaN);
	return {
		label: share(c.label), text: share(c.text), start: share(c.start), otherText: share(c.other),
		lineFirst: share(c.lineFirst), lineLast: share(c.lineLast), lineMid: share(c.lineMid),
	};
}

/** @type {Map<string, ReturnType<typeof compute>>} */
const _cache = new Map();

/**
 * Run the whole test (memoized per parameter set).
 * @param {Partial<typeof HAPAX_PARAMS>} [overrides]
 */
export function analyzeHapax(overrides = {}) {
	const params = { ...HAPAX_PARAMS, ...overrides };
	const key = JSON.stringify(params);
	let result = _cache.get(key);
	if (!result) _cache.set(key, (result = compute(params)));
	return result;
}

/** @param {typeof HAPAX_PARAMS} params */
function compute(params) {
	const corpus = buildHapaxCorpus();
	const words = corpus.map((t) => t.word);
	const counts = countWords(words);
	const hapax = new Set([...counts].filter(([, n]) => n === 1).map(([w]) => w));

	// Register comparison runs on label and running-text positions only.
	const positions = corpus.filter((t) => t.register !== 'other');
	const posWords = positions.map((t) => t.word);
	const observed = registerShares(positions, posWords, hapax);

	// Position shuffle: same tokens, permuted over the same positions.
	const rng = createRng(params.seed);
	const perm = posWords.slice();
	const sims = /** @type {ReturnType<typeof registerShares>[]} */ ([]);
	for (let k = 0; k < params.shuffles; k++) {
		for (let i = perm.length - 1; i > 0; i--) {
			const j = Math.floor(rng() * (i + 1));
			[perm[i], perm[j]] = [perm[j], perm[i]];
		}
		sims.push(registerShares(positions, perm, hapax));
	}
	/** @param {keyof ReturnType<typeof registerShares>} field */
	const band = (field) => {
		const v = sims.map((s) => s[field]).sort((a, b) => a - b);
		return { lo: v[Math.floor(v.length * 0.025)], mean: v.reduce((a, b) => a + b, 0) / v.length, hi: v[Math.ceil(v.length * 0.975) - 1] };
	};
	const bands = {
		label: band('label'), text: band('text'), start: band('start'), otherText: band('otherText'),
		lineFirst: band('lineFirst'), lineLast: band('lineLast'), lineMid: band('lineMid'),
	};

	// Paragraph openers without a gallows-initial word, against the non-gallows running text.
	const plain = (/** @type {HapaxToken} */ t) => !GALLOWS_RE.test(t.word);
	const startPlain = positions.filter((t) => t.start && plain(t));
	const basePlain = positions.filter((t) => t.register === 'text' && !t.start && plain(t));
	const pBase = basePlain.filter((t) => hapax.has(t.word)).length / basePlain.length;
	const startPlainShare = startPlain.filter((t) => hapax.has(t.word)).length / startPlain.length;
	const startPlainUpper = pBase + 1.96 * Math.sqrt(pBase * (1 - pBase) / startPlain.length);

	// Prediction 3 with its Markov control.
	const frequent = sorted([...counts].filter(([, n]) => n >= params.frequent).map(([w]) => w));
	const hapaxTypes = sorted(hapax);
	const otherTypes = sorted([...counts].filter(([, n]) => n > 1 && n < params.frequent).map(([w]) => w));
	const real = distanceGap(hapaxTypes, otherTypes, frequent, params.sample, params.seed + 1);

	const control = markovText(words, words.length, createRng(params.seed + 2));
	const cCounts = countWords(control);
	const cHapax = sorted([...cCounts].filter(([, n]) => n === 1).map(([w]) => w));
	const cOther = sorted([...cCounts].filter(([, n]) => n > 1 && n < params.frequent).map(([w]) => w));
	const cFrequent = sorted([...cCounts].filter(([, n]) => n >= params.frequent).map(([w]) => w));
	const ctrl = distanceGap(cHapax, cOther, cFrequent, params.sample, params.seed + 3);

	const holds = {
		labels: observed.label > bands.label.hi,
		starts: observed.start > bands.start.hi,
		startsPlain: startPlainShare > startPlainUpper,
		form: real.hapax - real.other >= params.minGap
			&& real.hapax - real.other > ctrl.hapax - ctrl.other + params.minGapOverControl,
	};
	/** @type {'names' | 'form' | 'none'} */
	const verdict = holds.form ? 'form' : holds.labels || holds.starts ? 'names' : 'none';

	return {
		params,
		totals: {
			tokens: corpus.length,
			registerTokens: positions.length,
			labelTokens: positions.filter((t) => t.register === 'label').length,
			textTokens: positions.filter((t) => t.register === 'text').length,
			startTokens: positions.filter((t) => t.start).length,
			lineFirstTokens: positions.filter((t) => t.register === 'text' && !t.start && t.edge === 'first').length,
			lineLastTokens: positions.filter((t) => t.register === 'text' && !t.start && t.edge === 'last').length,
			lineMidTokens: positions.filter((t) => t.register === 'text' && !t.start && t.edge === 'mid').length,
			startPlainTokens: startPlain.length,
			types: counts.size,
			hapaxTypes: hapax.size,
			hapaxShare: hapax.size / counts.size,
			frequentTypes: frequent.length,
		},
		observed: { ...observed, startPlain: startPlainShare },
		bands,
		plain: { baseline: pBase, upper: startPlainUpper, n: startPlain.length },
		distance: { real, control: { ...ctrl, hapaxShare: cHapax.length / cCounts.size } },
		holds,
		verdict,
	};
}

/**
 * One row per hapax occurrence (the table of the check), in natural folio order
 * (f10r before f100r), then corpus order within a folio.
 * @returns {{ eva: string, folio: string, locus: string, register: HapaxRegister, start: boolean, plain: boolean, length: number }[]}
 */
export function hapaxRows() {
	const corpus = buildHapaxCorpus();
	const counts = countWords(corpus.map((t) => t.word));
	const order = new Map(FOLIO_IDS.map((id, i) => [id, i]));
	return corpus
		.map((t, i) => ({ t, i }))
		.filter(({ t }) => counts.get(t.word) === 1)
		.sort((a, b) => (order.get(a.t.folio) ?? 1e6) - (order.get(b.t.folio) ?? 1e6) || a.i - b.i)
		.map(({ t }) => ({ eva: t.word, folio: t.folio, locus: t.locus, register: t.register, start: t.start, plain: !GALLOWS_RE.test(t.word), length: tokenize(t.word).length }));
}

/**
 * The position table as numbers: observed share, its control (shuffle mean, or the
 * non-gallows baseline) and the control band; `upperOnly` rows have no lower bound.
 * @param {ReturnType<typeof analyzeHapax>} result
 * @returns {{ key: 'label' | 'start' | 'startPlain' | 'other' | 'lineFirst' | 'lineLast' | 'lineMid', n: number, share: number, control: number, controlKind: 'shuffle' | 'baseline', lo: number | null, hi: number, verdict: 'above' | 'below' | 'within' | 'reference' }[]}
 */
export function hapaxPositionRows(result) {
	const { observed: o, bands: b, totals: t, plain: p, holds: h } = result;
	/** @param {'lineFirst' | 'lineLast' | 'lineMid'} key */
	const edgeRow = (key) => ({
		key, n: t[`${key}Tokens`], share: o[key], control: b[key].mean, controlKind: /** @type {const} */ ('shuffle'), lo: b[key].lo, hi: b[key].hi,
		verdict: /** @type {'above' | 'below' | 'within'} */ (o[key] > b[key].hi ? 'above' : o[key] < b[key].lo ? 'below' : 'within'),
	});
	return [
		{ key: 'label', n: t.labelTokens, share: o.label, control: b.label.mean, controlKind: 'shuffle', lo: b.label.lo, hi: b.label.hi, verdict: h.labels ? 'above' : 'within' },
		{ key: 'start', n: t.startTokens, share: o.start, control: b.start.mean, controlKind: 'shuffle', lo: b.start.lo, hi: b.start.hi, verdict: h.starts ? 'above' : 'within' },
		{ key: 'startPlain', n: t.startPlainTokens, share: o.startPlain, control: p.baseline, controlKind: 'baseline', lo: null, hi: p.upper, verdict: h.startsPlain ? 'above' : 'within' },
		{ key: 'other', n: t.textTokens - t.startTokens, share: o.otherText, control: b.otherText.mean, controlKind: 'shuffle', lo: b.otherText.lo, hi: b.otherText.hi, verdict: 'reference' },
		edgeRow('lineFirst'),
		edgeRow('lineLast'),
		edgeRow('lineMid'),
	];
}

/**
 * The distance table as numbers (manuscript, Markov-2 control).
 * @param {ReturnType<typeof analyzeHapax>} result
 */
export function hapaxFormRows(result) {
	return [
		{ key: /** @type {const} */ ('real'), ...result.distance.real },
		{ key: /** @type {const} */ ('control'), ...result.distance.control },
	];
}

/**
 * Which verdict sentences apply: the overall finding plus the note on the
 * paragraph-start excess without gallows-initial words.
 * @param {ReturnType<typeof analyzeHapax>} result
 * @returns {{ verdict: 'names' | 'form' | 'none', startsNote: 'startsKept' | 'startsLost' | null }}
 */
export function hapaxVerdictParts(result) {
	const { holds, verdict } = result;
	return { verdict, startsNote: holds.starts ? (holds.startsPlain ? 'startsKept' : 'startsLost') : null };
}

/** Frequent types (count ≥ params.frequent), sorted — the neighbours of the table's distance column. */
export function frequentTypes(frequent = HAPAX_PARAMS.frequent) {
	return sorted([...countWords(buildHapaxCorpus().map((t) => t.word))].filter(([, n]) => n >= frequent).map(([w]) => w));
}

/** @type {Map<string, 'name' | 'variant' | null> | null} */
let _classByWord = null;

/**
 * Class of a single-occurrence word: `name` (in a label or at a paragraph start),
 * `variant` (in the rest of the running text), `null` (other register) or
 * `undefined` when the word is not a hapax of this check's reading.
 * @param {string} word
 */
export function hapaxClassOf(word) {
	_classByWord ??= new Map(hapaxRows().map((r) => [r.eva, r.register === 'label' || r.start ? 'name' : r.register === 'text' ? 'variant' : null]));
	return _classByWord.get(word);
}

/** @type {string[] | null} */
let _frequentList = null;
/** @type {Map<string, { eva: string | null, distance: number, unique: boolean }>} */
const _nearestCache = new Map();

/**
 * Nearest frequent type of a table row, computed on demand and cached
 * (the table shows it only for the rows on screen).
 * @param {string} word
 */
export function nearestOfHapax(word) {
	_frequentList ??= frequentTypes();
	let found = _nearestCache.get(word);
	if (!found) _nearestCache.set(word, (found = nearestFrequent(word, _frequentList)));
	return found;
}

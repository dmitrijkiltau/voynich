import { toStars } from '$lib/star-utils.js';
import { PREFIX_STRIPPING, R41_SLOT, R41_RELATIV_SLOT } from '$lib/components/sections/grammar/grammar.data.js';
import { buildWordClassMap } from '$lib/components/sections/methodology/word-classes.data.js';
import { LEXICON as _RAW_LEXICON } from '$lib/components/sections/lexicon/lexicon.data.js';

const WORD_CLASS_MAP = buildWordClassMap();
const _LEXICON_EVA_SET = new Set(_RAW_LEXICON.map((/** @type {any} */ e) => e.eva));

// ── Markov transition matrix for Hebrew-phonetic EVA structures ───────────────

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

// ── Tokenizer & consonant analysis ───────────────────────────────────────────

// R66: c + Galgenkonsonant (t/k/p/f) + h is paleographically ONE glyph (grammar-rules.data.js
// R66.syntax), not a three-way c/t/h decomposition — without this, tokenize() would split
// e.g. "cth" into three separate consonant tokens, and D2 (LARYNGEAL_SET below) would then
// misflag every Bank-cluster word as a ch+h laryngeal adjacency, since h here carries no
// sound of its own.
export const BANK_CLUSTERS = ['cth', 'ckh', 'cph', 'cfh'];

const MULTI = [...BANK_CLUSTERS, 'aiin', 'sh', 'ch', 'ee', 'ii', 'oo', 'ai'];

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

export const CONSONANT_SET = new Set(['b','c','ch','d','f','g','h','k','l','m','n','p','q','r','s','sh','t', ...BANK_CLUSTERS]);
// R50's "ch+[Vokal]+ol (ח-ע-ל) = genuine Benachbarung — nicht von R50 erfasst" exception
// needs no separate code path: D2 (below) only fires when tokenize() produces two
// CONSECUTIVE laryngeal tokens, and no vowel grapheme (a, e, i, o, ai, ee, oo) is ever a
// member of LARYNGEAL_SET — so a vowel between "ch" and "ol" always breaks the adjacency
// D2 looks for. Verified against all 77 corpus words matching ch+[vowel(s)]+ol (cheol,
// cheeol, choolkeey, …): none trigger D2 today, so the exception is already vacuously
// satisfied, not something to special-case.
export const LARYNGEAL_SET = new Set(['h','ch','aiin']);

/** @param {string} root @returns {{ count: number, tokens: string[] }} */
export function analyzeRoot(root) {
	const tokens = tokenize(root);
	let count = 0;
	for (let i = 0; i < tokens.length; i++) {
		if (CONSONANT_SET.has(tokens[i])) count++;
		else if (tokens[i] === 'o' && i === 0) count++;
	}
	return { count, tokens };
}

// ── Prefix hierarchy & R41 protocol (including v- conjunction) ───────────────

/**
 * R45: d- is only the Aramaic relative prefix before a consonant (kein Vokalträger);
 * d- before a vowel grapheme is the root's own initial consonant (e.g. dal, dam) —
 * see grammar-rules.data.js R45.notes / GRAMMAR_PREFIXES 'd-' fn.
 * @param {string} rest
 */
function _isValidDStrip(rest) {
	return CONSONANT_SET.has(tokenize(rest)[0]);
}

// k-/ch- before a vowel is frequently the root's own initial consonant, not the
// comparative prefix (lkeedy 39x vs. leedy 0x vs. lcheedy 9x — corpus evidence, v9.9.3
// OP14 correction): only strip k- when the remainder is already an established lexicon
// word, or is itself followed by a Currier gallows cluster (a strong signal the
// remainder is a genuine bound stem, not a vowel-fronted root). See grammar.data.js
// GRAMMAR_PREFIXES 'k-' note.
const _K_GALLOWS_FOLLOW = ['ch', 'sh', 'ct', 'ck', 'cp', 'cf'];

/** @param {string} rest */
function _isValidKStrip(rest) {
	return _LEXICON_EVA_SET.has(rest) || _K_GALLOWS_FOLLOW.some(g => rest.startsWith(g));
}

// R66's c-Bank-Ligatur reads a basisinitial c + Galgenkonsonant + h as c- (comparative
// prefix, same R41 slot as k-) + the gallows consonant as the root's first consonant, h
// silent — but only when the remainder is actually one of the four Bank-Ligatur gallows+h
// sequences (derived from BANK_CLUSTERS so this can't drift from the tokenizer's own
// definition); otherwise c is just the root's own initial consonant.
const _C_GALLOWS_FOLLOW = BANK_CLUSTERS.map(c => c.slice(1));

/** @param {string} rest */
function _isValidCStrip(rest) {
	return _C_GALLOWS_FOLLOW.some(g => rest.startsWith(g));
}

/** @param {string} word */
export function stripPrefixes(word) {
	const prefixes = [];
	let rem = word;
	while (rem.length > 2) {
		// Lexikonbewusster Stopp (v9.9.2-Audit): sobald der verbleibende Rest selbst ein
		// Lexikoneintrag ist, nicht weiterstrippen — sonst z. B. polaiin → p-o-l-+aiin
		// statt p-+olaiin, obwohl olaiin ("über das Auge") bereits ein Eintrag ist. Gilt
		// auch für den ersten Durchlauf: olaiin selbst darf nicht in o-+l-+aiin zerlegt
		// werden, nur weil o-/l- mechanisch strippbar wären.
		if (_LEXICON_EVA_SET.has(rem)) break;
		// R66: a basisinitial c-Bank-Ligatur strips as ONE step — the whole 3-char cluster
		// (c + Galgenkonsonant + silent h) is consumed together, only 'c' is recorded as the
		// R41 Komparativ prefix. Must happen before the generic single-char loop below: the
		// Galgenkonsonant left behind (t/k/p) would otherwise be mistaken for its own
		// mechanical prefix (t-/k-) on the next iteration — e.g. cthres would wrongly become
		// c-+t-+hres instead of c-+thres.
		const bankCluster = BANK_CLUSTERS.find(c => rem.startsWith(c));
		if (bankCluster && rem.length > bankCluster.length + 1) {
			prefixes.push('c');
			rem = rem.slice(bankCluster.length);
			continue;
		}
		const match = PREFIX_STRIPPING.find(p => {
			if (!rem.startsWith(p) || rem.length <= p.length + 1) return false;
			if (p === 'd' && !_isValidDStrip(rem.slice(p.length))) return false;
			if (p === 'k' && !_isValidKStrip(rem.slice(p.length))) return false;
			if (p === 'c' && !_isValidCStrip(rem.slice(p.length))) return false;
			return true;
		});
		if (!match) break;
		prefixes.push(match);
		rem = rem.slice(match.length);
	}
	return { prefixes, root: rem };
}

/**
 * Classifies a single mechanically-stripped prefix (as returned by stripPrefixes()) into
 * its R41 hierarchy slot number, or null if it doesn't occupy one (R3/R4 verbal y-/t-,
 * the OP-A Randallograph candidate p-, sh-/she-, or anything else outside R41's
 * inventory — see grammar.data.js GRAMMAR_PREFIXES' r41Slot field, the single source
 * for this since the v9.9.3 OP14 correction). Exported so callers can filter a raw
 * prefix list down to its R41-relevant subsequence without duplicating this lookup.
 * @param {string} prefix
 * @returns {number | null}
 */
export function classifyR41Prefix(prefix) {
	return R41_SLOT[prefix] ?? null;
}

/**
 * The subsequence of `prefixes` (as returned by stripPrefixes()), converted to R41 slot
 * numbers — same filtering checkR41 applies internally, exposed so callers can report
 * chain depth without duplicating the lookup.
 * @param {string[]} prefixes
 * @returns {number[]}
 */
export function r41Chain(prefixes) {
	return prefixes.map(classifyR41Prefix).filter(/** @returns {s is number} */ (s) => s !== null);
}

/**
 * R41: prefix slots must appear in non-decreasing order (0 = outermost, e.g. the
 * op-/of- Kompositum wrapper) with no slot occupied twice, and the Relativ slot (d-)
 * may only be preceded by the Kompositum wrapper — never by anything from a slot in
 * between. Slot numbers and membership come entirely from grammar.data.js's
 * GRAMMAR_PREFIXES (r41Slot field) — see R41.syntax for the criteria this implements.
 * @param {string[]} prefixes
 */
export function checkR41(prefixes) {
	const chain = r41Chain(prefixes);
	if (chain.some((s, i) => s === R41_RELATIV_SLOT && chain.slice(0, i).some(prior => prior >= R41_RELATIV_SLOT)))
		return { valid: false, reason: 'c' };
	const seen = new Set();
	for (const s of chain) {
		if (seen.has(s)) return { valid: false, reason: 'b' };
		seen.add(s);
	}
	for (let i = 1; i < chain.length; i++) {
		if (chain[i] < chain[i - 1]) return { valid: false, reason: 'a' };
	}
	return { valid: true };
}

// ── R65 — Glyphen-Positionsklassen (Slot-Determinismus) ──────────────────────
// Generalisierung von R2 (dort nur für o) auf das Gesamtinventar (s. grammar-rules.data.js
// R65). Nur die beiden am eindeutigsten belegten Klassen werden hart durchgesetzt
// (Quantitative Basis: /api/lexicon/frequencies?type=letters, v9.7.11-Audit): q ist zu
// 99,3 % wortinitial ("Öffner"), e zu 98,7 % wortintern ("Interner Marker", nie am
// Wortrand). Geprüft wird das VOLLSTÄNDIGE Token, nicht die nach Präfix-Abzug
// verbleibende Wurzel — die Frequenzbasis wurde über rohe Wortformen erhoben, und
// reines Präfix-Peeling würde sonst künstlich Buchstaben an den Rand rücken, die dort
// in den Rohdaten nie standen. Die weichere Schließer-Klasse (n 98,6 %, m 95,6 %,
// y 87,4 % final) ist statistisch weicher belegt und wird hier nicht durchgesetzt.
/** @param {string} word */
export function checkR65(word) {
	const tokens = tokenize(word);
	if (tokens.some((t, i) => t === 'q' && i > 0)) return { valid: false, reason: 'q' };
	if (tokens.length && (tokens[0] === 'e' || tokens[tokens.length - 1] === 'e')) return { valid: false, reason: 'e' };
	return { valid: true };
}

// ── Per-word analysis ─────────────────────────────────────────────────────────

/** @param {string} word @param {any[]} lexicon */
export function analyzeWord(word, lexicon) {
	const lexEntry = lexicon.find(e => e.eva === word);
	const wordClass = WORD_CLASS_MAP[word];
	if (lexEntry) {
		return { word, inLexicon: true, lexEntry, prefixes: [], root: word,
			rootCons: null, r40: 'lexikon', r41: { valid: true }, d1: false, d2: false,
			maxStars: toStars(lexEntry.confidenceStars), wordClass };
	}

	const { prefixes, root } = stripPrefixes(word);
	const r41 = checkR41(prefixes);

	if (!r41.valid) {
		return { word, inLexicon: false, prefixes, root, rootCons: 0,
			r40: null, r41, d1: false, d2: false, maxStars: 'ungültig', wordClass };
	}

	const { count, tokens } = analyzeRoot(root);
	const d1       = tokens.some((t, i) => i > 0 && CONSONANT_SET.has(t) && t === tokens[i - 1]);
	const d2       = tokens.some((t, i) => i > 0 && LARYNGEAL_SET.has(t) && LARYNGEAL_SET.has(tokens[i - 1]));
	const r40      = count <= 3 ? 'cap' : 'pass';
	const maxStars = r40 === 'cap' ? '★★' : '★★★';

	return { word, inLexicon: false, prefixes, root, rootCons: count, r40, r41, d1, d2, maxStars, wordClass };
}

// ── Run statistics ────────────────────────────────────────────────────────────

/** @param {ReturnType<typeof analyzeWord>[]} words */
export function computeRunStats(words) {
	const total   = words.length;
	const passed  = words.filter(r => r.maxStars === '★★★' && !r.inLexicon).length;
	const lexhits = words.filter(r => r.inLexicon).length;
	const capped  = words.filter(r => r.maxStars === '★★' && !r.inLexicon).length;
	const invalid = words.filter(r => r.maxStars === 'ungültig').length;
	const d1count = words.filter(r => r.d1).length;
	const d2count = words.filter(r => r.d2).length;
	const fpRate = Math.round((passed + lexhits) / total * 100);
	return { total, passed, lexhits, capped, invalid, d1count, d2count, fpRate };
}

// ── Entropy computation (OP3) ─────────────────────────────────────────────────

/**
 * Shannon entropy H(X) in bits over grapheme token frequencies.
 * @param {string[]} words
 * @returns {{ H: number, tokenCount: number, typeCount: number }}
 */
export function computeGraphemeEntropy(words) {
	/** @type {Map<string,number>} */
	const freq = new Map();
	let total = 0;
	for (const w of words) {
		for (const tok of tokenize(w)) {
			freq.set(tok, (freq.get(tok) ?? 0) + 1);
			total++;
		}
	}
	let H = 0;
	for (const count of freq.values()) {
		const p = count / total;
		H -= p * Math.log2(p);
	}
	return { H: +H.toFixed(3), tokenCount: total, typeCount: freq.size };
}

/**
 * Word-level entropy H(X) over word-type frequencies.
 * Measures predictability of lexeme selection, not grapheme sequence.
 * @param {string[]} words
 * @returns {{ H: number }}
 */
export function computeWordEntropy(words) {
	const freq = new Map();
	for (const w of words) freq.set(w, (freq.get(w) ?? 0) + 1);
	let H = 0;
	const total = words.length;
	for (const count of freq.values()) {
		const p = count / total;
		H -= p * Math.log2(p);
	}
	return { H: +H.toFixed(3) };
}

/**
 * Second-order conditional entropy H(X₂|X₁) in bits over consecutive grapheme
 * token pairs (bigrams within words) — OP3's H2 benchmark. Measures how
 * predictable the next grapheme is given the previous one; in contrast to
 * computeGraphemeEntropy (H1, unigram) it captures the positional/slot
 * predictability of the token sequence. The conditioning marginal P(X₁) is
 * estimated from bigram counts only, so word-final graphemes (which have no
 * successor) never bias the conditioning distribution.
 * @param {string[]} words
 * @returns {{ H: number, bigramCount: number }}
 */
export function computeConditionalEntropy(words) {
	/** @type {Map<string, number>} */
	const bi = new Map();
	let bigramTotal = 0;
	for (const w of words) {
		const toks = tokenize(w);
		for (let i = 0; i < toks.length - 1; i++) {
			const key = toks[i] + '\u0000' + toks[i + 1];
			bi.set(key, (bi.get(key) ?? 0) + 1);
			bigramTotal++;
		}
	}
	/** @type {Map<string, number>} */
	const rowSums = new Map();
	for (const [key, count] of bi) {
		const first = key.slice(0, key.indexOf('\u0000'));
		rowSums.set(first, (rowSums.get(first) ?? 0) + count);
	}
	if (bigramTotal === 0) return { H: 0, bigramCount: 0 };
	let H = 0;
	for (const [key, count] of bi) {
		const first = key.slice(0, key.indexOf('\u0000'));
		const px1 = (rowSums.get(first) ?? 0) / bigramTotal;
		const pxy = count / bigramTotal;
		H -= pxy * Math.log2(pxy / px1);
	}
	return { H: +H.toFixed(3), bigramCount: bigramTotal };
}

// ── Lexicon statistics for generator validation ──────────────────────────────

/**
 * Statistics over the lexicon's word types (each entry once) — not over the
 * token corpus, whose mean length and entropy differ.
 * @param {{ eva: string }[]} lexicon
 * @returns {{ meanLength: number, graphEntropy: number, conditionalEntropy: number, wordCount: number }}
 */
export function computeLexiconStats(lexicon) {
	const words = lexicon.map(e => e.eva);
	const lengths = words.map(w => w.length);
	const meanLength = lengths.reduce((a, b) => a + b, 0) / lengths.length;
	const { H: graphEntropy } = computeGraphemeEntropy(words);
	const { H: conditionalEntropy } = computeConditionalEntropy(words);
	return { meanLength, graphEntropy, conditionalEntropy, wordCount: words.length };
}

/**
 * Compare generated words against the lexicon's word-type statistics.
 * @param {string[]} generatedWords
 * @param {{ eva: string }[]} lexicon
 * @returns {{ lengthDelta: number, entropyDelta: number, genMeanLength: number, lexiconMeanLength: number, genEntropy: number, lexiconEntropy: number }}
 */
export function validateGenerator(generatedWords, lexicon) {
	const lexiconStats = computeLexiconStats(lexicon);
	const genLengths = generatedWords.map(w => w.length);
	const genMeanLength = genLengths.reduce((a, b) => a + b, 0) / genLengths.length;
	const { H: genEntropy } = computeGraphemeEntropy(generatedWords);
	return {
		lengthDelta: +(genMeanLength - lexiconStats.meanLength).toFixed(2),
		entropyDelta: +(genEntropy - lexiconStats.graphEntropy).toFixed(3),
		genMeanLength: +genMeanLength.toFixed(2),
		lexiconMeanLength: +lexiconStats.meanLength.toFixed(2),
		genEntropy: +genEntropy.toFixed(3),
		lexiconEntropy: +lexiconStats.graphEntropy.toFixed(3),
	};
}

// ── Voynich-like false-positive controls ─────────────────────────────────────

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

/**
 * Mean, SD (population), min and max of per-run false-positive rates.
 * @param {number[]} rates
 */
function rateSummary(rates) {
	const mean = rates.reduce((a, b) => a + b, 0) / rates.length;
	const sd   = Math.sqrt(rates.map(r => (r - mean) ** 2).reduce((a, b) => a + b, 0) / rates.length);
	return { mean, sd, min: Math.min(...rates), max: Math.max(...rates) };
}

/**
 * The false-positive protocol on words from any source: as in runProtocol,
 * lexicon entries are redrawn (GPA-1), the rest go through analyzeWord.
 * lexiconShare reports how many first draws were lexicon entries — the part
 * of a source's words the redraw hides.
 * @param {() => string} draw
 * @param {{ eva: string }[]} lexicon
 * @param {number} wordCount
 * @param {number} runCount
 * @returns {{ mean: number, sd: number, min: number, max: number, rates: number[], lexiconShare: number }}
 */
export function runSourceProtocol(draw, lexicon, wordCount, runCount) {
	const evaSet = new Set(lexicon.map(e => e.eva));
	let lexiconFirst = 0;
	const rates = Array.from({ length: runCount }, () => {
		const words = Array.from({ length: wordCount }, () => {
			let word = draw(), i = 1;
			if (evaSet.has(word)) lexiconFirst++;
			while (i < 30 && (!word || evaSet.has(word))) { word = draw(); i++; }
			return analyzeWord(word, lexicon);
		});
		return computeRunStats(words).fpRate;
	});
	return { ...rateSummary(rates), rates, lexiconShare: lexiconFirst / (wordCount * runCount) * 100 };
}

/**
 * Voynich-like controls next to the generator: order-2 Markov text trained on
 * the corpus, and Naibbe ciphertext of a Latin plaintext. Each control draws
 * from its own RNG stream derived from the protocol seed.
 * @param {{ eva: string }[]} lexicon
 * @param {Record<string, { count: number }>} wordIndex - corpus word counts (Markov training)
 * @param {string[]} naibbeTokens
 * @param {number} wordCount
 * @param {number} runCount
 * @param {number} seed
 */
export function runControlProtocols(lexicon, wordIndex, naibbeTokens, wordCount, runCount, seed) {
	const markov = trainMarkov2(wordIndex);
	const rngMarkov = createRng(seed + 1);
	const rngNaibbe = createRng(seed + 2);
	const rngGenerator = createRng(seed + 3);
	const evaSet = new Set(lexicon.map(e => e.eva));
	const draws = wordCount * runCount;
	let generatorHits = 0;
	for (let i = 0; i < draws; i++) if (evaSet.has(generateWord(rngGenerator))) generatorHits++;
	return {
		markov: runSourceProtocol(() => generateMarkov2Word(markov, rngMarkov), lexicon, wordCount, runCount),
		naibbe: runSourceProtocol(() => naibbeTokens[Math.floor(rngNaibbe() * naibbeTokens.length)], lexicon, wordCount, runCount),
		generatorLexiconShare: generatorHits / draws * 100,
	};
}

// ── Protocol runner (10-pass process) ────────────────────────────────────────

/**
 * Runs N protocol passes and returns per-run stats plus aggregate metrics.
 * @param {{ eva: string }[]} lexicon
 * @param {number} [wordCount]
 * @param {number} [runCount]
 * @param {number|null} [seed]
 */
export function runProtocol(lexicon, wordCount = 50, runCount = 10, seed = null) {
	const rng = seed != null ? createRng(seed) : Math.random;
	const evaSet = new Set(lexicon.map(e => e.eva));
	const allRuns = Array.from({ length: runCount }, (_, i) => {
		const words = Array.from({ length: wordCount }, () => analyzeWord(generateHapax(evaSet, rng), lexicon));
		const rawWords = words.map(r => r.word);
		const { total, passed, lexhits, capped, invalid, d1count, d2count, fpRate } = computeRunStats(words);
		const { H: graphH } = computeGraphemeEntropy(rawWords);
		const { H: graphH2 } = computeConditionalEntropy(rawWords);
		const { H: wordH } = computeWordEntropy(rawWords);
		const rawUnfiltered = Array.from({ length: wordCount }, () => generateWord(rng));
		const { H: graphH_raw } = computeGraphemeEntropy(rawUnfiltered);
		return { run: i + 1, total, fpRate, passed, lexhits, capped, invalid, d1count, d2count, graphH, graphH2, wordH, graphH_raw, words: rawWords };
	});
	const { mean, sd, min, max } = rateSummary(allRuns.map(r => r.fpRate));
	const meanGraphH     = +(allRuns.reduce((a, r) => a + r.graphH, 0) / allRuns.length).toFixed(3);
	const meanGraphH2    = +(allRuns.reduce((a, r) => a + r.graphH2, 0) / allRuns.length).toFixed(3);
	const meanGraphH_raw = +(allRuns.reduce((a, r) => a + r.graphH_raw, 0) / allRuns.length).toFixed(3);
	const meanWordH      = +(allRuns.reduce((a, r) => a + r.wordH, 0) / allRuns.length).toFixed(3);
	const allGenerated = allRuns.flatMap(r => r.words);
	const genValidation = validateGenerator(allGenerated, lexicon);
	return { runs: allRuns, mean, sd, min, max, meanGraphH, meanGraphH2, meanGraphH_raw, meanWordH, genValidation };
}

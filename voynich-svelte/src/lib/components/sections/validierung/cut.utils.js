/**
 * Candidate Uniqueness Test (CUT) — Phase 1: Lexikon-CUT.
 *
 * For a given EVA token, generates all plausible readings via prefix/suffix
 * stripping against the project lexicon, scores them, and reports the dominant
 * candidate together with ambiguity metrics (topGap, candidateCount).
 *
 * Reuses PREFIX_STRIPPING/GRAMMAR_SUFFIXES (grammar.data.js), the enriched LEXICON
 * (confidenceStars/candidate/rulesApplied already computed in src/lib/index.js),
 * and TOKEN_INDEX (lexicon.meta.js) as the in-app corpus sample pool. Phase 2
 * (generative CUT) needs an EVA→Hebrew grapheme table that does not exist yet
 * and is out of scope here.
 */

import { PREFIX_STRIPPING, GRAMMAR_SUFFIXES } from '../grammar/grammar.data.js';
import { AUTO_DERIVED_RULES } from '../lexicon/lexicon.meta.js';
import { LEXICON_ALIASES } from '../lexicon/lexicon.data.js';

const PREFIXES = [...PREFIX_STRIPPING];
const SUFFIXES = GRAMMAR_SUFFIXES.map(s => s.eva.replace(/^-/, '')).sort((a, b) => b.length - a.length);
const AUTO_RULE_SET = new Set(AUTO_DERIVED_RULES);

export const MIN_ROOT_LEN = 2;

const W_ROOT_KNOWN   = 20;
const W_ROOT_UNKNOWN = -25;
const W_STARS_MULT   = 4;
const W_RULES_MULT   = 2;
const W_WORD_FAMILY  = 8;
const W_CANDIDATE    = -15;
const W_UNCERTAIN    = -15;
const W_PREFIX_DOC   = 15;
const W_SUFFIX_DOC   = 10;

// ---------------------------------------------------------------------------
// R41 — Wurzellose Konnektivformel (v9.7.10, s. R41.notes / grammar-rules.data.js R41)
//
// Ein Token, das VOLLSTÄNDIG aus der R41-Präfixkette (Relativ d- -> Konj.
// o-/qo- -> Präp. l-/k- -> Komp. op-/of-) plus genitivisch-relativischem
// Suffix (-dy/-edy/-eedy/-ody) besteht - OHNE dazwischenliegende lexikalische
// Basiswurzel - wird kompositionell als funktionaler Konnektiv gelesen statt
// mit W_ROOT_UNKNOWN bestraft.
// ---------------------------------------------------------------------------
/** @type {Map<string, {heb: string, de: string}>} */
const R41_PREFIX_GLOSS = new Map([
	['qok', { heb: 'וְכְּ', de: 'und wie' }],
	['qod', { heb: 'וְדְּ', de: 'und von' }],
	['qo',  { heb: 'וְ',   de: 'und/auch' }],
	['o',   { heb: 'עַ',   de: 'auf/bei' }],
	['l',   { heb: 'לְ',   de: 'zu/für' }],
	['k',   { heb: 'כְּ',   de: 'wie/als' }],
	['d',   { heb: 'דְּ',   de: 'von/aus' }],
	['op',  { heb: 'עַ+פֶּ', de: 'auf/an dem Mund von' }],
	['of',  { heb: 'עַ+פֶּ', de: 'auf/an dem Mund von' }],
]);
const R41_HIERARCHY_ORDER = ['d', 'o', 'qo', 'qod', 'l', 'k', 'qok', 'op', 'of'];
const R41_RELATIVE_SUFFIXES = ['eedy', 'edy', 'ody', 'dy'];
/** @type {Map<string, {heb: string, de: string}>} */
const R41_SUFFIX_GLOSS = new Map([
	['eedy', { heb: 'אֵדִּי', de: 'von/dessen (e-Variante)' }],
	['edy',  { heb: 'דִּי',  de: 'von/dessen' }],
	['ody',  { heb: 'דִּי',  de: 'von/dessen' }],
	['dy',   { heb: 'דִּي',  de: 'von/dessen' }],
]);
const W_CONNECTIVE = 0;
const W_ALIAS_RESOLVED = 8;

const ALIAS_MAP = new Map(Object.entries(LEXICON_ALIASES));

/**
 * @param {{eva: string}[]} lexicon
 * @returns {Map<string, any>}
 */
export function buildLexiconIndex(lexicon) {
	return new Map(lexicon.map(e => [e.eva, e]));
}

/**
 * @param {any} entry
 * @param {boolean} hasPrefix
 * @param {boolean} hasSuffix
 * @param {boolean} [viaAlias]
 * @returns {number}
 */
export function scoreCandidate(entry, hasPrefix, hasSuffix, viaAlias = false) {
	let score = 0;
	if (entry) {
		score += W_ROOT_KNOWN;
		score += (entry.confidenceStars ?? 0) * W_STARS_MULT;
		score += Math.min(entry.rulesApplied?.length ?? 0, 5) * W_RULES_MULT;
		if (entry.relatedTo) score += W_WORD_FAMILY;
		if (entry.candidate) score += W_CANDIDATE;
		if (entry.uncertain) score += W_UNCERTAIN;
		if (viaAlias) score += W_ALIAS_RESOLVED;
	} else {
		score += W_ROOT_UNKNOWN;
	}
	if (hasPrefix) score += W_PREFIX_DOC;
	if (hasSuffix) score += W_SUFFIX_DOC;
	return score;
}

/**
 * @typedef {{ prefix: string, root: string, suffix: string, score: number, entry: any, rules?: string[], heb?: string, de?: string, connective?: boolean, viaAlias?: string }} Candidate
 */

// ---------------------------------------------------------------------------
// R41 — Konnektiv-Kandidatenerzeugung
// ---------------------------------------------------------------------------

/**
 * Try to consume `stem` completely as 1-2 R41-hierarchy prefixes, in valid
 * order (R41_HIERARCHY_ORDER), with nothing left over.
 * Returns a list of matched prefix-eva strings or null.
 * @param {string} stem
 * @returns {string[] | null}
 */
function _matchPrefixChain(stem) {
	if (!stem) return null;
	if (R41_PREFIX_GLOSS.has(stem)) return [stem];
	const ordered = [...R41_PREFIX_GLOSS.keys()].sort((a, b) => b.length - a.length);
	for (const p1 of ordered) {
		if (!stem.startsWith(p1)) continue;
		const rest = stem.slice(p1.length);
		if (!rest || !R41_PREFIX_GLOSS.has(rest)) continue;
		const p2 = rest;
		const i1 = R41_HIERARCHY_ORDER.indexOf(p1);
		const i2 = R41_HIERARCHY_ORDER.indexOf(p2);
		if (i1 >= 0 && i2 >= 0 && i1 <= i2) return [p1, p2];
	}
	return null;
}

/**
 * R41 Nullwurzel-Konnektiv: token == Präfixkette(<=2 Layer) +
 * Relativ-/Genitiv-Suffix, mit leerem Rest dazwischen. Siehe R41.notes.
 * @param {string} token
 * @returns {Candidate[]}
 */
function _connectiveCandidates(token) {
	/** @type {Candidate[]} */
	const out = [];
	const seen = new Set();
	for (const suf of R41_RELATIVE_SUFFIXES) {
		if (!token.endsWith(suf) || token.length <= suf.length) continue;
		const stem = token.slice(0, -suf.length);
		const chain = _matchPrefixChain(stem);
		if (!chain) continue;
		const key = `${chain.join(',')}|${suf}`;
		if (seen.has(key)) continue;
		seen.add(key);
		const prefixDisp = chain.join('-');
		const prefixGloss = chain.map(p => /** @type {{heb: string, de: string}} */ (R41_PREFIX_GLOSS.get(p)));
		const suffixGloss = /** @type {{heb: string, de: string}} */ (R41_SUFFIX_GLOSS.get(suf));
		const heb = prefixGloss.map(g => g.heb).join('') + suffixGloss.heb;
		const deParts = [...prefixGloss.map(g => g.de), suffixGloss.de];
		const de = deParts.join('-');
		const score = W_CONNECTIVE + W_PREFIX_DOC + W_SUFFIX_DOC;
		out.push({
			prefix: prefixDisp,
			root: '',
			suffix: suf,
			score,
			/** @type {string[]} */ rules: ['R41'],
			entry: false,
			heb,
			de,
			connective: true,
		});
	}
	return out;
}

/**
 * @param {string} token
 * @param {Map<string, any>} lexiconIndex
 * @param {string[]} [prefixes]
 * @param {string[]} [suffixes]
 * @returns {Candidate[]}
 */
export function generateCandidates(token, lexiconIndex, prefixes = PREFIXES, suffixes = SUFFIXES) {
	const seen = new Set();
	/** @type {Candidate[]} */
	const results = [];

	/** @param {string} prefix @param {string} root @param {string} suffix */
	function tryCandidate(prefix, root, suffix) {
		const key = `${prefix}|${root}|${suffix}`;
		if (seen.has(key) || root.length < MIN_ROOT_LEN) return;
		seen.add(key);
		let entry = lexiconIndex.get(root) ?? null;
		/** @type {string | null} */
		let viaAlias = null;
		if (!entry) {
			const canonical = ALIAS_MAP.get(root);
			if (canonical) {
				entry = lexiconIndex.get(canonical) ?? null;
				if (entry) viaAlias = canonical;
			}
		}
		const score = scoreCandidate(entry, !!prefix, !!suffix, !!viaAlias);
		if (score <= 0 && !entry) return;
		results.push({ prefix, root, suffix, score, entry, viaAlias: viaAlias ?? undefined });
	}

	tryCandidate('', token, '');

	for (const p of prefixes) {
		if (token.startsWith(p) && token.length > p.length) {
			const rem = token.slice(p.length);
			tryCandidate(p, rem, '');
			for (const s of suffixes) {
				if (rem.endsWith(s) && rem.length > s.length) {
					tryCandidate(p, rem.slice(0, rem.length - s.length), s);
				}
			}
		}
	}

	for (const s of suffixes) {
		if (token.endsWith(s) && token.length > s.length) {
			tryCandidate('', token.slice(0, token.length - s.length), s);
		}
	}

	// (e) R41 Nullwurzel-Konnektiv — Präfixkette + Relativ-/Genitiv-Suffix,
	// kein Rest. Läuft unabhängig von MIN_ROOT_LEN, da hier bewusst kein
	// Wurzel-Slot existiert (s. R41.notes).
	for (const cand of _connectiveCandidates(token)) {
		const key = `R41|${cand.prefix}|${cand.suffix}`;
		if (seen.has(key)) continue;
		seen.add(key);
		results.push(cand);
	}

	results.sort((a, b) => b.score - a.score);
	return results;
}

/**
 * @param {Candidate[]} candidates
 * @returns {{ candidateCount: number, topGap: number }}
 */
export function computeMetrics(candidates) {
	const n = candidates.length;
	const topGap = n >= 2 ? +(candidates[0].score - candidates[1].score).toFixed(2)
		: n === 1 ? candidates[0].score
		: 0;
	return { candidateCount: n, topGap };
}

/**
 * Frequency-weighted sample pool: one entry per majority-agreed corpus occurrence,
 * so common tokens are drawn more often — matches OP5's "≥300 Tokens" (instances,
 * not distinct types) wording.
 * @param {Record<string, {agreedCount: number, totalCount: number}[]>} tokenIndex
 * @returns {string[]}
 */
export function buildSamplePool(tokenIndex) {
	const pool = [];
	for (const [eva, occs] of Object.entries(tokenIndex)) {
		for (const occ of occs) {
			if (occ.agreedCount / occ.totalCount > 0.5) pool.push(eva);
		}
	}
	return pool;
}

/**
 * Deterministic partial Fisher-Yates sample using an injected RNG.
 * @param {string[]} pool
 * @param {number} n
 * @param {() => number} [rng]
 * @returns {string[]}
 */
export function seededSample(pool, n, rng = Math.random) {
	const arr = pool.slice();
	const take = Math.min(n, arr.length);
	for (let i = 0; i < take; i++) {
		const j = i + Math.floor(rng() * (arr.length - i));
		[arr[i], arr[j]] = [arr[j], arr[i]];
	}
	return arr.slice(0, take);
}

/**
 * @typedef {{ token: string, candidates: Candidate[], metrics: { candidateCount: number, topGap: number } }} TokenResult
 * @typedef {{
 *   perToken: TokenResult[],
 *   sampleSize: number,
 *   distinctTypeCount: number,
 *   topGapMedian: number,
 *   top1Quote: number,
 *   ambiguityIndex: number,
 *   hotspotRules: { id: string, count: number }[],
 * }} CutProtocolResult
 */

/**
 * Scores an already-sampled token array (extracted from runCutProtocol so callers that
 * need Phase 1 and Phase 2 to run over the identical sample — e.g. CutSection.svelte —
 * can sample once and share it, instead of drawing two independent RNG sequences).
 * @param {string[]} sampled
 * @param {{eva: string}[]} lexicon
 * @returns {CutProtocolResult}
 */
export function scoreSampledTokens(sampled, lexicon) {
	const lexiconIndex = buildLexiconIndex(lexicon);

	/** @type {TokenResult[]} */
	const perToken = sampled.map(token => {
		const candidates = generateCandidates(token, lexiconIndex);
		return { token, candidates, metrics: computeMetrics(candidates) };
	});

	const gaps = perToken.map(t => t.metrics.topGap).sort((a, b) => a - b);
	const mid = Math.floor(gaps.length / 2);
	const topGapMedian = gaps.length === 0 ? 0
		: gaps.length % 2 ? gaps[mid]
		: (gaps[mid - 1] + gaps[mid]) / 2;

	const top1Quote = perToken.length
		? perToken.filter(t => t.metrics.topGap > 20).length / perToken.length * 100
		: 0;

	const ambiguityIndex = perToken.length
		? perToken.reduce((a, t) => a + t.metrics.candidateCount, 0) / perToken.length
		: 0;

	/** @type {Map<string, number>} */
	const ruleFreq = new Map();
	for (const t of perToken) {
		const winnerRules = (t.candidates[0]?.entry?.rulesApplied ?? []).filter((/** @type {string} */ r) => !AUTO_RULE_SET.has(r));
		for (const r of winnerRules) ruleFreq.set(r, (ruleFreq.get(r) ?? 0) + 1);
	}
	const hotspotRules = [...ruleFreq.entries()]
		.sort((a, b) => b[1] - a[1])
		.slice(0, 5)
		.map(([id, count]) => ({ id, count }));

	return {
		perToken,
		sampleSize: perToken.length,
		distinctTypeCount: new Set(sampled).size,
		topGapMedian: +topGapMedian.toFixed(1),
		top1Quote: +top1Quote.toFixed(0),
		ambiguityIndex: +ambiguityIndex.toFixed(1),
		hotspotRules,
	};
}

/**
 * @param {{eva: string}[]} lexicon
 * @param {Record<string, {agreedCount: number, totalCount: number}[]>} tokenIndex
 * @param {number} [sampleSize]
 * @param {() => number} [rng]
 * @returns {CutProtocolResult}
 */
export function runCutProtocol(lexicon, tokenIndex, sampleSize = 300, rng = Math.random) {
	const pool = buildSamplePool(tokenIndex);
	const sampled = seededSample(pool, sampleSize, rng);
	return scoreSampledTokens(sampled, lexicon);
}

/**
 * OP5 Phase-1 closure-check verdict (does NOT close OP5 by itself — Phase 2 is required
 * for full closure — see open-problems.data.js OP5 hypothesis).
 * @param {number} topGapMedian
 * @param {number} sampleSize
 * @returns {'ok' | 'warn' | 'fail'}
 */
export function op5Verdict(topGapMedian, sampleSize) {
	if (topGapMedian <= 15) return 'fail';
	if (topGapMedian > 20 && sampleSize >= 300) return 'ok';
	return 'warn';
}

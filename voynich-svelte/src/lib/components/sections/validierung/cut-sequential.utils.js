/**
 * Candidate Uniqueness Test (CUT) — Phase 2b: Sequenzbasierter generativer CUT.
 *
 * Phase 2 (cut-generative.utils.js) is deliberately per-token and corpus-free, by design —
 * it has to work on ANY EVA string, including synthetic/hapax tokens (see its own header
 * comment). R19 (intensification: word-repetition runs, ABAB) is inherently about
 * ADJACENT tokens within real running text, which a flat, order-less token-bag sample
 * cannot see (see plan.md). Phase 2b samples real, ordered paragraph sequences
 * (PARAGRAPH_POOL, lexicon.meta.js) instead, and checks rules across that ordering.
 * Unlike Phase 2, it therefore DOES depend on real corpus paragraphs — it isn't testing
 * "does the phonotactic model constrain an arbitrary string," it's testing "do the
 * grammar's sequence-level rules hold over real text."
 *
 * R19 is fully formalized: `detectIntensification` (lexicon.meta.js) is the same,
 * corpus-validated detector already used to auto-derive AUTO_RULE_EVIDENCE['R19'].
 *
 * R44 (consecutive short-root sequence lock) was deliberately NOT added here, despite
 * being planned initially. Empirical check before shipping (see plan.md): R40's
 * short-root cap condition alone already holds for 76.4% of distinct corpus word types,
 * so "two consecutive short-root words" fires on ~76% of ALL adjacent word pairs
 * corpus-wide — not an edge case, the overwhelmingly common one. R44's real
 * discriminating power lives almost entirely in its two exceptions (R42 genus/numerus
 * congruence, function-word exclusion), neither of which has any code anywhere to check.
 * Without them, a "flag" would just mean "76% of the running text," which isn't a defect
 * signal — same reasoning that keeps R46/R43 out of scope. Revisit only if a
 * function-word classifier and R42 congruence checker come to exist elsewhere.
 */

import { detectIntensification } from '../lexicon/lexicon.meta.js';

/** Rule IDs with actual executable logic backing this sequence-aware path. */
export const SEQUENTIAL_FORMALIZED_RULES = ['R19'];

/**
 * @typedef {{ words: string, type: '×2' | '×3' | '×4+' | 'ABAB' }} IntensificationHit
 * @typedef {{
 *   folio: string, para: string, words: string[],
 *   intensification: IntensificationHit[],
 * }} ParagraphResult
 */

/**
 * Deterministic partial Fisher-Yates sample of whole paragraphs, accumulated until the
 * cumulative token count reaches `tokenBudget` — so results stay comparable to Phase 1/2's
 * sampleSize control (which counts tokens, not paragraphs).
 * @param {{ folio: string, para: string, words: string[] }[]} pool
 * @param {number} tokenBudget
 * @param {() => number} [rng]
 * @returns {{ folio: string, para: string, words: string[] }[]}
 */
export function seededParagraphSample(pool, tokenBudget, rng = Math.random) {
	const arr = pool.slice();
	const out = [];
	let total = 0;
	for (let i = 0; i < arr.length && total < tokenBudget; i++) {
		const j = i + Math.floor(rng() * (arr.length - i));
		[arr[i], arr[j]] = [arr[j], arr[i]];
		out.push(arr[i]);
		total += arr[i].words.length;
	}
	return out;
}

/**
 * @param {{ folio: string, para: string, words: string[] }[]} paragraphs
 * @returns {ParagraphResult[]}
 */
export function analyzeParagraphs(paragraphs) {
	return paragraphs.map(({ folio, para, words }) => ({
		folio, para, words,
		intensification: detectIntensification(words),
	}));
}

/**
 * @typedef {{
 *   perParagraph: ParagraphResult[], paragraphCount: number, tokenCount: number,
 *   intensificationCount: number,
 * }} SequentialCutProtocolResult
 */

/**
 * @param {{ folio: string, para: string, words: string[] }[]} pool
 * @param {number} tokenBudget
 * @param {() => number} [rng]
 * @returns {SequentialCutProtocolResult}
 */
export function runSequentialCutProtocol(pool, tokenBudget, rng = Math.random) {
	const sampled = seededParagraphSample(pool, tokenBudget, rng);
	const perParagraph = analyzeParagraphs(sampled);

	const paragraphCount = perParagraph.length;
	const tokenCount = perParagraph.reduce((n, p) => n + p.words.length, 0);
	const intensificationCount = perParagraph.reduce((n, p) => n + p.intensification.length, 0);

	return { perParagraph, paragraphCount, tokenCount, intensificationCount };
}

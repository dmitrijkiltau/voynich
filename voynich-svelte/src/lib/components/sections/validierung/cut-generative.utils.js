/**
 * Candidate Uniqueness Test (CUT) — Phase 2: Generativer CUT.
 *
 * Unlike Phase 1 (cut.utils.js, lexicon lookup only), Phase 2 needs no LEXICON entry —
 * it produces a reading for ANY EVA token by mechanically applying only the rules that
 * are actually formalized as code: R41 (prefix hierarchy, gibberish.utils.js), R40
 * (root-length cap, gibberish.utils.js), R2 (o-position Ayin/Ḥolam, mapping.utils.js),
 * and R45 (d- relative prefix only strips before a consonant, gibberish.utils.js
 * stripPrefixes — d- before a vowel grapheme, e.g. dal/dam, stays part of the root).
 * D1/D2 phonotactic flags ride along as informational-only columns (no effect on
 * scoring or the coverage claim). All other rules (R42, R44, R46–R49, …) are NOT
 * enforced — see FORMALIZED_RULES / computeRuleCoverage, surfaced everywhere Phase 2
 * results appear so a wide result never reads as "OP5 closer to closed."
 *
 * Phase 2 uses a single deterministic prefix segmentation per token (reusing
 * stripPrefixes/checkR41, not searching alternate segmentations) — with only 4 rules
 * formalized, searching more would overclaim rule coverage.
 */

import { stripPrefixes, checkR41, analyzeRoot, CONSONANT_SET, LARYNGEAL_SET } from '../home/gibberish.utils.js';
import { transliterateToken } from '../methodology/mapping.utils.js';
import { GRAMMAR_PREFIXES } from '../grammar/grammar.data.js';

/** Rule IDs with actual executable logic backing this generative path. */
export const FORMALIZED_RULES = ['R2', 'R40', 'R41', 'R45'];

const PREFIX_GLOSS = new Map(
	GRAMMAR_PREFIXES.filter(p => p.mechanical).flatMap(p => p.surfaceForms.map(sf => [sf, p.heb ?? sf]))
);

/**
 * @param {{ id: string }[]} allRules
 * @returns {{ rulesFormalized: string[], rulesTotal: number, coverageRatio: number }}
 */
export function computeRuleCoverage(allRules) {
	const rulesTotal = allRules.length;
	return {
		rulesFormalized: FORMALIZED_RULES,
		rulesTotal,
		coverageRatio: rulesTotal ? +(FORMALIZED_RULES.length / rulesTotal).toFixed(3) : 0,
	};
}

/**
 * @typedef {{
 *   prefixes: string[], r41: {valid: boolean, reason?: string}, root: string,
 *   r40: 'cap'|'pass', d1: boolean, d2: boolean, readings: string[],
 *   branchCount: number, truncated: boolean,
 * }} GenerativeCandidate
 */

/**
 * Purely generative — no lexicon lookup. Returns null when R41 rejects the
 * prefix segmentation (mirrors gibberish.utils.js's own invalid-word handling).
 * @param {string} token
 * @param {number} [maxReadings]
 * @returns {GenerativeCandidate | null}
 */
export function generateGenerativeCandidate(token, maxReadings = 64) {
	const { prefixes, root } = stripPrefixes(token);
	const r41 = checkR41(prefixes, root);
	if (!r41.valid) return null;

	const { count, tokens: rootGraphemes } = analyzeRoot(root);
	const r40 = count <= 3 ? 'cap' : 'pass';
	const d1 = rootGraphemes.some((t, i) => i > 0 && CONSONANT_SET.has(t) && t === rootGraphemes[i - 1]);
	const d2 = rootGraphemes.some((t, i) => i > 0 && LARYNGEAL_SET.has(t) && LARYNGEAL_SET.has(rootGraphemes[i - 1]));

	const { readings: rootReadings, branchCount, truncated } = transliterateToken(root, maxReadings);
	const prefixGloss = prefixes.map(p => PREFIX_GLOSS.get(p) ?? p).join('');
	const readings = prefixGloss ? rootReadings.map(r => prefixGloss + r) : rootReadings;

	return { prefixes, r41, root, r40, d1, d2, readings, branchCount, truncated };
}

/**
 * @typedef {{ token: string, candidate: GenerativeCandidate | null }} GenerativeTokenResult
 * @typedef {{
 *   perToken: GenerativeTokenResult[], sampleSize: number, r41RejectRate: number,
 *   meanBranchCount: number, tokensWithBranching: number, truncatedCount: number,
 *   coverage: { rulesFormalized: string[], rulesTotal: number, coverageRatio: number },
 * }} GenerativeCutProtocolResult
 */

/**
 * Runs Phase 2 over an already-sampled token array (share the same sample as Phase 1
 * for an apples-to-apples comparison within one protocol run — see CutSection.svelte).
 * @param {string[]} sampledTokens
 * @param {{ id: string }[]} allRules
 * @returns {GenerativeCutProtocolResult}
 */
export function runGenerativeCutProtocol(sampledTokens, allRules) {
	const perToken = sampledTokens.map(token => ({ token, candidate: generateGenerativeCandidate(token) }));
	const valid = perToken.filter(t => t.candidate !== null);
	const n = perToken.length;

	const r41RejectRate = n ? +((n - valid.length) / n * 100).toFixed(1) : 0;
	const meanBranchCount = valid.length
		? +(valid.reduce((a, t) => a + /** @type {GenerativeCandidate} */ (t.candidate).branchCount, 0) / valid.length).toFixed(2)
		: 0;
	const tokensWithBranching = valid.filter(t => /** @type {GenerativeCandidate} */ (t.candidate).branchCount > 0).length;
	const truncatedCount = valid.filter(t => /** @type {GenerativeCandidate} */ (t.candidate).truncated).length;

	return {
		perToken,
		sampleSize: n,
		r41RejectRate,
		meanBranchCount,
		tokensWithBranching,
		truncatedCount,
		coverage: computeRuleCoverage(allRules),
	};
}

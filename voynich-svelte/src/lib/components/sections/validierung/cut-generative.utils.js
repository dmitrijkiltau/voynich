/**
 * Candidate Uniqueness Test (CUT) — Phase 2: Generativer CUT.
 *
 * Unlike Phase 1 (cut.utils.js, lexicon lookup only), Phase 2 needs no LEXICON entry —
 * it produces a reading for ANY EVA token by mechanically applying only the rules that
 * are actually formalized as code: R41 (prefix hierarchy, gibberish.utils.js), R40
 * (root-length cap, gibberish.utils.js), R2 (o-position Ayin/Ḥolam, mapping.utils.js),
 * R45 (d- relative prefix only strips before a consonant, gibberish.utils.js
 * stripPrefixes — d- before a vowel grapheme, e.g. dal/dam, stays part of the root),
 * and R65 (glyph position classes, gibberish.utils.js checkR65 — a non-initial q or an
 * edge-position e invalidates the token; checked on the ORIGINAL token, not the
 * post-prefix-strip root, see checkR65's own comment for why). R65's own text also
 * names a softer "closer" class (n/m/y preferring word-final position, ≤98/96/88 % per
 * the v9.7.11 letter-frequency audit) — that sub-clause is NOT enforced here, only the
 * two near-absolute classes (q ≥99 % initial, e ≥98 % internal) are, same
 * partial-coverage precedent as R41's own under-enforced sub-clauses.
 * D1/D2 (phonotactic warnings) are also formalized here exactly as their own text
 * specifies: computed and surfaced as a flag, but — per D1/D2.syntax's explicit
 * "Konfidenz wird nicht automatisch reduziert" — deliberately NEVER fed into a score
 * or a rejection; a Warnsystem, not a hard stop. All other rules (R42, R44, R46–R49,
 * …) are NOT enforced — see FORMALIZED_RULES / computeRuleCoverage, surfaced
 * everywhere Phase 2 results appear so a wide result never reads as "OP5 closer to
 * closed."
 *
 * Phase 2 uses a single deterministic prefix segmentation per token (reusing
 * stripPrefixes/checkR41, not searching alternate segmentations) — with only 6 rules
 * formalized, searching more would overclaim rule coverage.
 */

import { stripPrefixes, checkR41, checkR65, analyzeRoot, CONSONANT_SET, LARYNGEAL_SET } from '../home/gibberish.utils.js';
import { transliterateToken } from '../methodology/mapping.utils.js';
import { GRAMMAR_PREFIXES } from '../grammar/grammar.data.js';

/** Rule IDs with actual executable logic backing this generative path.
 * R1: qo- is a mechanical prefix glossed as Vav (וְ) — only the reading component;
 * R1's distribution clause (nur Spr. B) is NOT machine-enforced here. qok-/qod- are no
 * longer separate entries since v9.9.3 (OP14 correction) — they resolve as qo- followed
 * by the now-independent k-/d- prefixes instead of a fused compound.
 * R3/R4: word-initial y-/t- are mechanical verb prefixes (GRAMMAR_PREFIXES) — stripped
 * position-exactly, R41-constrained, and glossed as Imperfekt (יְ/תָּ) in every reading. */
export const FORMALIZED_RULES = ['R1', 'R2', 'R3', 'R4', 'R40', 'R41', 'R45', 'R65', 'D1/D2'];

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
 * Union of Phase 2 (per-token) and Phase 2b (sequence-based) formalized rules — the
 * system-wide total, distinct from computeRuleCoverage()'s Phase-2-only count. Takes
 * Phase 2b's rule list as a parameter instead of importing cut-sequential.utils.js here,
 * and is called (not read as a raw export) so STATS.cutRuleCoverage in index.js — itself
 * reached from here via gibberish.utils.js in a module cycle — never reads FORMALIZED_RULES
 * before this module has finished evaluating.
 * @param {string[]} sequentialFormalizedRules
 * @param {{ id: string }[]} allRules
 * @returns {string}
 */
export function computeTotalRuleCoverage(sequentialFormalizedRules, allRules) {
	const total = new Set([...FORMALIZED_RULES, ...sequentialFormalizedRules]).size;
	return `${total}/${allRules.length}`;
}

/**
 * @typedef {{
 *   prefixes: string[], r41: {valid: boolean, reason?: string}, root: string,
 *   r40: 'cap'|'pass', d1: boolean, d2: boolean, readings: string[],
 *   branchCount: number, truncated: boolean,
 * }} GenerativeCandidate
 */

/** @typedef {{ rule: 'R41' | 'R65', detail?: 'q' | 'e' }} RejectReason */

/**
 * Purely generative — no lexicon lookup. Returns a null candidate when either the
 * prefix/root segmentation is structurally invalid (R41) or the raw token itself
 * violates a hard glyph-position class (R65: non-initial q, edge-position e).
 * @param {string} token
 * @param {number} [maxReadings]
 * @returns {{ candidate: GenerativeCandidate | null, reject: RejectReason | null }}
 */
export function generateGenerativeCandidate(token, maxReadings = 64) {
	const r65 = checkR65(token);
	if (!r65.valid) return { candidate: null, reject: { rule: 'R65', detail: /** @type {'q'|'e'} */ (r65.reason) } };

	const { prefixes, root } = stripPrefixes(token);
	const r41 = checkR41(prefixes);
	if (!r41.valid) return { candidate: null, reject: { rule: 'R41' } };

	const { count, tokens: rootGraphemes } = analyzeRoot(root);
	const r40 = count <= 3 ? 'cap' : 'pass';
	const d1 = rootGraphemes.some((t, i) => i > 0 && CONSONANT_SET.has(t) && t === rootGraphemes[i - 1]);
	const d2 = rootGraphemes.some((t, i) => i > 0 && LARYNGEAL_SET.has(t) && LARYNGEAL_SET.has(rootGraphemes[i - 1]));

	const { readings: rootReadings, branchCount, truncated } = transliterateToken(root, maxReadings);
	const prefixGloss = prefixes.map(p => PREFIX_GLOSS.get(p) ?? p).join('');
	const readings = prefixGloss ? rootReadings.map(r => prefixGloss + r) : rootReadings;

	return { candidate: { prefixes, r41, root, r40, d1, d2, readings, branchCount, truncated }, reject: null };
}

/**
 * @typedef {{ token: string, candidate: GenerativeCandidate | null, reject: RejectReason | null }} GenerativeTokenResult
 * @typedef {{
 *   perToken: GenerativeTokenResult[], sampleSize: number, rejectRate: number,
 *   r41RejectCount: number, r65RejectCount: number,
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
	const perToken = sampledTokens.map(token => {
		const { candidate, reject } = generateGenerativeCandidate(token);
		return { token, candidate, reject };
	});
	const valid = perToken.filter(t => t.candidate !== null);
	const n = perToken.length;

	const rejectRate = n ? +((n - valid.length) / n * 100).toFixed(1) : 0;
	const r41RejectCount = perToken.filter(t => t.reject?.rule === 'R41').length;
	const r65RejectCount = perToken.filter(t => t.reject?.rule === 'R65').length;
	const meanBranchCount = valid.length
		? +(valid.reduce((a, t) => a + /** @type {GenerativeCandidate} */ (t.candidate).branchCount, 0) / valid.length).toFixed(2)
		: 0;
	const tokensWithBranching = valid.filter(t => /** @type {GenerativeCandidate} */ (t.candidate).branchCount > 0).length;
	const truncatedCount = valid.filter(t => /** @type {GenerativeCandidate} */ (t.candidate).truncated).length;

	return {
		perToken,
		sampleSize: n,
		rejectRate,
		r41RejectCount,
		r65RejectCount,
		meanBranchCount,
		tokensWithBranching,
		truncatedCount,
		coverage: computeRuleCoverage(allRules),
	};
}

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
 * or a rejection; a Warnsystem, not a hard stop.
 *
 * v9.11 audit (OP5 Abschlussbedingung b correction, todo.md 2026-08-09) added six more
 * rules after individually classifying all 60 against Phase 2's per-token, corpus-free
 * architecture — three fall out of already-formalized mechanics with no new logic, three
 * needed small, narrowly-scoped additions:
 *   - R28 (y+t combined Imperfekt intensification): already falls out of R3+R4 — both
 *     y- and t- are mechanical, R41-exempt prefixes (grammar.data.js), so stripPrefixes
 *     already peels "yt…" tokens to prefixes ['y','t'] + root without any extra code.
 *   - R50 (ee → Tsere / oo → Vav-Ḥolam, Sprache-B-Vokalklärung): already the unconditional
 *     grapheme mapping for 'ee'/'oo' in mapping.data.js (no '/' — no branching). R50(c)'s
 *     D2-suspension clause needs no code either: LARYNGEAL_SET (below) contains neither
 *     'ee' nor 'oo', so D2 already never fires on them — same vacuous-satisfaction
 *     reasoning already documented for R50's ch+[Vokal]+ol exception, see LARYNGEAL_SET.
 *   - R66 (c-Bank-Ligatur cth/ckh/cph/cfh): already implemented — BANK_CLUSTERS and the
 *     stripPrefixes bank-cluster branch (gibberish.utils.js) — just not yet counted here.
 *   - R8 (-aiin suffix diagnostic for עַיִן, R8_ROOT_EXCEPTIONS below): 'aiin' is already
 *     an unconditional compound mapping (mapping.data.js), so R8's positive claim needed
 *     no change — but its own text carves out exactly two closed-form exceptions (daiin,
 *     chaiin, established roots in their own right, not עַיִן-compounds) that WERE being
 *     misread by the generic mapping; overriding those two roots to their lexicon-established
 *     glosses is the one part of R8 that changes output. R8's second clause (-oiin as a
 *     contracted surface variant of -aiin) is NOT enforced — same partial-coverage
 *     precedent as R41/R65 above.
 *   - R59 (bare 'qo' token = standalone Vav-conjunctivum particle, distinct from R1's
 *     qo- prefix): without this, a 2-char 'qo' token never enters stripPrefixes' loop
 *     (word too short) and falls through to the generic per-grapheme reading — q (Qof) +
 *     o at a non-initial index (R2 → Ḥolam) — which is wrong; R59 special-cases the bare
 *     token to the same וְ gloss R1 already uses for the qo- prefix.
 *   - R61 (ol- "über/auf" intensification prefix): added as its own mechanical
 *     GRAMMAR_PREFIXES entry (grammar.data.js) sharing l-'s Präposition R41 slot — see
 *     that file's comment. Backed by all four lexicon.data.js examples tagged R61
 *     (olaiin, olchdaiin, olsheor, olytol), which all begin with this exact 'ol' unit.
 *
 * R17 and R30 were evaluated in the same audit and deliberately NOT added: R17 (shol
 * medial vs. sheol line-final) depends on line position AND Sprache A/B corpus context,
 * neither of which Phase 2's per-token, corpus-free architecture has access to (same
 * category of gap that kept R44 out of Phase 2b, cut-sequential.utils.js). R30 (sho- +
 * Nomen = Todesform) has exactly one lexicon.data.js example tagged R30 — shodaiin, whose
 * own morph field reads "shod + daiin" (two independent lexicon words glued together),
 * not a prefix+root split; a blind mechanical "sho" strip would also wrongly decompose
 * the unrelated, far more common shol/shol-family words. Formalizing either would need
 * a fundamentally different mechanism (line/register context; compound-word
 * segmentation) than the prefix-stripping generator implements, so counting them would
 * overclaim rule coverage — see OPEN_PROBLEMS OP5.
 *
 * All other rules (R6, R7, R9–R11, R13–R16, R18, R20–R25, …) are NOT enforced — see
 * FORMALIZED_RULES / computeRuleCoverage, surfaced everywhere Phase 2 results appear so
 * a wide result never reads as "OP5 closer to closed."
 *
 * Phase 2 uses a single deterministic prefix segmentation per token (reusing
 * stripPrefixes/checkR41, not searching alternate segmentations) — with only 15 rules
 * formalized, searching more would overclaim rule coverage.
 */

import { stripPrefixes, checkR41, checkR65, analyzeRoot, CONSONANT_SET, LARYNGEAL_SET } from '$lib/components/sections/archive/gibberish.utils.js';
import { transliterateToken } from '../methodology/mapping.utils.js';
import { GRAMMAR_PREFIXES } from '../grammar/grammar.data.js';

/** Rule IDs with actual executable logic backing this generative path.
 * R1: qo- is a mechanical prefix glossed as Vav (וְ) — only the reading component;
 * R1's distribution clause (nur Spr. B) is NOT machine-enforced here. qok-/qod- are no
 * longer separate entries since v9.9.3 (OP14 correction) — they resolve as qo- followed
 * by the now-independent k-/d- prefixes instead of a fused compound.
 * R3/R4: word-initial y-/t- are mechanical verb prefixes (GRAMMAR_PREFIXES) — stripped
 * position-exactly, R41-constrained, and glossed as Imperfekt (יְ/תָּ) in every reading.
 * R28/R50/R66/R8/R59/R61: see the header comment's v9.11 audit paragraph above. */
export const FORMALIZED_RULES = ['R1', 'R2', 'R3', 'R4', 'R8', 'R28', 'R40', 'R41', 'R45', 'R50', 'R59', 'R61', 'R65', 'R66', 'D1-D2'];

const PREFIX_GLOSS = new Map(
	GRAMMAR_PREFIXES.filter(p => p.mechanical).flatMap(p => p.surfaceForms.map(sf => [sf, p.heb ?? sf]))
);

// R8: -aiin is already an unconditional compound reading (mapping.data.js), so this only
// needs to cover the rule's own two named exceptions — daiin (דִּין, "Urteil") and chaiin
// (חַיִּין, "Leben") are established roots in their own right, not עַיִן-suffixed forms, and
// would otherwise get the generic aiin→עַיִן compound reading whenever they surface as a
// generative ROOT (e.g. after a genuine prefix strip on some other, unlexified corpus
// token — lexicon.data.js's own odaiin/qodaiin/ydaiin glosses already read them this way).
const R8_ROOT_EXCEPTIONS = new Map([
	['daiin', 'דִּין'],
	['chaiin', 'חַיִּין'],
]);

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
	// R59: bare 'qo' (2 chars) never reaches stripPrefixes' loop (word too short to strip
	// from), so without this it would fall through to the generic per-grapheme reading —
	// q (Qof) + o at a non-initial index (R2 → Ḥolam). R59 says that's wrong: standalone
	// 'qo' is the same וְ conjunctive particle as R1's qo- prefix, just with no root
	// attached — glossed identically via PREFIX_GLOSS, not decomposed further.
	if (token === 'qo') {
		const gloss = /** @type {string} */ (PREFIX_GLOSS.get('qo'));
		return {
			candidate: { prefixes: [], r41: { valid: true }, root: 'qo', r40: 'cap', d1: false, d2: false, readings: [gloss], branchCount: 0, truncated: false },
			reject: null,
		};
	}

	const r65 = checkR65(token);
	if (!r65.valid) return { candidate: null, reject: { rule: 'R65', detail: /** @type {'q'|'e'} */ (r65.reason) } };

	const { prefixes, root } = stripPrefixes(token);
	const r41 = checkR41(prefixes);
	if (!r41.valid) return { candidate: null, reject: { rule: 'R41' } };

	const { count, tokens: rootGraphemes } = analyzeRoot(root);
	const r40 = count <= 3 ? 'cap' : 'pass';
	const d1 = rootGraphemes.some((t, i) => i > 0 && CONSONANT_SET.has(t) && t === rootGraphemes[i - 1]);
	const d2 = rootGraphemes.some((t, i) => i > 0 && LARYNGEAL_SET.has(t) && LARYNGEAL_SET.has(rootGraphemes[i - 1]));

	// R8: daiin/chaiin are established roots, not עַיִן-suffixed forms (see R8_ROOT_EXCEPTIONS
	// above) — override the generic compound reading instead of calling transliterateToken.
	const r8Override = R8_ROOT_EXCEPTIONS.get(root);
	const { readings: rootReadings, branchCount, truncated } = r8Override
		? { readings: [r8Override], branchCount: 0, truncated: false }
		: transliterateToken(root, maxReadings);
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

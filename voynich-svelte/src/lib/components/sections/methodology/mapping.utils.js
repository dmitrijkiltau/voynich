/**
 * Operationalizes the mapping.data.js grapheme legend into an actual resolver.
 *
 * MAPPING entries mark grapheme-level ambiguity by convention: a `heb` value containing
 * '/' means two contextual readings exist with no formalized rule yet to pick between them
 * (e.g. 'ch' → 'כ/ח' Kaf/Ḥet, 't' → 'ת/ט' Tav/Ṭet). Only R2 (the 'o' Ayin/Ḥolam
 * word-position rule) is formalized so far — see grammar-rules.data.js R2.
 */

import { MAPPING } from './mapping.data.js';
import { tokenize } from '$lib/components/sections/validierung/random-text.utils.js';

const MAPPING_INDEX = new Map(MAPPING.map(m => [m.eva, m.heb]));

/** Graphemes with a formalized positional rule resolving their ambiguity. */
export const FORMALIZED_AMBIGUOUS_GRAPHEMES = new Set(['o']);

/**
 * Graphemes MAPPING marks as ambiguous (slash-joined heb) with no formalized rule yet.
 * Derived from MAPPING itself, not hand-maintained, so it can't drift out of sync.
 */
export const UNFORMALIZED_AMBIGUOUS_GRAPHEMES = new Set(
	MAPPING.filter(m => m.heb.includes('/') && !FORMALIZED_AMBIGUOUS_GRAPHEMES.has(m.eva)).map(m => m.eva)
);

/**
 * @typedef {{ resolved: true, heb: string } | { resolved: false, alternatives: string[] }} GraphemeResolution
 */

/**
 * Resolve a single grapheme to its Hebrew reading given its position in the word.
 * @param {string} grapheme
 * @param {number} index - position of this grapheme in the tokenized word (0 = word-initial)
 * @returns {GraphemeResolution}
 */
export function resolveGrapheme(grapheme, index) {
	// R2: "^o" → Ayin (konsonantisch) — ausnahmslos; "[wortintern]o" → Ḥolam (Vokalmarker) —
	// ausnahmslos. Kein Ermessensspielraum (grammar-rules.data.js R2).
	if (grapheme === 'o') {
		return { resolved: true, heb: index === 0 ? 'עַ' : 'ֹ' };
	}
	const heb = MAPPING_INDEX.get(grapheme);
	if (heb == null) return { resolved: false, alternatives: [] };
	if (heb.includes('/')) return { resolved: false, alternatives: heb.split('/') };
	return { resolved: true, heb };
}

/**
 * @typedef {{ readings: string[], branchCount: number, truncated: boolean }} TransliterationResult
 */

/**
 * Grapheme-by-grapheme transliteration of an EVA string. Branches (cartesian product)
 * wherever resolveGrapheme reports ambiguity. Once the running combination count would
 * exceed maxReadings, remaining ambiguous positions are resolved deterministically to
 * their first alternative (readings stay complete/well-formed; `truncated` is set).
 * @param {string} token
 * @param {number} [maxReadings]
 * @returns {TransliterationResult}
 */
export function transliterateToken(token, maxReadings = 64) {
	const graphemes = tokenize(token);
	const options = graphemes.map((g, i) => {
		const r = resolveGrapheme(g, i);
		if (r.resolved) return [r.heb];
		return r.alternatives.length ? r.alternatives : [g];
	});
	const branchCount = options.filter(opts => opts.length > 1).length;

	let readings = [''];
	let truncated = false;
	for (const opts of options) {
		if (truncated) {
			readings = readings.map(r => r + opts[0]);
			continue;
		}
		const next = readings.flatMap(r => opts.map(o => r + o));
		if (next.length > maxReadings) {
			truncated = true;
			readings = readings.map(r => r + opts[0]);
			continue;
		}
		readings = next;
	}
	return { readings, branchCount, truncated };
}

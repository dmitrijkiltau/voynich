/**
 * OP-A normalisation: edge allographs removed before any segmentation.
 *
 * A word form whose occurrences are mostly line-initial (initial share above the
 * threshold, the OP-A confinement signature) and that equals a short prefix plus an
 * attested, edge-neutral stem is rewritten to that stem. This is the corpus-wide
 * form of the edge check's MERGE/UMWIDMEN verdict (edge-check.utils.js): it needs no
 * lexicon, so it stays independent of the Hebrew reading model. Final-m has no
 * defined target form yet and is not normalised; stems that are themselves
 * line-initial are left alone, so there are no chains.
 */

import { findStem } from './edge-check.utils.js';

/**
 * @param {Map<string, import('./edge-check.utils.js').EdgeStats>} stats  from edgeStatsFromLines()
 * @param {{ threshold?: number, minCount?: number }} [opts]
 * @returns {Map<string, { stem: string, prefix: string }>} form → stem
 */
export function buildEdgeNormalization(stats, { threshold = 0.6, minCount = 5 } = {}) {
	/** @type {Map<string, { stem: string, prefix: string }>} */
	const map = new Map();
	for (const [form, s] of stats) {
		if (s.total < minCount || s.initial / s.total <= threshold) continue;
		const best = findStem(form, stats, stats, minCount);
		if (best && best.stemRatio <= threshold) map.set(form, { stem: best.stem, prefix: best.prefix });
	}
	return map;
}

/**
 * Word counts with every normalised form merged into its stem.
 * @param {Map<string, number>} counts
 * @param {Map<string, { stem: string }>} normalization
 * @returns {Map<string, number>}
 */
export function applyNormalization(counts, normalization) {
	/** @type {Map<string, number>} */
	const out = new Map();
	for (const [word, n] of counts) {
		const target = normalization.get(word)?.stem ?? word;
		out.set(target, (out.get(target) ?? 0) + n);
	}
	return out;
}

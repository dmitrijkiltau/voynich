/**
 * Rank-frequency (Zipf) statistics. MUST stay identical to the reference
 * script that produced the static curves in zipf.data.js (see its header),
 * otherwise live and reference series are not comparable.
 */

/** Fit window: ranks 1..FIT_MAX_RANK, types with f ≥ 2 only (the hapax plateau would flatten the slope). */
export const FIT_MAX_RANK = 1000;

/** Curve sampling: one point per rank step by this factor (log-spaced). */
export const CURVE_STEP = 1.12;

/**
 * @typedef {Object} ZipfStats
 * @property {number} tokens
 * @property {number} types
 * @property {number} hapax - types occurring exactly once
 * @property {number} alpha - Zipf exponent (negated log-log slope)
 * @property {number} r2 - goodness of the log-log fit
 * @property {[number, number][]} curve - [rank, relative frequency]
 * @property {{ rank: number, word: string, count: number }[]} [top] - most frequent words (live series only)
 */

/**
 * @param {Iterable<string>} tokens
 * @param {number} [topN] - also return the topN words with their counts
 * @returns {ZipfStats}
 */
export function zipfStats(tokens, topN = 0) {
	/** @type {Map<string, number>} */
	const freq = new Map();
	let n = 0;
	for (const t of tokens) {
		freq.set(t, (freq.get(t) ?? 0) + 1);
		n++;
	}
	const ranked = [...freq.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
	const counts = ranked.map(([, c]) => c);
	const v = counts.length;

	/** @type {number[]} */ const xs = [];
	/** @type {number[]} */ const ys = [];
	for (let r = 1; r <= Math.min(v, FIT_MAX_RANK); r++) {
		if (counts[r - 1] < 2) break;
		xs.push(Math.log(r));
		ys.push(Math.log(counts[r - 1]));
	}
	const mx = xs.reduce((a, b) => a + b, 0) / xs.length;
	const my = ys.reduce((a, b) => a + b, 0) / ys.length;
	let sxx = 0, sxy = 0, syy = 0;
	for (let i = 0; i < xs.length; i++) {
		sxx += (xs[i] - mx) ** 2;
		sxy += (xs[i] - mx) * (ys[i] - my);
		syy += (ys[i] - my) ** 2;
	}

	/** @type {[number, number][]} */
	const curve = [];
	for (let r = 1; Math.round(r) <= v; r *= CURVE_STEP) {
		const rank = Math.round(r);
		if (curve.at(-1)?.[0] !== rank) curve.push([rank, counts[rank - 1] / n]);
	}
	if (v && curve.at(-1)?.[0] !== v) curve.push([v, counts[v - 1] / n]);

	return {
		tokens: n,
		types: v,
		hapax: counts.filter((c) => c === 1).length,
		alpha: sxx ? -sxy / sxx : 0,
		r2: sxx && syy ? (sxy * sxy) / (sxx * syy) : 1,
		curve,
		...(topN ? { top: ranked.slice(0, topN).map(([word, count], i) => ({ rank: i + 1, word, count })) } : {}),
	};
}

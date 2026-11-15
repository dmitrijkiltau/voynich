/**
 * Edge-artifact check (OP-A): live reimplementation of the positional-confinement
 * analysis from scripts/audit_tools/lexicon_edge_check.py (corrections A1-A3 + B).
 *
 * Scans all bundled folio transcriptions (import.meta.glob, like
 * backtest.runner.js/lexicon.meta.js) and measures, per word form, which share of
 * its occurrences sits at a line edge (initial/final) instead of mid-line. The
 * check is corpus-wide: it needs no lexicon, every attested form is a candidate.
 *
 * Difference from the Python script: deriveParagraphInfo()'s majority-consensus
 * tokens across all transcribers are used (the same source as backtest.runner.js
 * for lineStart/lineEnd checks), not only the H layer. The numbers can therefore
 * deviate slightly from the percentages cited in the Python audit. That is
 * intended, not a bug.
 *
 * A1: label/marginalia registers (locus prefix L/M) and single-token lines are
 *     excluded before positions are counted (trivially at the edge).
 * A2: initial%/final% are computed and tested against the threshold separately
 *     (INITIAL-heavy vs. FINAL-heavy) instead of being mixed into one edge%.
 * A3: For INITIAL-heavy forms an edge-neutral stem is searched among the attested
 *     forms (prefix lengths 1-3). If one exists, the verdict is MERGE/UMWIDMEN
 *     (edge variant of the stem). Frequent forms (n >= protectMinCount) without such
 *     a stem get REVIEW (geschuetzt), shown as "frequent form". The verdict keys are
 *     historical; the wording lives in edge-check.content.js.
 * B:  Confinement (share of line-initial occurrences) is reported as its own column.
 */

import { deriveParagraphInfo } from '$lib/eva-utils.js';

const LABEL_REGISTERS = ['L', 'M'];
const MAX_PREFIX_LEN = 3;
const MIN_STEM_LEN = 2;

const _folioModules = /** @type {Record<string, any>} */ (
	import.meta.glob('../../../folios/*.json', { eager: true })
);

/**
 * @typedef {{ total: number, initial: number, final: number }} EdgeStats
 */

/**
 * Physical lines of the bundled corpus as word lists (certain tokens only), in
 * corpus order. Label/marginalia loci (A1) and single-token lines are left out.
 * @returns {string[][]}
 */
export function corpusLines() {
	/** @type {string[][]} */
	const lines = [];

	for (const mod of Object.values(_folioModules)) {
		const data = /** @type {any} */ (mod.default ?? mod);
		const paragraphs = /** @type {Record<string, Record<string, string>>} */ (
			data?.transcriptions?.paragraphs ?? {}
		);

		for (const [para, variants] of Object.entries(paragraphs)) {
			if (LABEL_REGISTERS.includes(para[0])) continue; // Label-/Marginalienregister (A1)
			const { tokens } = deriveParagraphInfo(para, variants);

			// Split into physical lines (mirrors Stolfi locus lines): a line ends at a
			// token flagged 'lineEnd', or at the end of the paragraph's token list.
			let lineStart = 0;
			for (let i = 0; i < tokens.length; i++) {
				const isLineBreak = tokens[i].postMarkers.includes('lineEnd');
				const isParaEnd = i === tokens.length - 1;
				if (!isLineBreak && !isParaEnd) continue;

				const line = tokens.slice(lineStart, i + 1).filter(t => !t.uncertain);
				lineStart = i + 1;
				if (line.length < 2) continue; // Einzeltoken-Zeile: kein Positionssignal (A1)
				lines.push(line.map(t => t.word));
			}
		}
	}

	return lines;
}

/**
 * Per-word edge-position stats of any set of lines (the corpus, or a control text
 * with the same line structure).
 * @param {string[][]} lines
 * @returns {Map<string, EdgeStats>}
 */
export function edgeStatsFromLines(lines) {
	/** @type {Map<string, EdgeStats>} */
	const stats = new Map();
	for (const line of lines) {
		const last = line.length - 1;
		line.forEach((word, pos) => {
			const s = stats.get(word) ?? { total: 0, initial: 0, final: 0 };
			s.total++;
			if (pos === 0) s.initial++;
			else if (pos === last) s.final++;
			stats.set(word, s);
		});
	}
	return stats;
}

/**
 * Scans the full bundled corpus once and returns per-word edge-position stats.
 * Expensive (iterates every folio/paragraph/token) — call once and cache/memoize
 * at the call site, not on every threshold change.
 * @returns {Map<string, EdgeStats>}
 */
export function buildEdgeStats() {
	return edgeStatsFromLines(corpusLines());
}

/**
 * A3: try <prefix>+<stem> splits (prefix length 1..MAX_PREFIX_LEN), return the
 * attested stem with the lowest (most edge-neutral) edge ratio.
 * @param {string} eva
 * @param {Map<string, EdgeStats>} stats
 * @param {{ has: (eva: string) => boolean }} knownForms  admissible stems (a set of forms, or the stats map for a corpus-wide search)
 * @param {number} minCount
 * @returns {{ prefix: string, stem: string, stemRatio: number } | null}
 */
export function findStem(eva, stats, knownForms, minCount) {
	/** @type {{ prefix: string, stem: string, stemRatio: number } | null} */
	let best = null;
	for (let plen = 1; plen <= Math.min(MAX_PREFIX_LEN, eva.length - MIN_STEM_LEN); plen++) {
		const stem = eva.slice(plen);
		if (stem.length < MIN_STEM_LEN || !knownForms.has(stem)) continue;
		const stemStats = stats.get(stem);
		if (!stemStats || stemStats.total < minCount) continue;
		const stemRatio = (stemStats.initial + stemStats.final) / stemStats.total;
		if (!best || stemRatio < best.stemRatio) best = { prefix: eva.slice(0, plen), stem, stemRatio };
	}
	return best;
}

/**
 * Reason behind a verdict, as data — the wording lives in edge-check.content.js.
 * @typedef {{ kind: 'merge', prefix: string, stem: string, stemRatio: number } | { kind: 'protected' }} EdgeDetail
 */

/**
 * @typedef {{
 *   eva: string, total: number, initial: number, final: number,
 *   initialRatio: number, finalRatio: number, tags: ('INITIAL'|'FINAL')[],
 *   verdict: 'MERGE/UMWIDMEN' | 'REVIEW (geschuetzt)' | 'Kandidat', detail: EdgeDetail | null,
 * }} EdgeRow
 */

/**
 * A2 (initial/final getrennt) + A3 (Morphologie-Konditionierung) + B (Konfinierung).
 * @param {string} eva
 * @param {EdgeStats} s
 * @param {Map<string, EdgeStats>} stats
 * @param {Set<string>} knownForms
 * @param {{ threshold: number, minCount: number, protectMinCount: number }} opts
 * @returns {EdgeRow | null}
 */
function classify(eva, s, stats, knownForms, { threshold, minCount, protectMinCount }) {
	const initialRatio = s.initial / s.total;
	const finalRatio = s.final / s.total;

	/** @type {('INITIAL'|'FINAL')[]} */
	const tags = [];
	if (initialRatio > threshold) tags.push('INITIAL');
	if (finalRatio > threshold) tags.push('FINAL');
	if (!tags.length) return null;

	/** @type {EdgeRow['verdict']} */
	let verdict = 'Kandidat';
	/** @type {EdgeDetail | null} */
	let detail = null;

	if (tags.includes('INITIAL')) {
		const best = findStem(eva, stats, knownForms, minCount);
		if (best && best.stemRatio <= threshold) {
			verdict = 'MERGE/UMWIDMEN';
			detail = { kind: 'merge', prefix: best.prefix, stem: best.stem, stemRatio: best.stemRatio };
		}
	}

	if (verdict === 'Kandidat' && s.total >= protectMinCount) {
		verdict = 'REVIEW (geschuetzt)';
		detail = { kind: 'protected' };
	}

	return { eva, total: s.total, initial: s.initial, final: s.final, initialRatio, finalRatio, tags, verdict, detail };
}

/**
 * @param {string[]} forms  word forms to check (e.g. all corpus forms, `[...stats.keys()]`)
 * @param {Map<string, EdgeStats>} stats  precomputed via buildEdgeStats()
 * @param {{ threshold?: number, minCount?: number, protectMinCount?: number }} [opts]
 * @returns {EdgeRow[]}
 */
export function runEdgeCheck(forms, stats, opts = {}) {
	const { threshold = 0.6, minCount = 5, protectMinCount = 50 } = opts;
	const formSet = new Set(forms);

	/** @type {EdgeRow[]} */
	const rows = [];
	for (const eva of forms) {
		const s = stats.get(eva);
		if (!s || s.total < minCount) continue;
		const row = classify(eva, s, stats, formSet, { threshold, minCount, protectMinCount });
		if (row) rows.push(row);
	}

	return rows.sort((a, b) => Math.max(b.initialRatio, b.finalRatio) - Math.max(a.initialRatio, a.finalRatio));
}

/**
 * @param {EdgeRow[]} rows
 * @returns {{ candidateCount: number, mergeCandidateCount: number }}
 */
export function edgeCandidateSummary(rows) {
	return {
		candidateCount: rows.length,
		mergeCandidateCount: rows.filter(r => r.verdict === 'MERGE/UMWIDMEN').length,
	};
}

/**
 * Control for the edge check: the corpus's own words, line lengths and word
 * frequencies, redistributed at random over the line positions. Whatever edge
 * confinement survives the shuffle is chance (small counts, frequent forms), not
 * a positional binding of the text.
 * @param {string[][]} lines
 * @param {number} runs
 * @param {() => number} rng
 * @returns {Map<string, EdgeStats>[]} one stats map per shuffle
 */
export function shuffledEdgeStats(lines, runs, rng) {
	const words = lines.flat();
	return Array.from({ length: runs }, () => {
		for (let i = words.length - 1; i > 0; i--) {
			const j = Math.floor(rng() * (i + 1));
			[words[i], words[j]] = [words[j], words[i]];
		}
		let at = 0;
		return edgeStatsFromLines(lines.map((line) => words.slice(at, (at += line.length))));
	});
}

/**
 * Candidate counts of one stats map: INITIAL-heavy forms, FINAL-heavy forms and
 * forms that are an edge variant of an edge-neutral stem. Corpus-wide, every
 * attested form is a candidate.
 * @param {Map<string, EdgeStats>} stats
 * @param {{ threshold?: number, minCount?: number, protectMinCount?: number }} [opts]
 * @returns {{ initial: number, final: number, merge: number }}
 */
export function edgeCounts(stats, opts) {
	const rows = runEdgeCheck([...stats.keys()], stats, opts);
	return {
		initial: rows.filter((r) => r.tags.includes('INITIAL')).length,
		final: rows.filter((r) => r.tags.includes('FINAL')).length,
		merge: edgeCandidateSummary(rows).mergeCandidateCount,
	};
}

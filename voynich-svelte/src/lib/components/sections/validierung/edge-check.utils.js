/**
 * Randartefakt-Check (OP-A) — Live-Reimplementierung der Positions-Konfinierungs-
 * Analyse aus scripts/audit_tools/lexicon_edge_check.py (Korrekturen A1-A3 + B).
 *
 * Scannt alle gebündelten Folio-Transkriptionen (import.meta.glob, wie
 * backtest.runner.js/lexicon.meta.js) und misst pro Lexikon-Wortform, welcher Anteil
 * ihrer Vorkommen an einer Zeilen-Randposition (initial/final) statt in der
 * Zeilenmitte liegt.
 *
 * Abweichung vom Python-Skript: hier werden deriveParagraphInfo()s
 * Mehrheits-Konsens-Tokens über alle Transkriptoren verwendet (dieselbe Quelle wie
 * backtest.runner.js für lineStart/lineEnd-Checks), nicht nur der H-Layer. Die
 * Zahlen können deshalb geringfügig von den im Python-Audit zitierten
 * Prozentwerten abweichen — das ist beabsichtigt, nicht ein Bug.
 *
 * A1: Label-/Marginalienregister (Locus-Präfix L/M) und Einzeltoken-Zeilen werden
 *     ausgeschlossen, bevor Positionen gezählt werden (trivial randständig).
 * A2: initial%/final% werden getrennt berechnet und getrennt gegen die Schwelle
 *     geprüft (INITIAL-lastig vs. FINAL-lastig), statt sie in einem Rand% zu mischen.
 * A3: Für INITIAL-lastige Formen wird nach einem randneutralen Stamm im Lexikon
 *     gesucht (Präfixlängen 1-3). Existiert er, lautet das Urteil MERGE/UMWIDMEN
 *     statt Streichung. Hochfrequente Formen (n >= protectMinCount) erhalten nie
 *     ein Streichungsurteil.
 * B:  Konfinierung (Anteil zeileninitialer Vorkommen) wird als eigene Spalte
 *     ausgewiesen.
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
 * attested lexicon stem with the lowest (most rand-neutral) edge ratio.
 * @param {string} eva
 * @param {Map<string, EdgeStats>} stats
 * @param {{ has: (eva: string) => boolean }} lexiconEvas  known stems (lexicon set, or the stats map for a corpus-wide search)
 * @param {number} minCount
 * @returns {{ prefix: string, stem: string, stemRatio: number } | null}
 */
export function findStem(eva, stats, lexiconEvas, minCount) {
	/** @type {{ prefix: string, stem: string, stemRatio: number } | null} */
	let best = null;
	for (let plen = 1; plen <= Math.min(MAX_PREFIX_LEN, eva.length - MIN_STEM_LEN); plen++) {
		const stem = eva.slice(plen);
		if (stem.length < MIN_STEM_LEN || !lexiconEvas.has(stem)) continue;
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
 * @param {Set<string>} lexiconEvas
 * @param {{ threshold: number, minCount: number, protectMinCount: number }} opts
 * @returns {EdgeRow | null}
 */
function classify(eva, s, stats, lexiconEvas, { threshold, minCount, protectMinCount }) {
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
		const best = findStem(eva, stats, lexiconEvas, minCount);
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
 * @param {string[]} lexiconEvas
 * @param {Map<string, EdgeStats>} stats  precomputed via buildEdgeStats()
 * @param {{ threshold?: number, minCount?: number, protectMinCount?: number }} [opts]
 * @returns {EdgeRow[]}
 */
export function runEdgeCheck(lexiconEvas, stats, opts = {}) {
	const { threshold = 0.6, minCount = 5, protectMinCount = 50 } = opts;
	const lexiconSet = new Set(lexiconEvas);

	/** @type {EdgeRow[]} */
	const rows = [];
	for (const eva of lexiconEvas) {
		const s = stats.get(eva);
		if (!s || s.total < minCount) continue;
		const row = classify(eva, s, stats, lexiconSet, { threshold, minCount, protectMinCount });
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

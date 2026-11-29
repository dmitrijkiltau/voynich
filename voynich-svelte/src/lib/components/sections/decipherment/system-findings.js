/**
 * Findings of the system document: corpus and text, independent of any reading model.
 * Shared by the Markdown export and the document page (which renders the same
 * Markdown), so the numbers exist once. Data comes from the validation modules; the
 * edge-glyph and image figures are counted live from the corpus.
 */

import { METRICS, MODELS, FAMILIES } from '../validierung/model-comparison.data.js';
import { modelComparisonContent } from '../validierung/model-comparison.content.js';
import { ENTROPY_STATS } from '../validierung/entropy.data.js';
import { GLYPH_POSITIONS } from '../validierung/slot-grammar.data.js';
import { corpusLines, edgeStatsFromLines } from '../validierung/edge-check.utils.js';
import { buildEdgeNormalization } from '../validierung/edge-normalize.utils.js';
import { findingsContent } from './system-findings.content.js';
import { formatFigure } from '../validierung/validation.data.js';

const _folioModules = /** @type {Record<string, any>} */ (
	import.meta.glob('../../../folios/*.json', { eager: true })
);

const ZONE_LABEL = /** @type {Record<string, string>} */ ({ radix: 'RADIX', caulis: 'CAULIS', folia: 'FOLIA', flos: 'FLOS', flosFructus: 'FLOS/FRUCTUS' });

/**
 * Counts over the folios that carry an image comparison (`iconographic`).
 * @returns {{ n: number, layout: Map<string, number>, redYes: number, redNo: number, marker: number, zones: Map<string, number>, morph: number }}
 */
function imageCounts() {
	const out = { n: 0, layout: new Map(), redYes: 0, redNo: 0, marker: 0, zones: new Map(), morph: 0 };
	for (const mod of Object.values(_folioModules)) {
		const ico = /** @type {any} */ (mod.default ?? mod)?.iconographic;
		if (!ico) continue;
		out.n++;
		const layout = ico.layoutType ?? '';
		out.layout.set(layout, (out.layout.get(layout) ?? 0) + 1);
		if (ico.hasRedStructure === true) out.redYes++;
		else if (ico.hasRedStructure === false) out.redNo++;
		if (ico.hasPlantMarker === true) out.marker++;
		if (ico.plantMorphology) out.morph++;
		for (const z of new Set(/** @type {string[]} */ (ico.textFreeZones ?? []).map((x) => x.replace('flos_fructus', 'flosFructus')))) {
			out.zones.set(z, (out.zones.get(z) ?? 0) + 1);
		}
	}
	return out;
}

/**
 * Markdown lines of the findings, from the model comparison to the open problems.
 * @param {'en'|'de'} locale
 * @param {{
 *   tbl: (headers: any[], rows: any[][]) => string,
 *   stripHtml: (html: string) => string,
 *   hapaxBlock: (locale: 'en'|'de', heading: string) => string[],
 *   manuscriptProblemsBlock: (locale: 'en'|'de', heading: string) => string[],
 * }} helpers
 *   Markdown helpers of the export modules (passed in to avoid an import cycle).
 * @returns {string[]}
 */
export function findingsLines(locale, { tbl, stripHtml, hapaxBlock, manuscriptProblemsBlock }) {
	const C = findingsContent(locale);
	const MC = modelComparisonContent(locale);
	const nf = (/** @type {number | null} */ x, /** @type {number} */ d) =>
		x == null ? '–' : x.toLocaleString(locale, { minimumFractionDigits: d, maximumFractionDigits: d });
	const s = /** @type {string[]} */ ([]);
	const add = (/** @type {string} */ t = '') => s.push(t);
	const heading = (/** @type {string} */ id, /** @type {number} */ i) => `## ${i}. ${C.sections[/** @type {keyof typeof C.sections} */ (id)]}`;

	// 1 – six statistics per model
	add(heading('comparison', 1));
	add();
	add(C.comparison.intro);
	add();
	add(tbl([MC.modelColumn, ...METRICS.map((m) => MC.metrics[m.id])], FAMILIES.flatMap((family) => [
		[`**${MC.families[family]}**`, '', '', '', '', '', ''],
		...MODELS.filter((m) => m.family === family).map((m) => [
			/** @type {Record<string, string>} */ (MC.models)[m.id], ...METRICS.map((metric) => nf(m.values[metric.id], metric.digits)),
		]),
	])));
	for (const finding of [MC.findings.language, MC.findings.hapax]) add(`- ${stripHtml(finding)}`);
	add();

	// 2 – entropy
	add(heading('entropy', 2));
	add();
	add(C.entropy.intro);
	add();
	add(tbl(C.entropy.columns, ENTROPY_STATS.map((r) => [r.label[locale], formatFigure(r.alphabet, locale), formatFigure(r.h1, locale, 3), formatFigure(r.h2, locale, 3)])));

	// 3 – positional binding
	add(heading('slots', 3));
	add();
	add(C.slots.intro);
	add();
	add(tbl(C.slots.columns, GLYPH_POSITIONS.map((g) => [g.glyph, formatFigure(g.n, locale), ...[g.ini, g.med, g.fin].map((x) => formatFigure(x, locale, 1)), formatFigure(g.kl, locale, 3)])));

	// 4 – edge glyphs, counted live
	add(heading('edge', 4));
	add();
	const lines = corpusLines();
	const normalization = buildEdgeNormalization(edgeStatsFromLines(lines));
	const tokens = lines.reduce((n, l) => n + l.length, 0);
	const stats = edgeStatsFromLines(lines);
	let changed = 0;
	/** @type {Map<string, number>} */
	const byPrefix = new Map();
	for (const [form, { prefix }] of normalization) {
		changed += stats.get(form)?.total ?? 0;
		byPrefix.set(prefix, (byPrefix.get(prefix) ?? 0) + 1);
	}
	add(C.edge.intro(normalization.size, `${nf((changed / tokens) * 100, 2)} %`, nf(lines.length, 0), nf(tokens, 0)));
	add();
	add(tbl(C.edge.prefixHead, [...byPrefix].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, 8).map(([p, n]) => [`${p}-`, n])));
	add();

	// 5 – hapax check
	for (const l of hapaxBlock(locale, heading('hapax', 5))) add(l);

	// 6 – image descriptions
	add(heading('images', 6));
	add();
	const img = imageCounts();
	add(C.images.intro(img.n));
	add();
	const R = C.images.rows;
	add(tbl(C.images.columns, [
		...[...img.layout].sort((a, b) => b[1] - a[1]).map(([k, n]) => [`${R.layout}: ${k || R.none}`, n]),
		[R.redYes, img.redYes],
		[R.redNo, img.redNo],
		[R.marker, img.marker],
		...[...img.zones].sort((a, b) => b[1] - a[1]).map(([z, n]) => [`${R.zone}: ${ZONE_LABEL[z] ?? z.toUpperCase()}`, n]),
		[R.morph, img.morph],
	]));
	add();

	// 7 – open problems about the manuscript
	for (const l of manuscriptProblemsBlock(locale, heading('problems', 7))) add(l);
	return s;
}

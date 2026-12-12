// Figures of the controlled tests. The first seven tests of the register take
// their values from model-comparison.data.js, all later ones from the generated
// test-figures.data.js. Labels live in test-figures.content.js.

import { FAMILIES, MODELS, READING_TESTS, READING_TEXTS } from './model-comparison.data.js';
import { TEST_FIGURES } from './test-figures.data.js';

/**
 * @typedef {import('./model-comparison.data.js').TestId} TestId
 * @typedef {import('./model-comparison.data.js').MetricId} MetricId
 *
 * @typedef {Object} FigurePoint
 * @property {string} entity - series of the point (colour and legend)
 * @property {number} value
 * @property {number} [lo] - lower end of the interval or band
 * @property {number} [hi]
 * @property {string} [name] - single item of a pooled row (hover label)
 * @property {string} [measure] - second encoding (filled / hollow)
 *
 * @typedef {{ id: string, emphasis?: boolean, points: FigurePoint[] }} FigureRow
 *
 * @typedef {Object} FigureData
 * @property {string} id - unique within its test
 * @property {number} step - tick distance
 * @property {number} digits
 * @property {[number, number]} [domain]
 * @property {number} [marker] - reference value drawn across all rows
 * @property {FigureRow[]} rows
 */

/** Colour per series. */
export const ENTITY_COLORS = {
	voynich: 'var(--chart-voynich)',
	natural: 'var(--chart-wlc)',
	cipher: 'var(--chart-cipher)',
	control: 'var(--chart-control)',
	model: 'var(--chart-medieval)',
	mapping: 'var(--chart-mishnah)',
	line: 'var(--chart-wlc)',
	rest: 'var(--chart-medieval)',
	synthetic: 'var(--chart-control)',
	shuffle: 'var(--chart-control)',
	E0: 'var(--chart-control)',
	E1: 'var(--chart-medieval)',
	E2: 'var(--chart-mishnah)',
	F: 'var(--chart-control)',
	G: 'var(--chart-medieval)',
	prose: 'var(--chart-wlc)',
	chapters: 'var(--chart-medieval)',
	syllable: 'var(--chart-medieval)',
	syllablePos: 'var(--chart-mishnah)',
	words: 'var(--chart-wlc)',
};

/** Series of a model-comparison row, by its family. */
const FAMILY_ENTITY = { manuscript: 'voynich', cipher: 'cipher', mapping: 'mapping', plaintext: 'natural', control: 'control' };

/** @param {string} id @param {number} step @param {string[]} ids model rows below the manuscript @param {MetricId} metric */
function modelFigure(id, step, ids, metric, digits = 3) {
	const rows = ['voynich', ...ids].map((modelId) => {
		const model = /** @type {import('./model-comparison.data.js').ModelRow} */ (MODELS.find((m) => m.id === modelId));
		return {
			id: modelId,
			emphasis: modelId === 'voynich',
			points: [{ entity: FAMILY_ENTITY[model.family], value: /** @type {number} */ (model.values[metric]) }],
		};
	});
	return { id, step, digits, rows };
}

/**
 * One statistic over all models: a row per family, a dot per model, the
 * manuscript value ruled across all rows.
 * @param {MetricId} metric @param {number} step @param {number} digits
 * @returns {FigureData}
 */
export function metricFigure(metric, step, digits) {
	const rows = FAMILIES.flatMap((family) => {
		const points = MODELS.filter((m) => m.family === family).flatMap((m) => {
			const value = m.values[metric];
			return value == null ? [] : [{ entity: FAMILY_ENTITY[family], value, name: m.id }];
		});
		return points.length ? [{ id: family, emphasis: family === 'manuscript', points }] : [];
	});
	return { id: metric, step, digits, marker: MODELS[0].values[metric] ?? undefined, rows };
}

/**
 * One row per text of the reading tests; texts without a value are left out.
 * @param {string} id @param {number} step @param {number} digits
 * @param {Array<{ metric: string, measure?: string }>} series
 * @param {[number, number]} [domain]
 */
function readingFigure(id, step, digits, series, domain) {
	const rows = READING_TEXTS.flatMap((text) => {
		const points = series.flatMap(({ metric, measure }) => {
			const value = READING_TESTS.find((t) => t.id === metric)?.values[text];
			const entity = text === 'voynich' ? 'voynich' : text === 'naibbe' ? 'cipher' : 'control';
			return value == null ? [] : [{ entity, value, ...(measure ? { measure } : {}) }];
		});
		return points.length ? [{ id: text, emphasis: text === 'voynich' && series.length === 1, points }] : [];
	});
	return { id, step, digits, domain, rows };
}

/** @param {TestId} test */
const modelsOf = (test) => MODELS.filter((m) => m.test === test && m.family !== 'manuscript').map((m) => m.id);

/** @type {Partial<Record<TestId, FigureData[]>>} */
const APP_FIGURES = {
	'encoding': [modelFigure('h2', 0.5, modelsOf('encoding'), 'h2')],
	'method-step1': [readingFigure('hits', 10, 1, [{ metric: 'cutConfident', measure: 'cutConfident' }, { metric: 'lexiconHit', measure: 'lexiconHit' }], [0, 70])],
	'blind-coherence': [
		readingFigure('coherence', 1, 2, [{ metric: 'coherence' }], [1, 5]),
		readingFigure('real-text', 10, 0, [{ metric: 'realText' }], [0, 50]),
	],
	'naibbe-hebrew': [
		modelFigure('hapax', 0.1, modelsOf('naibbe-hebrew'), 'hapax'),
		modelFigure('alpha', 0.05, modelsOf('naibbe-hebrew'), 'alpha'),
	],
	'naibbe-genesis': [
		modelFigure('hapax', 0.1, modelsOf('naibbe-genesis'), 'hapax'),
		modelFigure('alpha', 0.05, modelsOf('naibbe-genesis'), 'alpha'),
	],
	'reversible-code': [
		modelFigure('h2', 0.5, ['cipher-latin-pliny', 'mapping-reversible-code'], 'h2'),
		modelFigure('posmi', 0.1, ['cipher-latin-pliny', 'mapping-reversible-code'], 'posMI'),
	],
	'reversible-code-2': [
		modelFigure('h2', 0.5, ['cipher-latin-pliny', 'mapping-reversible-code-2'], 'h2'),
		modelFigure('posmi', 0.1, ['cipher-latin-pliny', 'mapping-reversible-code-2'], 'posMI'),
	],
};

/**
 * Figures of one test, in display order.
 * @param {TestId} test
 * @returns {FigureData[]}
 */
export function testFigures(test) {
	return APP_FIGURES[test] ?? TEST_FIGURES[test] ?? [];
}

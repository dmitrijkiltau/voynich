// Model comparison: every candidate model for how the Voynich text came about,
// measured with the same six statistics as the manuscript. Static results of
// the controlled tests of 28.10.2026 (verbose cipher with several plaintexts,
// Hebrew through the project mapping, word- and sentence-level reading tests)
// and of 14.11.2026 (complete, reversible Hebrew codes), 15.11.2026 (equal-size comparison with natural texts)
// and 23. to 26.11.2026 (head tokens, word codebook, copy mechanisms, word-order structure within the line,
// valid intervals for the replication, its line part and remainder, and a generator without plaintext
// with edge mechanisms, the line measures against handwritten prose, copy models for the local repetition,
// and a coupling test of images and text), and 28. and 29.11.2026 (repetition per page, syllables as
// manuscript words); not derivable from the folio data, hence stored as data constants. Labels and prose
// live in model-comparison.content.js.

/**
 * @typedef {'h1'|'h2'|'posMI'|'alpha'|'hapax'|'meanLen'} MetricId
 * @typedef {'manuscript'|'cipher'|'mapping'|'plaintext'|'control'} ModelFamily
 * @typedef {'encoding'|'method-step1'|'blind-coherence'|'naibbe-hebrew'|'naibbe-genesis'|'reversible-code'|'reversible-code-2'|'mechanism-test'|'equal-size'|'language-split'|'head-removal'|'word-codebook'|'copy-mechanism'|'slot-dependency'|'line-order-model'|'section-replication'|'replication-intervals'|'replication-contrasts'|'section-generator'|'edge-generator'|'scribal-lines'|'local-repetition'|'image-coupling'|'page-repetition'|'syllable-code'|'reference'} TestId
 *
 * @typedef {Object} ModelRow
 * @property {string} id
 * @property {ModelFamily} family
 * @property {TestId} test - the test the values come from
 * @property {Record<MetricId, number | null>} values - null = not measured
 *
 * @typedef {'cutConfident'|'lexiconHit'|'coherence'|'realText'} ReadingMetricId
 * @typedef {'voynich'|'markov'|'naibbe'|'generator'|'shuffle'|'random'} ReadingTextId
 *
 * @typedef {Object} RegisteredTest
 * @property {Exclude<TestId, 'reference'>} id
 * @property {string} date - ISO date of the run
 * @property {boolean} preregistered - decision rule fixed before the run
 * @property {string | string[]} [hash] - SHA-256 of the frozen design (first 8 hex digits); one per frozen design when a register entry joins several runs
 * @property {'against'|'undecided'} verdict - for the Hebrew reading model
 */

/** Metric order and display precision. @type {Array<{ id: MetricId, digits: number }>} */
export const METRICS = [
	{ id: 'h1', digits: 3 },
	{ id: 'h2', digits: 3 },
	{ id: 'posMI', digits: 3 },
	{ id: 'alpha', digits: 3 },
	{ id: 'hapax', digits: 3 },
	{ id: 'meanLen', digits: 2 },
];

/**
 * Model rows, manuscript first. The Voynich reference is the mean of ten
 * random 34,000-token samples of the consensus corpus; cipher rows are means
 * over ten seeds of the first 34,000 cipher tokens.
 * @type {ModelRow[]}
 */
export const MODELS = [
	{ id: 'voynich', family: 'manuscript', test: 'naibbe-hebrew', values: { h1: 3.863, h2: 2.116, posMI: 0.696, alpha: 1.011, hapax: 0.669, meanLen: 4.997 } },

	{ id: 'cipher-latin-pliny', family: 'cipher', test: 'naibbe-hebrew', values: { h1: 3.867, h2: 2.007, posMI: 0.689, alpha: 0.913, hapax: 0.413, meanLen: 5.239 } },
	{ id: 'cipher-hebrew-mishnah', family: 'cipher', test: 'naibbe-hebrew', values: { h1: 3.866, h2: 2.030, posMI: 0.684, alpha: 0.943, hapax: 0.464, meanLen: 5.274 } },
	{ id: 'cipher-hebrew-mishneh-torah', family: 'cipher', test: 'naibbe-hebrew', values: { h1: 3.864, h2: 2.018, posMI: 0.688, alpha: 0.930, hapax: 0.456, meanLen: 5.261 } },
	{ id: 'cipher-italian-dante', family: 'cipher', test: 'naibbe-hebrew', values: { h1: 3.864, h2: 2.018, posMI: 0.678, alpha: 0.897, hapax: 0.361, meanLen: 5.223 } },
	{ id: 'cipher-hebrew-genesis', family: 'cipher', test: 'naibbe-genesis', values: { h1: 3.866, h2: 2.010, posMI: 0.699, alpha: 0.936, hapax: 0.451, meanLen: 5.272 } },
	{ id: 'cipher-latin-genesis', family: 'cipher', test: 'naibbe-genesis', values: { h1: 3.865, h2: 2.001, posMI: 0.696, alpha: 0.918, hapax: 0.409, meanLen: 5.242 } },
	{ id: 'cipher-german-genesis', family: 'cipher', test: 'naibbe-genesis', values: { h1: 3.839, h2: 1.977, posMI: 0.683, alpha: 0.947, hapax: 0.430, meanLen: 5.405 } },

	{ id: 'mapping-table-wlc', family: 'mapping', test: 'encoding', values: { h1: 3.829, h2: 3.162, posMI: 0.260, alpha: 0.802, hapax: 0.654, meanLen: 6.38 } },
	{ id: 'mapping-lexicon-wlc', family: 'mapping', test: 'encoding', values: { h1: 3.984, h2: 3.231, posMI: 0.262, alpha: 0.817, hapax: 0.634, meanLen: 4.75 } },
	{ id: 'mapping-lexicon-onkelos', family: 'mapping', test: 'encoding', values: { h1: 4.010, h2: 3.152, posMI: 0.263, alpha: 0.852, hapax: 0.554, meanLen: 4.93 } },
	{ id: 'mapping-lexicon-mishneh-torah', family: 'mapping', test: 'encoding', values: { h1: 3.847, h2: 3.049, posMI: 0.372, alpha: 0.859, hapax: 0.569, meanLen: 4.32 } },
	{ id: 'mapping-reversible-code', family: 'mapping', test: 'reversible-code', values: { h1: 3.817, h2: 2.859, posMI: 0.314, alpha: 0.855, hapax: 0.605, meanLen: 8.20 } },
	{ id: 'mapping-reversible-code-2', family: 'mapping', test: 'reversible-code-2', values: { h1: 3.855, h2: 2.949, posMI: 0.295, alpha: 0.855, hapax: 0.605, meanLen: 8.02 } },

	{ id: 'plaintext-wlc-unvocalized', family: 'plaintext', test: 'encoding', values: { h1: 4.232, h2: 3.896, posMI: 0.265, alpha: 0.816, hapax: 0.621, meanLen: 3.92 } },
	{ id: 'plaintext-wlc-niqqud', family: 'plaintext', test: 'encoding', values: { h1: 4.833, h2: 3.338, posMI: 0.376, alpha: 0.802, hapax: 0.698, meanLen: 7.31 } },

	{ id: 'control-generator', family: 'control', test: 'reference', values: { h1: 3.811, h2: 2.451, posMI: null, alpha: 0.405, hapax: 0.691, meanLen: 6.51 } },
];

/** Family order in the table. @type {ModelFamily[]} */
export const FAMILIES = ['manuscript', 'cipher', 'mapping', 'plaintext', 'control'];

/** Text order in the reading-test table. @type {ReadingTextId[]} */
export const READING_TEXTS = ['voynich', 'markov', 'naibbe', 'generator', 'shuffle', 'random'];

/**
 * The same reading pipeline (lexicon lookup, CUT decomposition, word-by-word
 * glosses) applied to the manuscript and to texts without a Hebrew message.
 * Percentages of tokens (cutConfident, lexiconHit, realText) or mean rating
 * 1–5 (coherence); null = not part of that test.
 * @type {Array<{ id: ReadingMetricId, test: TestId, unit: '%' | '', digits: number, values: Record<ReadingTextId, number | null> }>}
 */
export const READING_TESTS = [
	{ id: 'cutConfident', test: 'method-step1', unit: '%', digits: 1, values: { voynich: 53.4, markov: 52.5, naibbe: 47.8, generator: 8.0, shuffle: 9.6, random: 3.6 } },
	{ id: 'lexiconHit', test: 'method-step1', unit: '%', digits: 1, values: { voynich: 59.0, markov: 57.7, naibbe: 50.7, generator: 4.2, shuffle: 12.3, random: 5.0 } },
	{ id: 'coherence', test: 'blind-coherence', unit: '', digits: 2, values: { voynich: 2.20, markov: 2.30, naibbe: 1.97, generator: null, shuffle: null, random: null } },
	{ id: 'realText', test: 'blind-coherence', unit: '%', digits: 0, values: { voynich: 23, markov: 10, naibbe: 7, generator: null, shuffle: null, random: null } },
];

/** Controlled tests behind the comparison, in the order they were run. @type {RegisteredTest[]} */
export const TEST_REGISTER = [
	{ id: 'encoding', date: '2026-10-28', preregistered: false, verdict: 'against' },
	{ id: 'method-step1', date: '2026-10-28', preregistered: false, verdict: 'against' },
	{ id: 'blind-coherence', date: '2026-10-28', preregistered: true, verdict: 'against' },
	{ id: 'naibbe-hebrew', date: '2026-10-28', preregistered: true, hash: 'a2a07257', verdict: 'undecided' },
	{ id: 'naibbe-genesis', date: '2026-10-28', preregistered: true, hash: 'e4d92f8f', verdict: 'undecided' },
	{ id: 'reversible-code', date: '2026-11-14', preregistered: true, hash: '72412777', verdict: 'against' },
	{ id: 'reversible-code-2', date: '2026-11-14', preregistered: true, hash: 'c9ac93ad', verdict: 'against' },
	{ id: 'mechanism-test', date: '2026-11-14', preregistered: true, hash: '396fc47d', verdict: 'undecided' },
	{ id: 'equal-size', date: '2026-11-15', preregistered: true, hash: '5c6f3afb', verdict: 'undecided' },
	{ id: 'language-split', date: '2026-11-15', preregistered: true, hash: '9337bb3a', verdict: 'undecided' },
	{ id: 'head-removal', date: '2026-11-23', preregistered: false, verdict: 'undecided' },
	{ id: 'word-codebook', date: '2026-11-23', preregistered: true, hash: 'e33a2c15', verdict: 'undecided' },
	{ id: 'copy-mechanism', date: '2026-11-23', preregistered: true, hash: 'a42d16cd', verdict: 'undecided' },
	{ id: 'slot-dependency', date: '2026-11-23', preregistered: true, hash: '4904465c', verdict: 'undecided' },
	{ id: 'line-order-model', date: '2026-11-23', preregistered: true, hash: '6fd363db', verdict: 'undecided' },
	{ id: 'section-replication', date: '2026-11-24', preregistered: true, hash: ['c6c56057', '6a93f01a'], verdict: 'undecided' },
	{ id: 'replication-intervals', date: '2026-11-24', preregistered: true, hash: '42791b0c', verdict: 'undecided' },
	{ id: 'replication-contrasts', date: '2026-11-25', preregistered: true, hash: '00b1d64d', verdict: 'undecided' },
	{ id: 'section-generator', date: '2026-11-26', preregistered: true, hash: '0e2e3dc6', verdict: 'undecided' },
	{ id: 'edge-generator', date: '2026-11-26', preregistered: true, hash: '1f44b53d', verdict: 'undecided' },
	{ id: 'scribal-lines', date: '2026-11-26', preregistered: true, hash: '9c861c7e', verdict: 'undecided' },
	{ id: 'local-repetition', date: '2026-11-26', preregistered: true, hash: 'c91b5f09', verdict: 'undecided' },
	{ id: 'image-coupling', date: '2026-11-28', preregistered: true, hash: '41383024', verdict: 'undecided' },
	{ id: 'page-repetition', date: '2026-11-28', preregistered: true, hash: '38b4c092', verdict: 'undecided' },
	{ id: 'syllable-code', date: '2026-11-29', preregistered: true, hash: 'e861fa52', verdict: 'undecided' },
];

/** Research-state counts shared by the stats bar and the default page footer. */
export const MODEL_COUNT = MODELS.length - 1;
export const TEST_COUNT = TEST_REGISTER.length;
export const PREREGISTERED_COUNT = TEST_REGISTER.filter((t) => t.preregistered).length;

/**
 * Non-manuscript model closest to the manuscript on one metric.
 * @param {MetricId} metric
 * @returns {ModelRow | undefined}
 */
export function closestModel(metric) {
	const target = MODELS[0].values[metric];
	if (target == null) return undefined;
	/** @type {ModelRow | undefined} */
	let best;
	for (const m of MODELS.slice(1)) {
		const v = m.values[metric];
		if (v == null) continue;
		if (!best || Math.abs(v - target) < Math.abs(/** @type {number} */ (best.values[metric]) - target)) best = m;
	}
	return best;
}

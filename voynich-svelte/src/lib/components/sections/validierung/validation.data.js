/**
 * Shared verdict data for the validation page: numeric pass/warn/fail
 * thresholds (single source for the checks' own verdicts and the overview's
 * threshold scales), the release snapshot of the seeded client-side protocols,
 * and the grouping of checks on the overview board.
 */

/**
 * @typedef {'pass'|'warn'|'fail'|'neutral'|'pending'} StatusLevel
 *
 * @typedef {Object} ValidationStatus
 * @property {StatusLevel} level
 * @property {string} label - short badge text (verdict, α, count, OP id)
 * @property {number} [value] - headline metric, positioned on the check's threshold scale
 * @property {string} [display] - headline metric formatted for the overview
 * @property {StatusSource} [source] - where the overview's value comes from
 *
 * @typedef {'live'|'data'|'snapshot'|'reference'} StatusSource
 *   live: the check ran in this session · data: derived from the current data files
 *   snapshot: RELEASE_SNAPSHOT (seeded protocol, not yet run) · reference: static audit tables
 *
 * @typedef {Object} RunField - numeric parameter input of a check (RunControls.svelte)
 * @property {string} id - input id, unique on the page
 * @property {string} label
 * @property {() => number} get
 * @property {(value: number) => void} set
 * @property {number} [min]
 * @property {number} [max]
 * @property {number} [step]
 *
 * @typedef {{ upTo: number, level: 'pass'|'warn'|'fail', inclusive?: boolean }} ThresholdZone
 *
 * @typedef {Object} ThresholdScale
 * @property {[number, number]} domain - visible range; values outside are clamped to the edge
 * @property {ThresholdZone[]} zones - ascending; a value falls into the first zone it stays below (or reaches, if inclusive)
 * @property {string} [unit]
 */

/** CUT test (OP5): TopGap median — critical ≤ 15, target > 20 at N ≥ 300. */
const CUT_FAIL = 15;
const CUT_TARGET = 20;

/** Gibberish test: mean false-positive rate — target ≤ 10 %, abort > 15 %. */
const GIBBERISH_TARGET = 10;
const GIBBERISH_ABORT = 15;

export const THRESHOLDS = {
	cut: {
		/** @type {[number, number]} */
		domain: [0, 30],
		/** @type {ThresholdZone[]} */
		zones: [
			{ upTo: CUT_FAIL, inclusive: true, level: 'fail' },
			{ upTo: CUT_TARGET, inclusive: true, level: 'warn' },
			{ upTo: Infinity, level: 'pass' },
		],
		target: CUT_TARGET,
		minSampleSize: 300,
	},
	/** CUT test (OP5), after collapsing equivalent readings: exclusivity rate — critical < 60 %, target ≥ 80 %, citable from N ≥ 1000 analyzable tokens. */
	cutExclusivity: {
		/** @type {[number, number]} */
		domain: [0, 100],
		unit: '%',
		/** @type {ThresholdZone[]} */
		zones: [
			{ upTo: 60, level: 'fail' },
			{ upTo: 80, level: 'warn' },
			{ upTo: Infinity, level: 'pass' },
		],
		minSampleSize: 1000,
	},
	gibberish: {
		/** @type {[number, number]} */
		domain: [0, 25],
		unit: '%',
		/** @type {ThresholdZone[]} */
		zones: [
			{ upTo: GIBBERISH_TARGET, inclusive: true, level: 'pass' },
			{ upTo: GIBBERISH_ABORT, inclusive: true, level: 'warn' },
			{ upTo: Infinity, level: 'fail' },
		],
		abort: GIBBERISH_ABORT,
	},
	segmentation: {
		/** @type {[number, number]} */
		domain: [0, 100],
		unit: '%',
		/** @type {ThresholdZone[]} */
		zones: [
			{ upTo: 40, level: 'fail' },
			{ upTo: 70, level: 'warn' },
			{ upTo: Infinity, level: 'pass' },
		],
	},
	zipf: {
		/** @type {[number, number]} */
		domain: [0.5, 1.5],
		// Natural-language band: α near 1 with a clean log-log fit.
		/** @type {ThresholdZone[]} */
		zones: [
			{ upTo: 0.8, level: 'warn' },
			{ upTo: 1.2, inclusive: true, level: 'pass' },
			{ upTo: Infinity, level: 'warn' },
		],
		minR2: 0.95,
	},
};

/**
 * Level of the zone a value falls into.
 * @param {{ zones: ThresholdZone[] }} scale
 * @param {number} value
 * @returns {'pass'|'warn'|'fail'}
 */
export function zoneLevel(scale, value) {
	const zone = scale.zones.find((z) => (z.inclusive ? value <= z.upTo : value < z.upTo));
	return (zone ?? scale.zones[scale.zones.length - 1]).level;
}

/**
 * Legend text per zone, derived from the numeric zones so the labels can never
 * drift from the verdict logic: "≤ 15", "15–20", "> 20". `names` gives each
 * level's word, `notes` an optional addendum for conditions outside the scale
 * (minimum sample size). A level covering several zones lists every range.
 * @param {ThresholdScale} scale
 * @param {Partial<Record<'pass'|'warn'|'fail', string>>} names
 * @param {{ locale?: string, notes?: Partial<Record<'pass'|'warn'|'fail', string>> }} [options]
 * @returns {Partial<Record<'pass'|'warn'|'fail', string>>}
 */
export function zoneLabels(scale, names, { locale = 'de', notes = {} } = {}) {
	const unit = scale.unit ? ` ${scale.unit}` : '';
	/** @param {number} v */
	const num = (v) => v.toLocaleString(locale);

	/** @type {Partial<Record<'pass'|'warn'|'fail', string[]>>} */
	const ranges = {};
	scale.zones.forEach((zone, i) => {
		const prev = scale.zones[i - 1];
		const range = !prev ? `${zone.inclusive ? '≤' : '<'} ${num(zone.upTo)}`
			: zone.upTo === Infinity ? `${prev.inclusive ? '>' : '≥'} ${num(prev.upTo)}`
			: `${num(prev.upTo)}–${num(zone.upTo)}`;
		(ranges[zone.level] ??= []).push(`${range}${unit}`);
	});

	return Object.fromEntries(Object.entries(ranges).flatMap(([level, list]) => {
		const key = /** @type {'pass'|'warn'|'fail'} */ (level);
		if (!names[key]) return [];
		return [[key, [names[key], list.join(' / '), notes[key]].filter(Boolean).join(' ')]];
	}));
}

/**
 * Backtest verdict: Type I (frozen predictions) is the load-bearing claim, so
 * any regression there fails; Type II documents accepted historical
 * non-matches, so a partial rate only warns.
 * @param {number} pctI
 * @param {number} pctII
 * @returns {'pass'|'warn'|'fail'}
 */
export function backtestLevel(pctI, pctII) {
	return pctI < 100 ? 'fail' : pctII < 100 ? 'warn' : 'pass';
}

/**
 * Zipf verdict: α inside the natural-language band and a clean fit.
 * @param {number} alpha
 * @param {number} r2
 * @returns {'pass'|'warn'}
 */
export function zipfLevel(alpha, r2) {
	return zoneLevel(THRESHOLDS.zipf, alpha) === 'pass' && r2 >= THRESHOLDS.zipf.minR2 ? 'pass' : 'warn';
}

/**
 * Release snapshot of the seeded client-side protocols — shown on the overview
 * (and cited in STATS) until a check is run live in the current session.
 * Re-measure after every lexicon or grammar change: /api/cut?sampleSize=300&seed=42
 * (phase1.topGapMedian) and /api/gibberish/protocol?seed=42 (protocol.mean, controls).
 */
export const RELEASE_SNAPSHOT = {
	seed: 42,
	cut: { topGapMedian: 22, sampleSize: 300 },
	// Generator rate plus the Voynich-like controls (same seed, 50 words × 10 runs).
	gibberish: { meanRate: 11.8, controls: { markov: 7.8, naibbe: 1.4 } },
};

/**
 * Overview board groups, in display order. The flattened order is also the
 * prev/next order of the check views (and of the nav entries in nav.data.js).
 * @type {Array<{ id: 'models'|'prediction'|'ambiguity'|'morphology'|'fingerprint'|'problems', checks: string[] }>}
 */
export const CHECK_GROUPS = [
	{ id: 'models', checks: ['model-comparison'] },
	{ id: 'prediction', checks: ['backwards-test'] },
	{ id: 'ambiguity', checks: ['cut', 'gibberish'] },
	{ id: 'morphology', checks: ['segmentation', 'edge-check', 'slot-grammar', 'word-length'] },
	{ id: 'fingerprint', checks: ['entropy', 'zipf'] },
	{ id: 'problems', checks: ['open-problems'] },
];

/** Scale shown on the overview tile, for checks with a numeric criterion. @type {Record<string, ThresholdScale>} */
export const CHECK_SCALES = {
	cut: THRESHOLDS.cut,
	gibberish: THRESHOLDS.gibberish,
	segmentation: THRESHOLDS.segmentation,
	zipf: THRESHOLDS.zipf,
};

/**
 * Number from a German-formatted reference figure as stored in the static
 * audit tables ('2,11', '−0,094', '37.049'); NaN for placeholders like '–'.
 * @param {string} figure
 * @returns {number}
 */
export function parseFigure(figure) {
	const clean = String(figure).replace(/\./g, '').replace(',', '.').replace('−', '-').replace(/[^\d.+-]/g, '');
	return clean ? Number(clean) : NaN;
}

/**
 * Chart colour per corpus, the same in every validation chart (tokens in
 * _tokens.css, validated together). The control corpus is the neutral ink;
 * the cipher model (Naibbe) is a competing explanation, not a control.
 * @type {Record<string, string>}
 */
export const CORPUS_COLORS = {
	voynich: 'var(--chart-voynich)',
	wlc: 'var(--chart-wlc)',
	mishnah: 'var(--chart-mishnah)',
	medieval: 'var(--chart-medieval)',
	targum: 'var(--chart-targum)',
	arabic: 'var(--chart-arabic)',
	cipher: 'var(--chart-cipher)',
	control: 'var(--chart-control)',
};

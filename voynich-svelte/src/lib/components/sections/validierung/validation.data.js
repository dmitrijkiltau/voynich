/**
 * Shared verdict data for the validation page: numeric pass/warn/fail
 * thresholds (single source for the checks' own verdicts and the overview's
 * threshold scales), the seed of the client-side protocols,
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
 * @typedef {'live'|'data'|'seeded'|'reference'} StatusSource
 *   live: the check ran in this session · data: derived from the current data files
 *   seeded: protocol run at RELEASE_RUN (same as the check's first run) · reference: static audit tables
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
		/** The abort threshold applies per run: the protocol fails once more than this share of runs exceeds it. */
		maxAbortRunShare: 0.2,
	},
	/**
	 * Control margin: a manuscript figure counts as evidence for a model only when
	 * it exceeds every control text by at least this many points of the same unit;
	 * otherwise it describes the pipeline, not the text (OP15).
	 */
	controlMargin: 5,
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
 * Gibberish protocol verdict: the mean false-positive rate's zone, with the
 * per-run abort threshold made effective: more than `maxAbortRunShare` of the
 * runs over the abort threshold fails the protocol even when the mean does not.
 * @param {number} mean
 * @param {number[]} rates - per-run false-positive rates
 * @returns {'pass'|'warn'|'fail'}
 */
export function gibberishProtocolLevel(mean, rates) {
	const { abort, maxAbortRunShare } = THRESHOLDS.gibberish;
	const over = rates.filter((r) => r > abort).length;
	if (rates.length && over / rates.length > maxAbortRunShare) return 'fail';
	return zoneLevel(THRESHOLDS.gibberish, mean);
}

/**
 * Whether a manuscript figure separates from its controls (see
 * THRESHOLDS.controlMargin). 'descriptive' means the figure is reported as a
 * description of the pipeline, not as evidence for the reading model.
 * @param {number} value - manuscript figure
 * @param {number[]} controls - the same figure on the control texts
 * @param {number} [margin]
 * @returns {'evidence'|'descriptive'}
 */
export function controlVerdict(value, controls, margin = THRESHOLDS.controlMargin) {
	const finite = controls.filter((c) => Number.isFinite(c));
	if (!finite.length) return 'descriptive';
	return value - Math.max(...finite) >= margin ? 'evidence' : 'descriptive';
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
 * Seed and default parameters of the client-side protocols (CUT, Gibberish).
 * The overview, each check's first run, STATS and the Markdown export all use
 * the same run at these settings (protocol.cache.js), so they always agree.
 */
export const RELEASE_RUN = {
	seed: 42,
	// 2000 tokens: the largest sample /api/cut allows, so the release run itself
	// reaches the 1000 analyzable tokens OP5 needs and the document and OP5 cite
	// one and the same sample.
	cutSampleSize: 2000,
	/** Random strings per backtest prediction for the null rate (backtest-null.utils.js). */
	backtestNullDraws: 200,
	gibberishWords: 50,
	gibberishRuns: 10,
};

/**
 * Overview board groups, in display order. The flattened order is also the
 * prev/next order of the check views (and of the nav entries in nav.data.js).
 * @type {Array<{ id: 'models'|'prediction'|'ambiguity'|'morphology'|'fingerprint'|'problems', checks: string[] }>}
 */
export const CHECK_GROUPS = [
	{ id: 'models', checks: ['model-comparison', 'tests'] },
	{ id: 'prediction', checks: ['backwards-test'] },
	{ id: 'ambiguity', checks: ['cut', 'gibberish'] },
	{ id: 'morphology', checks: ['segmentation', 'segmentation-grammar', 'edge-check', 'slot-grammar', 'word-length'] },
	{ id: 'fingerprint', checks: ['entropy', 'zipf', 'hapax', 'alphabet-lab'] },
	{ id: 'problems', checks: ['open-problems'] },
];

/**
 * Checks that test the archived Hebrew reading model. They live on their own page
 * (/archive/validation), away from the model-independent checks of /validation.
 */
export const ARCHIVED_CHECKS = ['backwards-test', 'cut', 'gibberish', 'segmentation-grammar'];

/** Scale shown on the overview tile, for checks with a numeric criterion. @type {Record<string, ThresholdScale>} */
export const CHECK_SCALES = {
	cut: THRESHOLDS.cut,
	gibberish: THRESHOLDS.gibberish,
	'segmentation-grammar': THRESHOLDS.segmentation,
	zipf: THRESHOLDS.zipf,
};

/**
 * A figure of the static audit tables in the locale's number format, with a true
 * minus sign; '–' for a value that was not measured.
 * @param {number | null | undefined} value
 * @param {'en'|'de'} locale
 * @param {number} [digits]
 * @param {boolean} [signed] show a plus sign, too
 */
export function formatFigure(value, locale, digits = 0, signed = false) {
	if (value == null) return '–';
	return value.toLocaleString(locale, {
		minimumFractionDigits: digits, maximumFractionDigits: digits, signDisplay: signed ? 'always' : 'auto',
	}).replace('-', '−');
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

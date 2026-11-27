/**
 * Seeded default runs of the client-side protocols (CUT, Gibberish), shared by
 * the validation overview, each check's first run, the stats placeholders
 * (index.js) and the Markdown export — so a figure never differs between them
 * and always follows the current lexicon. Cheap (about 0.1 s) and memoized per
 * lexicon instance; the lexicon is passed in because index.js builds the
 * enriched LEXICON itself and needs these figures while it loads.
 */

import { createRng, trainMarkov2, generateMarkov2Word } from '$lib/components/sections/validierung/random-text.utils.js';
import { runProtocol, runControlProtocols } from '$lib/components/sections/archive/gibberish.utils.js';
import { TOKEN_INDEX, PARAGRAPH_POOL, WORD_INDEX } from '$lib/token-index.js';
import { RULES } from '../grammar/grammar-rules.data.js';
import { NAIBBE_SAMPLE } from './naibbe-sample.data.js';
import { buildSamplePool, seededSample, scoreSampledTokens } from './cut.utils.js';
import { runGenerativeCutProtocol } from './cut-generative.utils.js';
import { runSequentialCutProtocol } from './cut-sequential.utils.js';
import { runBacktestNull } from './backtest-null.utils.js';
import { TESTED } from './backtest.data.js';
import { RELEASE_RUN } from './validation.data.js';

/** @typedef {{ eva: string }[]} Lexicon */

/** @type {ReturnType<typeof trainMarkov2> | null} */
let _markov = null;

/** Order-2 glyph chain over the corpus — meaningless Voynich-like control text. */
function markov() {
	return (_markov ??= trainMarkov2(WORD_INDEX));
}

/**
 * One CUT protocol: phase 1 on a manuscript sample, the same phase on
 * Voynich-like controls of equal size, then phases 2 and 2b.
 * @param {Lexicon} lexicon
 * @param {number} seed
 * @param {number} sampleSize
 */
export function runCutProtocol(lexicon, seed, sampleSize) {
	const rng = createRng(seed);
	const sampled = seededSample(buildSamplePool(TOKEN_INDEX), sampleSize, rng);
	const phase1 = scoreSampledTokens(sampled, lexicon);
	// Own RNG stream, so the Voynich sample and Phase 2b stay identical for a given seed.
	const controlRng = createRng(seed + 1);
	const controls = {
		markov: scoreSampledTokens(Array.from({ length: sampled.length }, () => generateMarkov2Word(markov(), controlRng)), lexicon),
		naibbe: scoreSampledTokens(seededSample(NAIBBE_SAMPLE, sampled.length, controlRng), lexicon),
	};
	const generative = runGenerativeCutProtocol(sampled, RULES);
	const sequential = runSequentialCutProtocol(PARAGRAPH_POOL, sampleSize, rng);
	return { phase1, controls, generative, sequential };
}

/**
 * Gibberish protocol: the generator runs plus the Voynich-like controls, same seed.
 * @param {Lexicon} lexicon
 * @param {number} wordCount
 * @param {number} runCount
 * @param {number} seed
 */
export function runGibberishProtocol(lexicon, wordCount, runCount, seed) {
	return {
		protocol: runProtocol(lexicon, wordCount, runCount, seed),
		controls: runControlProtocols(lexicon, WORD_INDEX, NAIBBE_SAMPLE, wordCount, runCount, seed),
	};
}

/** @type {WeakMap<Lexicon, ReturnType<typeof runCutProtocol>>} */
const _cut = new WeakMap();
/** @type {WeakMap<Lexicon, ReturnType<typeof runGibberishProtocol>>} */
const _gibberish = new WeakMap();

/**
 * CUT protocol at the release seed and default sample size.
 * @param {Lexicon} lexicon
 */
export function releaseCut(lexicon) {
	let run = _cut.get(lexicon);
	if (!run) {
		run = runCutProtocol(lexicon, RELEASE_RUN.seed, RELEASE_RUN.cutSampleSize);
		_cut.set(lexicon, run);
	}
	return run;
}

/**
 * Gibberish protocol at the release seed and default word and run count.
 * @param {Lexicon} lexicon
 */
export function releaseGibberish(lexicon) {
	let run = _gibberish.get(lexicon);
	if (!run) {
		run = runGibberishProtocol(lexicon, RELEASE_RUN.gibberishWords, RELEASE_RUN.gibberishRuns, RELEASE_RUN.seed);
		_gibberish.set(lexicon, run);
	}
	return run;
}

/** @type {ReturnType<typeof runBacktestNull> | null} */
let _backtestNull = null;

/**
 * Null rate of the backwards test at the release seed: random Voynich-like
 * strings of the predictions' lengths, checked for existence in the corpus.
 * Independent of the lexicon, so memoized once.
 */
export function releaseBacktestNull() {
	return (_backtestNull ??= runBacktestNull(
		TESTED.map((t) => ({ pred: t.pred, type: t.type })),
		WORD_INDEX,
		RELEASE_RUN.seed,
		RELEASE_RUN.backtestNullDraws,
	));
}

/**
 * The Gibberish check's headline figure: the highest mean false-positive rate
 * of generator and controls, rounded to one decimal as displayed.
 * @param {ReturnType<typeof runGibberishProtocol>} run
 */
export function gibberishHeadlineRate(run) {
	return +Math.max(run.protocol.mean, run.controls.markov.mean, run.controls.naibbe.mean).toFixed(1);
}

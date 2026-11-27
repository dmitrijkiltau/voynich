/**
 * Null rate of the backwards test.
 *
 * The backwards test asks whether a predicted EVA form occurs in the corpus.
 * In a corpus of about 37,000 tokens short forms occur almost inevitably, so a
 * hit rate alone says nothing. The null rate measures how often random
 * Voynich-like strings of the same glyph length also exist as corpus types:
 *   - unigram: glyph units drawn independently from the corpus unit frequencies
 *   - markov:  order-2 glyph chain over the corpus (the same control as the
 *              CUT and gibberish checks), kept only at the prediction's length
 * The predictions count as evidence only when their hit rate exceeds these
 * null rates by the control margin (THRESHOLDS.controlMargin).
 */

import { createRng, tokenize, trainMarkov2, generateMarkov2Word, weightedChoice } from '$lib/components/sections/validierung/random-text.utils.js';
import { controlVerdict } from './validation.data.js';

/** @typedef {{ pred: string, type: string, length: number, exists: boolean, unigram: number, markov: number }} NullRow */

/** Attempts per Markov draw before giving up on the exact length. */
const MARKOV_TRIES = 40;

/**
 * Unit frequencies of the corpus (every token occurrence), for the unigram null.
 * @param {Record<string, { count: number }>} wordIndex
 * @returns {[string, number][]}
 */
function unitFrequencies(wordIndex) {
	/** @type {Map<string, number>} */
	const counts = new Map();
	for (const [word, { count }] of Object.entries(wordIndex)) {
		for (const unit of tokenize(word)) counts.set(unit, (counts.get(unit) ?? 0) + count);
	}
	return [...counts];
}

/**
 * Share of `draws` random strings of `length` units that exist as corpus types.
 * @param {number} length
 * @param {number} draws
 * @param {() => string | null} draw - returns a string of that length, or null when none could be made
 * @param {Record<string, unknown>} wordIndex
 */
function hitShare(length, draws, draw, wordIndex) {
	let hits = 0, made = 0;
	for (let i = 0; i < draws; i++) {
		const word = draw();
		if (word == null) continue;
		made++;
		if (word in wordIndex) hits++;
	}
	return made ? hits / made * 100 : 0;
}

/**
 * Null rate for a list of predictions, seeded and reproducible.
 * @param {{ pred: string, type: string }[]} predictions
 * @param {Record<string, { count: number }>} wordIndex - corpus word counts (lexicon.meta.js WORD_INDEX)
 * @param {number} seed
 * @param {number} [draws] - random strings per prediction and null model
 */
export function runBacktestNull(predictions, wordIndex, seed, draws = 200) {
	const rng = createRng(seed);
	const units = unitFrequencies(wordIndex);
	const markov = trainMarkov2(wordIndex);

	/** @type {NullRow[]} */
	const rows = predictions.map(({ pred, type }) => {
		const length = tokenize(pred).length;
		const unigram = hitShare(length, draws, () => {
			let word = '';
			for (let i = 0; i < length; i++) word += weightedChoice(units, rng);
			return word;
		}, wordIndex);
		const markovRate = hitShare(length, draws, () => {
			for (let t = 0; t < MARKOV_TRIES; t++) {
				const word = generateMarkov2Word(markov, rng);
				if (tokenize(word).length === length) return word;
			}
			return null;
		}, wordIndex);
		return { pred, type, length, exists: pred in wordIndex, unigram: +unigram.toFixed(1), markov: +markovRate.toFixed(1) };
	});

	/** @param {NullRow[]} list @param {(r: NullRow) => number} pick */
	const mean = (list, pick) => list.length ? +(list.reduce((a, r) => a + pick(r), 0) / list.length).toFixed(1) : 0;
	/** @param {string} type */
	const summary = (type) => {
		const list = type ? rows.filter((r) => r.type === type) : rows;
		const observed = mean(list, (r) => (r.exists ? 100 : 0));
		const unigram = mean(list, (r) => r.unigram);
		const markovRate = mean(list, (r) => r.markov);
		return { count: list.length, observed, unigram, markov: markovRate, verdict: controlVerdict(observed, [unigram, markovRate]) };
	};

	return { seed, draws, rows, typeI: summary('I'), typeII: summary('II'), all: summary('') };
}

/** @typedef {ReturnType<typeof runBacktestNull>} BacktestNullResult */

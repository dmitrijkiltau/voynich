import { json } from '@sveltejs/kit';
import { corpusView } from '$lib/corpus.js';
import {
	applyReading, lociByFolio, makeReader, markovGenerator, measureWords, presetRules, testWordlist,
} from '$lib/components/sections/validierung/alphabet-lab.utils.js';
import { createRng } from '$lib/components/sections/validierung/random-text.utils.js';
import { RELEASE_RUN } from '$lib/components/sections/validierung/validation.data.js';
import { version } from '../../../../package.json';

const CORS = { 'Access-Control-Allow-Origin': '*' };

/** Request limits: the route computes on every call. */
const LIMITS = { rules: 100, source: 8, target: 16, text: 20000, entries: 100000, shuffles: 500, markovRuns: 10 };
const TOP = 20;

const WORDS = corpusView('textCertain').flatMap((l) => l.tokens.map((t) => t.word));
const BASELINE = measureWords(WORDS);
const PRESETS = presetRules(WORDS);
const PAGES = lociByFolio(corpusView('text'));
const generateMarkov = markovGenerator(WORDS);
// Default seed as in the lab, so both show the same control figures.
const MARKOV = generateMarkov(createRng(RELEASE_RUN.seed));

class BadRequest extends Error {}

/**
 * Rules from "ch=cz,t=qp" or { ch: 'cz' }.
 * @param {unknown} input
 * @returns {Record<string, string>}
 */
function parseRules(input) {
	if (input === undefined || input === null || input === '') return {};
	const pairs = typeof input === 'string'
		? input.split(',').filter(Boolean).map((rule) => rule.split('='))
		: typeof input === 'object' && !Array.isArray(input) ? Object.entries(input) : null;
	const valid = pairs?.every((pair) => pair.length === 2 && typeof pair[0] === 'string' && typeof pair[1] === 'string'
		&& pair[0].length > 0 && pair[0].length <= LIMITS.source && pair[1].length <= LIMITS.target);
	if (!pairs || !valid) throw new BadRequest(`rules must be "source=target,…" or an object, source 1–${LIMITS.source} and target up to ${LIMITS.target} characters`);
	return Object.fromEntries(pairs);
}

/**
 * Word list as an array, or as text with one "word [count]" per line.
 * @param {unknown} input
 */
function parseWordlist(input) {
	const lines = typeof input === 'string' ? input.split('\n') : input;
	if (!Array.isArray(lines) || !lines.every((l) => typeof l === 'string')) throw new BadRequest('wordlist must be a string or an array of strings');
	const entries = lines.map((l) => l.trim().split(/\s+/)[0]).filter(Boolean);
	if (!entries.length || entries.length > LIMITS.entries) throw new BadRequest(`wordlist needs 1–${LIMITS.entries} words`);
	return entries;
}

/** @param {unknown} value @param {string} name @param {number} fallback @param {number} max */
function integer(value, name, fallback, max) {
	if (value === undefined || value === null || value === '') return fallback;
	const n = Number(value);
	if (!Number.isInteger(n) || n < 0 || n > max) throw new BadRequest(`${name} must be an integer from 0 to ${max}`);
	return n;
}

/** @param {import('$lib/components/sections/validierung/alphabet-lab.utils.js').ReadingStats} stats */
const rounded = (stats) => Object.fromEntries(Object.entries(stats).map(([k, v]) => [k, Math.round(v * 1e4) / 1e4]));

/** @param {Record<string, unknown>} input */
function respond(input) {
	const preset = input.preset ? String(input.preset) : null;
	if (preset && !Object.hasOwn(PRESETS, preset)) throw new BadRequest(`unknown preset; presets: ${Object.keys(PRESETS).join(', ')}`);
	const rules = { ...(preset ? PRESETS[preset] : {}), ...parseRules(input.rules) };
	const count = Object.keys(rules).length;
	if (!count || count > LIMITS.rules) throw new BadRequest(`preset or 1–${LIMITS.rules} rules required`);

	const folio = input.folio ? String(input.folio) : '';
	const text = input.text ? String(input.text) : '';
	if (text.length > LIMITS.text) throw new BadRequest(`text is limited to ${LIMITS.text} characters`);
	if (!text && folio && !PAGES.has(folio)) throw new BadRequest('unknown folio, or one without running text');

	const lines = text
		? text.split('\n').map((line) => line.split(/[\s.,=-]+/).filter(Boolean)).filter((line) => line.length)
		: (PAGES.get(folio) ?? []).map((l) => l.tokens.map((t) => t.word));
	const read = makeReader(rules);
	const result = applyReading(WORDS, rules);

	const wordlist = input.wordlist === undefined ? null : parseWordlist(input.wordlist);
	const seed = integer(input.seed, 'seed', RELEASE_RUN.seed, Number.MAX_SAFE_INTEGER);
	const options = {
		seed,
		shuffles: integer(input.shuffles, 'shuffles', 200, LIMITS.shuffles),
		markovRuns: integer(input.markovRuns, 'markovRuns', 5, LIMITS.markovRuns),
	};

	return json({
		version,
		params: { preset, folio: folio || null, seed, ...(wordlist ? options : {}) },
		rules,
		tokens: WORDS.length,
		baseline: rounded(BASELINE),
		reading: rounded(result.stats),
		markov: rounded(applyReading(seed === RELEASE_RUN.seed ? MARKOV : generateMarkov(createRng(seed)), rules).stats),
		changed: { tokens: result.changedTokens, words: result.changed.slice(0, TOP) },
		merged: { count: result.merged.length, groups: result.merged.slice(0, TOP) },
		sample: lines.map((line) => line.map((eva) => ({ eva, read: read(eva) }))),
		...(wordlist ? { wordlist: testWordlist(WORDS, rules, wordlist, options) } : {}),
	}, { headers: CORS });
}

/** @param {() => Response | Promise<Response>} run */
async function guarded(run) {
	try {
		return await run();
	} catch (e) {
		if (!(e instanceof BadRequest)) throw e;
		return json({ error: e.message }, { status: 400, headers: CORS });
	}
}

/** @type {import('./$types').RequestHandler} */
export function GET({ url }) {
	// Word lists only travel in a POST body.
	const { wordlist: _ignored, ...query } = Object.fromEntries(url.searchParams);
	return guarded(() => respond(query));
}

/** @type {import('./$types').RequestHandler} */
export function POST({ request }) {
	return guarded(async () => {
		let body;
		try {
			body = await request.json();
		} catch (e) {
			// adapter-node rejects bodies over BODY_SIZE_LIMIT while they are read.
			const { status, message } = /** @type {{ status?: number, message?: string }} */ (e);
			if (status !== 413) throw new BadRequest('body must be JSON');
			return json({ error: `${message} Send fewer words or raise BODY_SIZE_LIMIT.` }, { status, headers: CORS });
		}
		if (!body || typeof body !== 'object') throw new BadRequest('body must be a JSON object');
		return respond(body);
	});
}

export function OPTIONS() {
	return new Response(null, {
		status: 204,
		headers: { ...CORS, 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' },
	});
}

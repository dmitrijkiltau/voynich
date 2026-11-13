import { json } from '@sveltejs/kit';
import { LEXICON } from '$lib';
import { analyzeHapax, hapaxRows, nearestOfHapax, HAPAX_PARAMS } from '$lib/components/sections/validierung/hapax.utils.js';
import { version } from '../../../../package.json';

const HEADERS = { 'Access-Control-Allow-Origin': '*' };
const MAX_LIMIT = 500;

/**
 * Integer query parameter within [min, max]; the default when absent.
 * @param {URLSearchParams} params
 * @param {string} name
 * @param {number} fallback
 * @param {number} min
 * @param {number} max
 * @returns {number | { error: string }}
 */
function intParam(params, name, fallback, min, max) {
	const raw = params.get(name);
	if (raw == null) return fallback;
	const n = Number(raw);
	return Number.isInteger(n) && n >= min && n <= max ? n : { error: `${name} must be an integer between ${min} and ${max}` };
}

/**
 * Hapax check (OP16 extension): are the types that occur exactly once names?
 * Without `list`, returns the test (position shares against a shuffle control,
 * edge distance to frequent types against a Markov-2 control, verdict). With
 * `list=true`, returns the hapax occurrences as a filterable, paged table.
 */
export function GET({ url }) {
	const q = url.searchParams;
	const seed = intParam(q, 'seed', HAPAX_PARAMS.seed, 0, 1e9);
	const shuffles = intParam(q, 'shuffles', HAPAX_PARAMS.shuffles, 20, 1000);
	const sample = intParam(q, 'sample', HAPAX_PARAMS.sample, 50, 2000);
	const frequent = intParam(q, 'frequent', HAPAX_PARAMS.frequent, 3, 100);
	const limit = intParam(q, 'limit', 100, 1, MAX_LIMIT);
	const offset = intParam(q, 'offset', 0, 0, 1e6);
	for (const v of [seed, shuffles, sample, frequent, limit, offset]) {
		if (typeof v === 'object') return json(v, { status: 400, headers: HEADERS });
	}

	const result = analyzeHapax({
		seed: /** @type {number} */ (seed), shuffles: /** @type {number} */ (shuffles),
		sample: /** @type {number} */ (sample), frequent: /** @type {number} */ (frequent),
	});

	if (q.get('list') !== 'true') {
		return json({ version, ...result }, { headers: HEADERS });
	}

	const register = q.get('register');
	if (register && !['label', 'text', 'other'].includes(register)) {
		return json({ error: 'register must be label, text or other' }, { status: 400, headers: HEADERS });
	}
	const text = (q.get('q') ?? '').trim().toLowerCase();
	const startOnly = q.get('start') === 'true';
	const lexiconOnly = q.get('lexicon') === 'true';
	const withNearest = q.get('nearest') === 'true';
	const lexicon = new Set(LEXICON.map((e) => e.eva));

	const matching = hapaxRows().filter((r) =>
		(!register || r.register === register)
		&& (!startOnly || r.start)
		&& (!lexiconOnly || lexicon.has(r.eva))
		&& (!text || r.eva.includes(text)));

	const rows = matching.slice(/** @type {number} */ (offset), /** @type {number} */ (offset) + /** @type {number} */ (limit)).map((r) => ({
		...r,
		inLexicon: lexicon.has(r.eva),
		class: r.register === 'label' || r.start ? 'name' : r.register === 'text' ? 'variant' : null,
		...(withNearest ? { nearest: nearestOfHapax(r.eva) } : {}),
	}));

	return json({
		version,
		params: { register, start: startOnly, lexicon: lexiconOnly, q: text, offset, limit },
		meta: { total: matching.length, hapaxTypes: result.totals.hapaxTypes },
		rows,
	}, { headers: HEADERS });
}

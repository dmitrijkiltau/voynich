import { json } from '@sveltejs/kit';
import { TESTED, STATS as BACKTEST_STATS } from '$lib/components/sections/methodology/backtest.data.js';
import { runChecks, deriveBacktestStats } from '$lib/components/sections/methodology/backtest.runner.js';
import { version } from '../../../../package.json';

const CACHE_MAX = 1;

/** @type {Map<string, any>} */
const cache = new Map();

/** @param {boolean} perEntry */
function buildResponse(perEntry) {
	const cacheKey = 'backtest';
	let cached = cache.get(cacheKey);

	if (!cached) {
		const { typeIWithAuto, typeIIWithAuto, numI, numII, pctI, pctII, statRows } =
			deriveBacktestStats(TESTED, BACKTEST_STATS);
		cached = { typeIWithAuto, typeIIWithAuto, numI, numII, pctI, pctII, statRows };
		cache.set(cacheKey, cached);
	}

	const { typeIWithAuto, typeIIWithAuto, numI, numII, pctI, pctII, statRows } = cached;

	const entries = perEntry
		? [
				...typeIWithAuto.map((/** @type {{ t: any, auto: import('$lib/components/sections/methodology/backtest.runner.js').CheckResult[] }} */ { t, auto }) => ({ type: t.type, pred: t.pred, heb: t.heb, context: t.context, result: t.result, checks: auto })),
				...typeIIWithAuto.map((/** @type {{ t: any, auto: import('$lib/components/sections/methodology/backtest.runner.js').CheckResult[] }} */ { t, auto }) => ({ type: t.type, pred: t.pred, heb: t.heb, context: t.context, result: t.result, checks: auto })),
			]
		: [];

	return {
		version,
		stats: { numI, numII, pctI, pctII, statRows },
		entries,
	};
}

export function GET({ url }) {
	const perEntry = url.searchParams.get('perEntry') === 'true';
	const body = buildResponse(perEntry);
	return json(body, {
		headers: { 'Access-Control-Allow-Origin': '*' },
	});
}

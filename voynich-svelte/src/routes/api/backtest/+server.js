import { json } from '@sveltejs/kit';
import { TESTED, STATS as BACKTEST_STATS } from '$lib/components/sections/validierung/backtest.data.js';
import { deriveBacktestStats } from '$lib/components/sections/validierung/backtest.runner.js';
import { version } from '../../../../package.json';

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

	/** @param {{ t: any, auto: import('$lib/components/sections/validierung/backtest.runner.js').CheckResult[] }} item */
	const toEntry = ({ t, auto }) => ({
		type: t.type,
		pred: t.pred,
		heb: t.heb,
		context: t.context,
		result: t.result,
		...(perEntry ? { checks: auto } : {}),
	});

	const entries = [...typeIWithAuto.map(toEntry), ...typeIIWithAuto.map(toEntry)];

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

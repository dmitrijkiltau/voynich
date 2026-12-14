import { LEXICON } from '#lib/components/sections/archive/model.js';
import { version } from '../../../../../package.json';

/** @type {string[]} */
const SEARCH_FIELDS = ['eva', 'heb', 'de'];

export function GET({ url }) {
	const q = url.searchParams.get('q');
	if (!q) {
		return Response.json({ error: 'q parameter is required' }, { status: 400, headers: { 'Access-Control-Allow-Origin': '*' } });
	}

	const query = q.toLowerCase();
	const results = LEXICON.filter((/** @type {Record<string, string>} */ e) =>
		SEARCH_FIELDS.some(f => (e[f] ?? '').toLowerCase().includes(query))
	);

	return Response.json({ version, query: q, count: results.length, data: results }, {
		headers: { 'Access-Control-Allow-Origin': '*' },
	});
}

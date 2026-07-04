import { json } from '@sveltejs/kit';
import { LEXICON } from '$lib';
import { version } from '../../../../package.json';

/** @param {URL} url */
function parseFilters(url) {
	const minStars = url.searchParams.get('minStars');
	const fields = url.searchParams.get('fields');
	return {
		minStars: minStars ? parseInt(minStars, 10) : null,
		fields: fields ? fields.split(',').map(s => s.trim()) : null,
	};
}

/**
 * @param {any[]} entries
 * @param {string[] | null} fields
 */
function pickFields(entries, fields) {
	if (!fields) return entries;
	return entries.map(e => {
		/** @type {Record<string, any>} */
		const obj = {};
		for (const f of fields) {
			if (f in e) obj[f] = e[f];
		}
		return obj;
	});
}

export function GET({ url }) {
	const { minStars, fields } = parseFilters(url);

	let data = LEXICON;
	if (minStars !== null && !isNaN(minStars)) {
		data = data.filter((/** @type {{ confidenceStars?: number }} */ e) => (e.confidenceStars ?? 0) >= minStars);
	}

	return json({ version, count: data.length, data: pickFields(data, fields) }, {
		headers: { 'Access-Control-Allow-Origin': '*' },
	});
}

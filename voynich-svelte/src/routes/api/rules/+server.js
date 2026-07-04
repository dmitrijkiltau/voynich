import { json } from '@sveltejs/kit';
import { RULES } from '$lib';
import { version } from '../../../../package.json';

/** @param {URL} url */
function parseFilter(url) {
	return url.searchParams.get('status') || null;
}

export function GET({ url }) {
	const status = parseFilter(url);
	let data = RULES;
	if (status) {
		data = RULES.filter((/** @type {{ status?: string }} */ r) => r.status === status);
	}
	return json({ version, count: data.length, data }, {
		headers: { 'Access-Control-Allow-Origin': '*' },
	});
}

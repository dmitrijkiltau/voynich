import { json } from '@sveltejs/kit';
import { MAPPING, PREFIXES } from '$lib';
import { version } from '../../../../package.json';

/** @param {URL} url */
function parseFilter(url) {
	return url.searchParams.get('group') || null;
}

export function GET({ url }) {
	const group = parseFilter(url);
	let mapping = MAPPING;
	if (group) {
		mapping = MAPPING.filter((/** @type {{ group?: string }} */ m) => m.group === group);
	}
	return json({ version, mapping, prefixes: PREFIXES }, {
		headers: { 'Access-Control-Allow-Origin': '*' },
	});
}

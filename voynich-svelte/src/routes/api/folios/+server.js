import { json } from '@sveltejs/kit';
import { FOLIO_PAGES } from '$lib';
import { pick } from '$lib/i18n/messages.js';
import { version } from '../../../../package.json';

/** @param {URL} url */
function parseFilter(url) {
	return url.searchParams.get('lang') || null;
}

export function GET({ url }) {
	const lang = parseFilter(url);

	let data = FOLIO_PAGES;
	if (lang) {
		/** @type {number[]} */
		const langQuires = [];
		if (lang === 'A') {
			for (let i = 0; i < 7; i++) langQuires.push(i);
		} else if (lang === 'B') {
			for (let i = 6; i < 20; i++) langQuires.push(i);
		}
		if (langQuires.length) {
			data = FOLIO_PAGES.filter((_, i) => langQuires.includes(i));
		}
	}

	// Keep the API payload shape stable: `label` stays a plain string (German).
	const payload = data.map(q => ({ ...q, label: pick(q.label, 'de') }));

	return json({ version, count: payload.length, data: payload }, {
		headers: { 'Access-Control-Allow-Origin': '*' },
	});
}

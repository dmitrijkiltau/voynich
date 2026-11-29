import { json } from '@sveltejs/kit';
import { FOLIO_PAGES } from '$lib';
import { pick } from '$lib/i18n/messages.js';
import { apiLocale, LOCALE_ERROR } from '$lib/components/sections/api/api-locale.js';
import { version } from '../../../../package.json';

/** @param {URL} url */
function parseFilter(url) {
	return url.searchParams.get('lang') || null;
}

const HEADERS = { 'Access-Control-Allow-Origin': '*' };

/** Folio pages by quire. `?lang=` filters by Currier language, `?locale=` picks the labels' language. */
export function GET({ url }) {
	const locale = apiLocale(url);
	if (!locale) return json(LOCALE_ERROR, { status: 400, headers: HEADERS });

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

	const payload = data.map(q => ({ ...q, label: pick(q.label, locale) }));

	return json({ version, locale, count: payload.length, data: payload }, { headers: HEADERS });
}

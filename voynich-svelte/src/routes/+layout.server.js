import { localeFromPath } from '$lib/i18n/link.js';

/** @type {import('./$types').LayoutServerLoad} */
export function load({ url }) {
	return { locale: localeFromPath(url.pathname) };
}

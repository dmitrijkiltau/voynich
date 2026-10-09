import { BIFOLIOS, bifolioPageMeta, findBifolio } from '$lib/components/sections/folios/bifolio.server.js';
import { linkFor, localeFromPath } from '$lib/i18n/link.js';
import { error, redirect } from '@sveltejs/kit';

/** @type {import('./$types').PageServerLoad} */
export function load({ params, url }) {
	// Links stay in the language tree of the requested page (same rule as the root layout).
	const locale = localeFromPath(url.pathname);
	const { bifolio, canonicalId } = findBifolio(params.id);

	if (bifolio && canonicalId !== params.id) {
		redirect(301, url.origin + linkFor(locale, `/bifolio/${canonicalId}`) + url.search);
	}

	if (!bifolio) error(404, `Bifolio ${params.id} not found`);

	return {
		bifolio,
		bifolios: BIFOLIOS,
		pages: bifolioPageMeta(bifolio),
	};
}

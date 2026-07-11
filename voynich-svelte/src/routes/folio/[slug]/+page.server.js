import { FOLIO_PAGES } from '$lib/index.js';
import { getFolioData, slugToFolioId, expandFolioSlug } from '$lib/components/sections/folios/folio.markdown.js';
import { mergeAutoRuleEvidence } from '$lib/components/sections/lexicon/lexicon.meta.js';
import { error, redirect } from '@sveltejs/kit';

/** @type {import('./$types').PageServerLoad} */
export function load({ params, url }) {
	const { slug } = params;
	const canonicalSlug = expandFolioSlug(slug);

	if (slug !== canonicalSlug) {
		redirect(301, url.origin + '/folio/' + canonicalSlug);
	}

	const rawData = getFolioData(canonicalSlug);

	if (!rawData) error(404, `Folio ${canonicalSlug} nicht gefunden`);

	const folioId = slugToFolioId(canonicalSlug);
	const data = { ...rawData, iconographic: mergeAutoRuleEvidence(rawData.iconographic ?? {}, folioId) };

	const allFolios = FOLIO_PAGES.flatMap(q => q.pages);
	const idx = allFolios.indexOf(folioId);
	let prev = null;
	let next = null;

	if (idx > 0) {
		const id = allFolios[idx - 1];
		prev = { href: '/folio/' + expandFolioSlug(id), label: 'Folio ' + id, subtitle: null };
	}
	if (idx < allFolios.length - 1) {
		const id = allFolios[idx + 1];
		next = { href: '/folio/' + expandFolioSlug(id), label: 'Folio ' + id, subtitle: null };
	}

	return { folioData: data, folioId, slug: canonicalSlug, prev, next };
}

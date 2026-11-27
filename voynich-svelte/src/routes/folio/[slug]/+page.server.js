import { FOLIO_PAGES } from '$lib/index.js';
import { getFolioData, slugToFolioId, expandFolioSlug } from '$lib/components/sections/folios/folio.markdown.js';
import { buildFolioArchive } from '$lib/components/sections/lexicon/lexicon.meta.js';
import { linkFor, localeFromPath } from '$lib/i18n/link.js';
import { error, redirect } from '@sveltejs/kit';

const ALL_FOLIOS = FOLIO_PAGES.flatMap(q => q.pages);

/** @type {import('./$types').PageServerLoad} */
export function load({ params, url }) {
	const { slug } = params;
	// Links stay in the language tree of the requested page (same rule as the root layout).
	const locale = localeFromPath(url.pathname);
	const canonicalSlug = expandFolioSlug(slug);

	if (slug !== canonicalSlug) {
		redirect(301, url.origin + linkFor(locale, `/folio/${canonicalSlug}`));
	}

	const rawData = getFolioData(canonicalSlug);

	if (!rawData) error(404, `Folio ${canonicalSlug} nicht gefunden`);

	const folioId = slugToFolioId(canonicalSlug);
	// Shown only behind the archive toggle of the folio page.
	const data = { ...rawData, archive: buildFolioArchive(rawData, folioId) };

	/** @param {string | undefined} id */
	const navLink = id => (id ? { href: linkFor(locale, `/folio/${expandFolioSlug(id)}`), label: `Folio ${id}` } : null);
	const idx = ALL_FOLIOS.indexOf(folioId);

	return {
		folioData: data,
		folioId,
		slug: canonicalSlug,
		prev: idx > 0 ? navLink(ALL_FOLIOS[idx - 1]) : null,
		next: idx >= 0 ? navLink(ALL_FOLIOS[idx + 1]) : null,
	};
}

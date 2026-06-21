import { FOLIO_PAGES } from '$lib/index.js';
import { getFolioData, generateFolioMarkdown, slugToFolioId, expandFolioSlug } from '$lib/folio-markdown.js';
import { renderMarkdown } from '$lib/render-markdown.js';
import { error, redirect } from '@sveltejs/kit';

/** @type {import('./$types').PageServerLoad} */
export function load({ params, url }) {
	const { slug } = params;
	const canonicalSlug = expandFolioSlug(slug);

	if (slug !== canonicalSlug) {
		redirect(301, url.origin + '/folios/' + canonicalSlug);
	}

	const data = getFolioData(canonicalSlug);

	if (!data) error(404, `Folio ${canonicalSlug} nicht gefunden`);

	const folioId = slugToFolioId(canonicalSlug);
	const md = generateFolioMarkdown(folioId, data);
	const { html, headings } = renderMarkdown(md);

	const allFolios = FOLIO_PAGES.flatMap(q => q.pages);
	const idx = allFolios.indexOf(folioId);
	let prev = null;
	let next = null;

	if (idx > 0) {
		const id = allFolios[idx - 1];
		prev = { href: '/folios/' + expandFolioSlug(id), label: 'Folio ' + id };
	}
	if (idx < allFolios.length - 1) {
		const id = allFolios[idx + 1];
		next = { href: '/folios/' + expandFolioSlug(id), label: 'Folio ' + id };
	}

	return { html, headings, folioId, slug: canonicalSlug, prev, next };
}

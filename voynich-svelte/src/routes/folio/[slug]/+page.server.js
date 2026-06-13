import { getFolioData, generateFolioMarkdown, slugToFolioId } from '$lib/folio-markdown.js';
import { renderMarkdown } from '$lib/render-markdown.js';
import { error } from '@sveltejs/kit';

/** @type {import('./$types').PageServerLoad} */
export function load({ params }) {
	const { slug } = params;
	const data = getFolioData(slug);

	if (!data) error(404, `Folio ${slug} nicht gefunden`);

	const folioId = slugToFolioId(slug);
	const md = generateFolioMarkdown(folioId, data);
	const { html, headings } = renderMarkdown(md);

	return { html, headings, folioId, slug };
}

import { getFolioData, generateFolioMarkdown, slugToFolioId } from '$lib/folio-markdown.js';
import { error } from '@sveltejs/kit';

/** @type {import('./$types').RequestHandler} */
export function GET({ params }) {
	const { slug } = params;
	const data = getFolioData(slug);

	if (!data) error(404, `Folio ${slug} nicht gefunden`);

	const folioId = slugToFolioId(slug);
	const md = generateFolioMarkdown(folioId, data);

	return new Response(md, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Content-Disposition': `inline; filename="${slug}.md"`,
			'Access-Control-Allow-Origin': '*',
		},
	});
}

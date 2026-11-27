import { getFolioData, generateFolioMarkdown, slugToFolioId, expandFolioSlug } from '$lib/components/sections/folios/folio.markdown.js';
import { buildFolioArchive } from '$lib/components/sections/lexicon/lexicon.meta.js';
import { error } from '@sveltejs/kit';

/** @type {import('./$types').RequestHandler} */
export function GET({ params, url }) {
	const { slug } = params;
	const canonicalSlug = expandFolioSlug(slug);
	const data = getFolioData(canonicalSlug);

	if (!data) error(404, `Folio ${canonicalSlug} nicht gefunden`);

	const folioId = slugToFolioId(canonicalSlug);
	// The archived model is part of the export only on request (?archive=1).
	const archive = url.searchParams.get('archive') === '1' ? buildFolioArchive(data, folioId) : null;

	const md = generateFolioMarkdown(folioId, data, archive);

	return new Response(md, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Content-Disposition': `inline; filename="${canonicalSlug}.md"`,
			'Access-Control-Allow-Origin': '*',
		},
	});
}

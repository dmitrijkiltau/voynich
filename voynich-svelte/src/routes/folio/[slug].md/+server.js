import { getFolioData, generateFolioMarkdown, slugToFolioId, expandFolioSlug } from '$lib/components/sections/folios/folio.markdown.js';
import { mergeAutoRuleEvidence } from '$lib/components/sections/lexicon/lexicon.meta.js';
import { error } from '@sveltejs/kit';

/** @type {import('./$types').RequestHandler} */
export function GET({ params }) {
	const { slug } = params;
	const canonicalSlug = expandFolioSlug(slug);
	const data = getFolioData(canonicalSlug);

	if (!data) error(404, `Folio ${canonicalSlug} nicht gefunden`);

	const folioId = slugToFolioId(canonicalSlug);
	const iconographic = mergeAutoRuleEvidence(data.iconographic ?? {}, folioId);

	const md = generateFolioMarkdown(folioId, { ...data, iconographic });

	return new Response(md, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Content-Disposition': `inline; filename="${canonicalSlug}.md"`,
			'Access-Control-Allow-Origin': '*',
		},
	});
}

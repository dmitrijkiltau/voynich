import { getFolioData, generateFolioMarkdown, slugToFolioId, expandFolioSlug } from '$lib/components/sections/folios/folio.markdown.js';
import { AUTO_RULE_EVIDENCE } from '$lib/components/sections/lexicon/lexicon.meta.js';
import { error } from '@sveltejs/kit';

/** @type {import('./$types').RequestHandler} */
export function GET({ params }) {
	const { slug } = params;
	const canonicalSlug = expandFolioSlug(slug);
	const data = getFolioData(canonicalSlug);

	if (!data) error(404, `Folio ${canonicalSlug} nicht gefunden`);

	const folioId = slugToFolioId(canonicalSlug);

	// Merge auto-derived transcription rules (manual always wins)
	if (data.iconographic) {
		for (const [ruleId, folios] of Object.entries(AUTO_RULE_EVIDENCE)) {
			const note = folios[folioId];
			if (note && !data.iconographic.rules?.[ruleId]) {
				(data.iconographic.rules ??= {})[ruleId] = note;
			}
		}
	}

	const md = generateFolioMarkdown(folioId, data);

	return new Response(md, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Content-Disposition': `inline; filename="${canonicalSlug}.md"`,
			'Access-Control-Allow-Origin': '*',
		},
	});
}

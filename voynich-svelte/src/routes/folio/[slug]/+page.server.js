import { FOLIO_PAGES } from '$lib/index.js';
import { getFolioData, slugToFolioId, expandFolioSlug } from '$lib/components/sections/folios/folio.markdown.js';
import { AUTO_RULE_EVIDENCE } from '$lib/components/sections/lexicon/lexicon.meta.js';
import { error, redirect } from '@sveltejs/kit';

/** @type {import('./$types').PageServerLoad} */
export function load({ params, url }) {
	const { slug } = params;
	const canonicalSlug = expandFolioSlug(slug);

	if (slug !== canonicalSlug) {
		redirect(301, url.origin + '/folio/' + canonicalSlug);
	}

	const data = getFolioData(canonicalSlug);

	if (!data) error(404, `Folio ${canonicalSlug} nicht gefunden`);

	const folioId = slugToFolioId(canonicalSlug);

	// Merge auto-derived transcription rules into iconographic.rules (manual always wins)
	// AUTO_RULE_EVIDENCE is keyed ruleId → folioId → note
	if (!data.iconographic) data.iconographic = {};
	if (!data.iconographic.rules) data.iconographic.rules = {};
	for (const [ruleId, folios] of Object.entries(AUTO_RULE_EVIDENCE)) {
		const note = folios[folioId];
		if (note && !(ruleId in data.iconographic.rules)) {
			data.iconographic.rules[ruleId] = note;
		}
	}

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

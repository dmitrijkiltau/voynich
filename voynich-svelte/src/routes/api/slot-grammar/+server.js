import { json } from '@sveltejs/kit';
import { GLYPH_POSITIONS, MI_STRATA, RESTRICTIVENESS, SOURCE_KEYS } from '$lib/components/sections/validierung/slot-grammar.data.js';
import { corpusSources } from '$lib/components/sections/validierung/corpora.data.js';
import { slotGrammarContent } from '$lib/components/sections/validierung/slot-grammar.content.js';
import { apiLocale, LOCALE_ERROR } from '$lib/components/sections/api/api-locale.js';
import { version } from '../../../../package.json';

const HEADERS = { 'Access-Control-Allow-Origin': '*' };

/**
 * Saved results of the slot-grammar check (positional binding of EVA glyphs),
 * measured with the slot toolkit (scripts/slot_validation/op2_slots.py and
 * others). Static results, not computed live. Figures are numbers; texts follow
 * `?locale=`.
 */
export function GET({ url }) {
	const locale = apiLocale(url);
	if (!locale) return json(LOCALE_ERROR, { status: 400, headers: HEADERS });
	const C = slotGrammarContent(locale);

	return json(
		{
			version,
			locale,
			title: C.title,
			method: C.methodNote,
			headline: C.headline,
			glyphPositions: {
				columns: C.glyphPositions.columns,
				rows: GLYPH_POSITIONS,
				note: C.glyphPositions.note,
			},
			miStrata: {
				columns: C.miStrata.columns,
				rows: MI_STRATA,
				note: C.miStrata.note,
			},
			restrictiveness: {
				columns: C.restrictiveness.columns,
				rows: RESTRICTIVENESS.map((r) => ({ ...r, label: r.label[locale] })),
				note: C.restrictiveness.note,
			},
			sources: corpusSources(SOURCE_KEYS, locale),
			toolkit: {
				name: C.api.toolkitName,
				downloadUrl: `${url.origin}/downloads/slot-validation.zip`,
				scripts: ['op2_slots.py', 'op2_strip.py', 'op2_hebrew.py', 'op2_hebrew2.py', 'op2_fix.py', 'op2_mishnah.py', 'op2_model.py', 'op2_ch.py', 'stolfi.py', 'morphology.py'],
				note: C.api.toolkitNote,
			},
		},
		{ headers: HEADERS },
	);
}

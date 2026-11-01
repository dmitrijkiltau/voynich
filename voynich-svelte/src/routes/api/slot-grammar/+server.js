import { json } from '@sveltejs/kit';
import { GLYPH_POSITIONS, MI_STRATA, RESTRICTIVENESS, SOURCE_KEYS } from '$lib/components/sections/validierung/slot-grammar.data.js';
import { corpusSources } from '$lib/components/sections/validierung/corpora.data.js';
import { SLOT_GRAMMAR_CONTENT } from '$lib/components/sections/validierung/slot-grammar.content.js';
import { version } from '../../../../package.json';

/**
 * Gespeicherte Ergebnisse des OP2-Slot-Grammatik-Audits (Positionsbindung von
 * EVA-Glyphen). Gemessen mit dem reproduzierbaren Slot-Toolkit
 * (scripts/slot_validation/op2_slots.py, op2_model.py, op2_mishnah.py u.a.,
 * lokale Stolfi-Transkription + WLC-/Sefaria-Mischna-Referenzkorpora).
 * Statische Messergebnisse — nicht live berechnet und nicht aus
 * LEXICON/STATS ableitbar.
 */
export function GET({ url }) {
	return json(
		{
			version,
			title: SLOT_GRAMMAR_CONTENT.title,
			method: SLOT_GRAMMAR_CONTENT.methodNote,
			headline: SLOT_GRAMMAR_CONTENT.headline,
			glyphPositions: {
				columns: SLOT_GRAMMAR_CONTENT.glyphPositions.columns,
				rows: GLYPH_POSITIONS,
				note: SLOT_GRAMMAR_CONTENT.glyphPositions.note,
			},
			miStrata: {
				columns: SLOT_GRAMMAR_CONTENT.miStrata.columns,
				rows: MI_STRATA,
				note: SLOT_GRAMMAR_CONTENT.miStrata.note,
			},
			restrictiveness: {
				columns: SLOT_GRAMMAR_CONTENT.restrictiveness.columns,
				rows: RESTRICTIVENESS,
				note: SLOT_GRAMMAR_CONTENT.restrictiveness.note,
			},
			sources: corpusSources(SOURCE_KEYS, 'de'),
			toolkit: {
				name: 'Slot-Toolkit',
				downloadUrl: `${url.origin}/downloads/slot-validation.zip`,
				scripts: ['op2_slots.py', 'op2_strip.py', 'op2_hebrew.py', 'op2_hebrew2.py', 'op2_fix.py', 'op2_mishnah.py', 'op2_model.py', 'op2_ch.py', 'stolfi.py', 'morphology.py'],
				note: 'Reproduzierbare Analyse (op2_*.py); WLC- und Mischna-Referenzkorpora nicht enthalten, Download per Skript (fetch_wlc_zip.py, fetch_mishnah.py), siehe Toolkit-README.',
			},
		},
		{
			headers: { 'Access-Control-Allow-Origin': '*' },
		},
	);
}

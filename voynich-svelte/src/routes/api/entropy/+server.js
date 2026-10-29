import { json } from '@sveltejs/kit';
import { ENTROPY_STATS, SOURCE_KEYS } from '$lib/components/sections/validierung/entropy.data.js';
import { corpusSources } from '$lib/components/sections/validierung/corpora.data.js';
import { ENTROPY_CONTENT } from '$lib/components/sections/validierung/entropy.content.js';
import { version } from '../../../../package.json';

/**
 * Gespeicherte Ergebnisse des OP3-Entropie-Audits (Konditionalentropie H2).
 * Gemessen mit dem reproduzierbaren Entropie-Toolkit (scripts/entropy_validation/
 * op3_entropy_test.py, Manuskript-Transkription + WLC- und erweiterte Referenzkorpora, Generator-
 * Abfrage gegen /api/gibberish/protocol). Statische Messergebnisse — nicht live
 * berechnet und nicht aus LEXICON/STATS ableitbar.
 */
export function GET({ url }) {
	return json(
		{
			version,
			title: ENTROPY_CONTENT.title,
			method: ENTROPY_CONTENT.methodNote,
			headline: ENTROPY_CONTENT.headline,
			stats: ENTROPY_STATS,
			note: ENTROPY_CONTENT.stats.note,
			sources: corpusSources(SOURCE_KEYS, 'de'),
			toolkit: {
				name: 'Entropie-Toolkit',
				downloadUrl: `${url.origin}/downloads/entropy-validation.zip`,
				scripts: ['op3_entropy_test.py', 'fetch_wlc.py', 'fetch_extra.py', 'reference_texts.py', 'stolfi.py'],
				note: 'Reproduzierbare Analyse (op3_entropy_test.py); Referenzkorpora nicht enthalten — Download per Skript (fetch_wlc.py, fetch_extra.py), siehe Toolkit-README.',
			},
		},
		{
			headers: { 'Access-Control-Allow-Origin': '*' },
		},
	);
}

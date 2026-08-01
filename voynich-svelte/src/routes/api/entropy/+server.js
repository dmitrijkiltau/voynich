import { json } from '@sveltejs/kit';
import { ENTROPY_STATS, SOURCES } from '$lib/components/sections/validierung/entropy.data.js';
import { ENTROPY_CONTENT } from '$lib/components/sections/validierung/entropy.content.js';
import { version } from '../../../../package.json';

/**
 * Gespeicherte Ergebnisse des OP3-Entropie-Audits (Konditionalentropie H2).
 * Gemessen mit dem reproduzierbaren Entropie-Toolkit (scripts/entropy_validation/
 * op3_entropy_test.py, Manuskript-Transkription + WLC-Referenzkorpus, Generator-
 * Abfrage gegen /api/gibberish/protocol). Statische Messergebnisse — nicht live
 * berechnet und nicht aus LEXICON/STATS ableitbar.
 */
export function GET() {
	return json(
		{
			version,
			title: ENTROPY_CONTENT.title,
			method: ENTROPY_CONTENT.methodNote,
			headline: ENTROPY_CONTENT.headline,
			stats: ENTROPY_STATS,
			note: ENTROPY_CONTENT.stats.note,
			sources: SOURCES,
			toolkitNote:
				'Reproduzierbar via Entropie-Toolkit (op3_entropy_test.py, fetch_wlc.py, stolfi.py): scripts/entropy_validation/, Download /downloads/entropy-validation.zip.',
		},
		{
			headers: { 'Access-Control-Allow-Origin': '*' },
		},
	);
}

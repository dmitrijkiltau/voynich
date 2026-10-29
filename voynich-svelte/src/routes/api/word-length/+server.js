import { json } from '@sveltejs/kit';
import {
	DIST_STATS,
	WINDOW_CONCENTRATION,
	LENGTH_HISTOGRAM,
	BINOMIAL_FIT,
	AFFIX_DEPTH,
	SOURCE_KEYS,
} from '$lib/components/sections/validierung/word-length.data.js';
import { corpusSources } from '$lib/components/sections/validierung/corpora.data.js';
import { WORD_LENGTH_CONTENT } from '$lib/components/sections/validierung/word-length.content.js';
import { version } from '../../../../package.json';

/**
 * Gespeicherte Ergebnisse des OP1-Wortlängen-Audits (Wortlängenverteilung).
 * Gemessen mit dem reproduzierbaren OP1-Toolkit (scripts/word_length_validation/
 * op1_length_test.py, lokale Stolfi-Transkription + Sefaria-/WLC-/Wikisource-/
 * Perseus-/OpenITI-/eBible-Referenzkorpora und Naibbe-Chiffretext). Statische Messergebnisse — nicht live berechnet und
 * nicht aus LEXICON/STATS ableitbar.
 */
export function GET({ url }) {
	return json(
		{
			version,
			title: WORD_LENGTH_CONTENT.title,
			corpusNote: WORD_LENGTH_CONTENT.corpusNote,
			method: WORD_LENGTH_CONTENT.methodNote,
			headline: WORD_LENGTH_CONTENT.headline,
			distStats: {
				columns: WORD_LENGTH_CONTENT.distStats.columns,
				rows: DIST_STATS,
				note: WORD_LENGTH_CONTENT.distStats.note,
			},
			windowConcentration: {
				columns: WORD_LENGTH_CONTENT.windowConcentration.columns,
				rows: WINDOW_CONCENTRATION,
				note: WORD_LENGTH_CONTENT.windowConcentration.note,
			},
			lengthHistogram: LENGTH_HISTOGRAM,
			binomialFit: {
				columns: WORD_LENGTH_CONTENT.binomialFit.columns,
				rows: BINOMIAL_FIT,
				note: WORD_LENGTH_CONTENT.binomialFit.note,
			},
			affixDepth: {
				columns: AFFIX_DEPTH.columns,
				rows: AFFIX_DEPTH.rows,
				note: WORD_LENGTH_CONTENT.affixDepth.note,
			},
			remaining: WORD_LENGTH_CONTENT.remaining.items,
			sources: corpusSources(SOURCE_KEYS, 'de'),
			toolkit: {
				name: 'OP1-Toolkit',
				downloadUrl: `${url.origin}/downloads/word-length-validation.zip`,
				scripts: ['op1_length_test.py', 'fetch_all.py', 'fetch_wlc.py', 'fetch_mishnah.py', 'fetch_italian.py', 'fetch_latin.py', 'fetch_extra.py', 'reference_texts.py', 'stolfi.py'],
				note: 'Reproduzierbare Analyse (op1_length_test.py); Referenzkorpora nicht enthalten — Download per Skript (fetch_*.py), siehe Toolkit-README.',
			},
		},
		{
			headers: { 'Access-Control-Allow-Origin': '*' },
		},
	);
}

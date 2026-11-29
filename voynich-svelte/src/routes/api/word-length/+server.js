import { json } from '@sveltejs/kit';
import {
	DIST_STATS,
	WINDOW_CONCENTRATION,
	LENGTH_HISTOGRAM,
	BINOMIAL_FIT,
	SOURCE_KEYS,
} from '$lib/components/sections/validierung/word-length.data.js';
import { corpusSources } from '$lib/components/sections/validierung/corpora.data.js';
import { wordLengthContent } from '$lib/components/sections/validierung/word-length.content.js';
import { apiLocale, LOCALE_ERROR } from '$lib/components/sections/api/api-locale.js';
import { version } from '../../../../package.json';

const HEADERS = { 'Access-Control-Allow-Origin': '*' };

/**
 * Saved results of the word-length measurement, produced by the reproducible toolkit
 * (scripts/word_length_validation/op1_length_test.py, local Stolfi transcription,
 * Sefaria/WLC/Wikisource/Perseus/OpenITI/eBible reference corpora and Naibbe
 * ciphertext). Static results, not computed live. Figures are numbers; texts
 * follow `?locale=`.
 */
export function GET({ url }) {
	const locale = apiLocale(url);
	if (!locale) return json(LOCALE_ERROR, { status: 400, headers: HEADERS });
	const C = wordLengthContent(locale);

	/** @template {{ label: { de: string, en: string } }} T @param {T[]} rows */
	const localized = (rows) => rows.map((r) => ({ ...r, label: r.label[locale] }));

	return json(
		{
			version,
			locale,
			title: C.title,
			corpusNote: C.corpusNote,
			method: C.methodNote,
			headline: C.headline,
			distStats: {
				columns: C.distStats.columns,
				rows: localized(DIST_STATS),
				note: C.distStats.note,
			},
			windowConcentration: {
				columns: C.windowConcentration.columns,
				rows: localized(WINDOW_CONCENTRATION),
				note: C.windowConcentration.note,
			},
			lengthHistogram: { ...LENGTH_HISTOGRAM, columns: LENGTH_HISTOGRAM.columns.map((c) => c[locale]) },
			binomialFit: {
				columns: C.binomialFit.columns,
				rows: localized(BINOMIAL_FIT),
				note: C.binomialFit.note,
			},
			remaining: C.remaining.items,
			sources: corpusSources(SOURCE_KEYS, locale),
			toolkit: {
				name: C.api.toolkitName,
				downloadUrl: `${url.origin}/downloads/word-length-validation.zip`,
				scripts: ['op1_length_test.py', 'fetch_all.py', 'fetch_wlc.py', 'fetch_mishnah.py', 'fetch_italian.py', 'fetch_latin.py', 'fetch_extra.py', 'reference_texts.py', 'stolfi.py'],
				note: C.api.toolkitNote,
			},
		},
		{ headers: HEADERS },
	);
}

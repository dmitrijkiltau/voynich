import { json } from '@sveltejs/kit';
import { ENTROPY_STATS, SOURCE_KEYS } from '$lib/components/sections/validierung/entropy.data.js';
import { corpusSources } from '$lib/components/sections/validierung/corpora.data.js';
import { entropyContent } from '$lib/components/sections/validierung/entropy.content.js';
import { apiLocale, LOCALE_ERROR } from '$lib/components/sections/api/api-locale.js';
import { version } from '../../../../package.json';

const HEADERS = { 'Access-Control-Allow-Origin': '*' };

/**
 * Saved results of the entropy check (conditional entropy H2), measured with the
 * entropy toolkit (scripts/entropy_validation/op3_entropy_test.py). Static
 * results, not computed live. Figures are numbers; texts follow `?locale=`.
 */
export function GET({ url }) {
	const locale = apiLocale(url);
	if (!locale) return json(LOCALE_ERROR, { status: 400, headers: HEADERS });
	const C = entropyContent(locale);

	return json(
		{
			version,
			locale,
			title: C.title,
			method: C.methodNote,
			headline: C.headline,
			stats: ENTROPY_STATS.map((r) => ({ ...r, label: r.label[locale] })),
			note: C.stats.note,
			sources: corpusSources(SOURCE_KEYS, locale),
			toolkit: {
				name: C.api.toolkitName,
				downloadUrl: `${url.origin}/downloads/entropy-validation.zip`,
				scripts: ['op3_entropy_test.py', 'fetch_wlc.py', 'fetch_extra.py', 'reference_texts.py', 'stolfi.py'],
				note: C.api.toolkitNote,
			},
		},
		{ headers: HEADERS },
	);
}

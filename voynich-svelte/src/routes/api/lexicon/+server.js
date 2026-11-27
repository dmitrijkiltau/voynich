import { json } from '@sveltejs/kit';
import { LEXICON } from '$lib/components/sections/archive/model.js';
import * as LEXICON_DATA from '$lib/components/sections/lexicon/lexicon.data.js';
import { version } from '../../../../package.json';

const { LEXICON: RAW_LEXICON, LEXICON_ALIASES } = LEXICON_DATA;

// eva → name of the lexicon.data.js array it is defined in (STEM_WORDS, PREF_*, SYNTAX_*).
// First definition wins, matching how LEXICON itself is assembled.
const SECTION_BY_EVA = /** @type {Map<string, string>} */ (new Map());
for (const [name, value] of Object.entries(LEXICON_DATA)) {
	if (!/^(STEM_WORDS|PREF_|SYNTAX_)/.test(name) || !Array.isArray(value)) continue;
	for (const entry of value) {
		if (!SECTION_BY_EVA.has(entry.eva)) SECTION_BY_EVA.set(entry.eva, name);
	}
}

/** @param {URL} url */
function parseFilters(url) {
	const minStars = url.searchParams.get('minStars');
	const fields = url.searchParams.get('fields');
	return {
		minStars: minStars ? parseInt(minStars, 10) : null,
		fields: fields ? fields.split(',').map(s => s.trim()) : null,
		raw: url.searchParams.get('raw') === 'true',
	};
}

/**
 * @param {any[]} entries
 * @param {string[] | null} fields
 */
function pickFields(entries, fields) {
	if (!fields) return entries;
	return entries.map(e => {
		/** @type {Record<string, any>} */
		const obj = {};
		for (const f of fields) {
			if (f in e) obj[f] = e[f];
		}
		return obj;
	});
}

export function GET({ url }) {
	const { minStars, fields, raw } = parseFilters(url);

	// raw: the entries exactly as maintained in lexicon.data.js (manual rulesApplied and
	// confidenceStars, no build-time enrichment) — for external tools that must not see
	// auto-derived values.
	/** @type {any[]} */
	let data = (raw ? RAW_LEXICON : LEXICON)
		.map((/** @type {{ eva: string }} */ e) => ({ ...e, section: SECTION_BY_EVA.get(e.eva) ?? null }));
	if (minStars !== null && !isNaN(minStars)) {
		data = data.filter(e => (e.confidenceStars ?? 0) >= minStars);
	}

	return json({ version, count: data.length, data: pickFields(data, fields), aliases: LEXICON_ALIASES }, {
		headers: { 'Access-Control-Allow-Origin': '*' },
	});
}

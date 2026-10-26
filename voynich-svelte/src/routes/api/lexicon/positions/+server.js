import { json } from '@sveltejs/kit';
import { FOLIO_LANG } from '$lib/components/sections/lexicon/lexicon.meta.js';
import { DEFAULT_BINS, aggregateGlyphPositions, tokenizeGlyphs } from '$lib/components/sections/lexicon/glyph-position.utils.js';
import { deriveParagraphInfo } from '$lib/eva-utils.js';
import { version } from '../../../../../package.json';

const _folioModules = /** @type {Record<string, any>} */ (
	import.meta.glob('../../../../lib/folios/*.json', { eager: true })
);

// Every consensus token of the corpus, split into glyphs once at module load.
// Repeated word occurrences all count — word types are not deduplicated.
/** @type {import('$lib/components/sections/lexicon/glyph-position.utils.js').GlyphWord[]} */
const WORDS = [];

for (const mod of Object.values(_folioModules)) {
	const data = /** @type {any} */ (mod.default ?? mod);
	const paragraphs = /** @type {Record<string, Record<string, string>> | undefined} */ (data?.transcriptions?.paragraphs);
	if (!paragraphs) continue;
	const lang = FOLIO_LANG[data.folio] ?? null;

	for (const [para, variants] of Object.entries(paragraphs)) {
		for (const tok of deriveParagraphInfo(para, variants).tokens) {
			if (tok.word) WORDS.push({ glyphs: tokenizeGlyphs(tok.word), lang, uncertain: tok.uncertain });
		}
	}
}

const LONGEST_WORD = WORDS.reduce((max, w) => Math.max(max, w.glyphs.length), 0);
const LANGS = ['all', 'A', 'B'];

/**
 * @param {string | null} raw
 * @param {number} def
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
function parseIntParam(raw, def, min, max) {
	const v = parseInt(raw ?? '', 10);
	return Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : def;
}

export function GET({ url }) {
	const lang = /** @type {'all' | 'A' | 'B'} */ (url.searchParams.get('lang') || 'all');
	if (!LANGS.includes(lang)) {
		return json({ error: `Unknown lang "${lang}". Use all, A or B.` }, {
			status: 400, headers: { 'Access-Control-Allow-Origin': '*' },
		});
	}

	const minLength = parseIntParam(url.searchParams.get('minLength'), 1, 1, LONGEST_WORD);
	const maxLength = parseIntParam(url.searchParams.get('maxLength'), LONGEST_WORD, minLength, LONGEST_WORD);
	// A single word length gets one bin per glyph slot; mixed lengths use relative position.
	const defaultBins = minLength === maxLength ? Math.max(2, minLength) : DEFAULT_BINS;
	const bins = parseIntParam(url.searchParams.get('bins'), defaultBins, 2, 30);
	const uncertain = url.searchParams.get('uncertain') === '1';

	const { wordCount, glyphCount, rows } = aggregateGlyphPositions(WORDS, { minLength, maxLength, bins, lang, uncertain });

	// Words per glyph length under the current language/uncertainty filter — lets the
	// client label its length choices without a second request.
	/** @type {Record<number, number>} */
	const lengthHistogram = {};
	for (const w of WORDS) {
		if (lang !== 'all' && w.lang !== lang) continue;
		if (!uncertain && w.uncertain) continue;
		lengthHistogram[w.glyphs.length] = (lengthHistogram[w.glyphs.length] ?? 0) + 1;
	}

	return json({
		version,
		params: { minLength, maxLength, bins, lang, uncertain },
		meta: { wordCount, glyphCount, longestWordLength: LONGEST_WORD, lengthHistogram },
		data: rows,
	}, {
		headers: { 'Access-Control-Allow-Origin': '*' },
	});
}

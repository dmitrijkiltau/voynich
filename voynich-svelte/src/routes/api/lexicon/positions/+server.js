import { json } from '@sveltejs/kit';
import { FOLIO_LANG } from '$lib/components/sections/lexicon/lexicon.meta.js';
import { DEFAULT_BINS, DEFAULT_WORD_LIMIT, aggregatePositions, tokenizeGlyphs } from '$lib/components/sections/lexicon/position-profile.utils.js';
import { deriveParagraphInfo } from '$lib/eva-utils.js';
import { version } from '../../../../../package.json';

const _folioModules = /** @type {Record<string, any>} */ (
	import.meta.glob('../../../../lib/folios/*.json', { eager: true })
);

/** @typedef {import('$lib/components/sections/lexicon/position-profile.utils.js').PositionSequence} PositionSequence */

// Both scopes are built once at module load from the consensus tokens. Repeated
// occurrences all count — word types are not deduplicated.
/** @type {Record<'glyphs' | 'words', PositionSequence[]>} */
const SEQUENCES = { glyphs: [], words: [] };

for (const mod of Object.values(_folioModules)) {
	const data = /** @type {any} */ (mod.default ?? mod);
	const paragraphs = /** @type {Record<string, Record<string, string>> | undefined} */ (data?.transcriptions?.paragraphs);
	if (!paragraphs) continue;
	const lang = FOLIO_LANG[data.folio] ?? null;

	for (const [para, variants] of Object.entries(paragraphs)) {
		const tokens = deriveParagraphInfo(para, variants).tokens.filter((t) => t.word);

		for (const tok of tokens) {
			const glyphs = tokenizeGlyphs(tok.word);
			SEQUENCES.glyphs.push({ units: glyphs, lang, uncertain: glyphs.map(() => tok.uncertain) });
		}

		// Running-text lines only (P loci) — labels, radial and circular text have no line flow.
		if (para.startsWith('P') && tokens.length) {
			SEQUENCES.words.push({ units: tokens.map((t) => t.word), lang, uncertain: tokens.map((t) => t.uncertain) });
		}
	}
}

const LONGEST = {
	glyphs: SEQUENCES.glyphs.reduce((max, s) => Math.max(max, s.units.length), 0),
	words: SEQUENCES.words.reduce((max, s) => Math.max(max, s.units.length), 0),
};
const UNITS = ['glyphs', 'words'];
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

/** @param {string} message */
function badRequest(message) {
	return json({ error: message }, { status: 400, headers: { 'Access-Control-Allow-Origin': '*' } });
}

export function GET({ url }) {
	const unit = /** @type {'glyphs' | 'words'} */ (url.searchParams.get('unit') || 'glyphs');
	if (!UNITS.includes(unit)) return badRequest(`Unknown unit "${unit}". Use glyphs or words.`);
	const lang = /** @type {'all' | 'A' | 'B'} */ (url.searchParams.get('lang') || 'all');
	if (!LANGS.includes(lang)) return badRequest(`Unknown lang "${lang}". Use all, A or B.`);

	const longest = LONGEST[unit];
	const minLength = parseIntParam(url.searchParams.get('minLength'), 1, 1, longest);
	const maxLength = parseIntParam(url.searchParams.get('maxLength'), longest, minLength, longest);
	// A single sequence length gets one bin per slot; mixed lengths use relative position.
	const defaultBins = minLength === maxLength ? Math.max(2, minLength) : DEFAULT_BINS;
	const bins = parseIntParam(url.searchParams.get('bins'), defaultBins, 2, 30);
	const uncertain = url.searchParams.get('uncertain') === '1';
	// Glyphs: the full inventory, alphabetical. Words: the most frequent ones, by rank.
	const limit = unit === 'words' ? parseIntParam(url.searchParams.get('limit'), DEFAULT_WORD_LIMIT, 1, 200) : undefined;
	const sort = unit === 'words' ? 'count' : 'alpha';

	const sequences = SEQUENCES[unit];
	const { sequenceCount, unitCount, rows } = aggregatePositions(sequences, { minLength, maxLength, bins, lang, uncertain, sort, limit });

	// Sequences per length under the current language/uncertainty filter — lets the
	// client label its length choices without a second request.
	/** @type {Record<number, number>} */
	const lengthHistogram = {};
	for (const s of sequences) {
		if (lang !== 'all' && s.lang !== lang) continue;
		if (!uncertain && s.uncertain.every(Boolean)) continue;
		lengthHistogram[s.units.length] = (lengthHistogram[s.units.length] ?? 0) + 1;
	}

	return json({
		version,
		params: { unit, minLength, maxLength, bins, lang, uncertain, ...(limit ? { limit } : {}) },
		meta: { sequenceCount, unitCount, longestSequence: longest, lengthHistogram },
		data: rows,
	}, {
		headers: { 'Access-Control-Allow-Origin': '*' },
	});
}

/**
 * Glyph position profile: where each EVA glyph occurs within words
 * (beginning → middle → end). Shared by /api/lexicon/positions (aggregation)
 * and GlyphPositionSection (colour bands, axis labels).
 */

/** Multi-letter EVA glyphs, longest first — matched greedily before single letters. */
export const GLYPH_GROUPS = ['cfh', 'ckh', 'cph', 'cth', 'ch', 'sh'];

/** Default number of position bins when words of different lengths are mixed. */
export const DEFAULT_BINS = 15;

/**
 * Upper bounds (in % of all counted glyphs) of the colour bands; the last band is open-ended.
 * Band n is drawn with --heat-(n+1).
 */
export const FREQUENCY_BANDS = [0.1, 0.5, 1, 2, 5, 9];

/**
 * @typedef {Object} GlyphWord
 * @property {string[]} glyphs
 * @property {'A' | 'B' | null} lang - Currier language of the folio
 * @property {boolean} uncertain - consensus reading is uncertain
 */

/**
 * @typedef {Object} GlyphPositionRow
 * @property {string} glyph
 * @property {number} count - occurrences within the filtered words
 * @property {number} share - % of all counted glyphs
 * @property {number[]} bins - occurrences per position bin
 */

/**
 * Split an EVA word into glyphs: bench groups (cfh, ckh, cph, cth, ch, sh) by
 * longest match, every other letter on its own. A counting convention, not a
 * decipherment.
 * @param {string} word
 * @returns {string[]}
 */
export function tokenizeGlyphs(word) {
	/** @type {string[]} */
	const glyphs = [];
	let i = 0;
	while (i < word.length) {
		const group = GLYPH_GROUPS.find((g) => word.startsWith(g, i));
		const glyph = group ?? word[i];
		glyphs.push(glyph);
		i += glyph.length;
	}
	return glyphs;
}

/**
 * Map a glyph index to a position bin. Relative position = index / (length − 1),
 * split into `bins` equal intervals; first and last glyph land on the end bins,
 * single-glyph words in the middle. With bins === length every slot gets its own bin.
 * @param {number} index
 * @param {number} length
 * @param {number} bins
 * @returns {number}
 */
export function positionBin(index, length, bins) {
	const pos = length > 1 ? index / (length - 1) : 0.5;
	return Math.min(bins - 1, Math.floor(pos * bins));
}

/**
 * Aggregate glyph position profiles over the words matching the filter.
 * @param {GlyphWord[]} words
 * @param {{ minLength: number, maxLength: number, bins: number, lang: 'all' | 'A' | 'B', uncertain: boolean }} filter
 * @returns {{ wordCount: number, glyphCount: number, rows: GlyphPositionRow[] }}
 */
export function aggregateGlyphPositions(words, { minLength, maxLength, bins, lang, uncertain }) {
	/** @type {Map<string, number[]>} */
	const byGlyph = new Map();
	let wordCount = 0;
	let glyphCount = 0;

	for (const w of words) {
		const n = w.glyphs.length;
		if (n < minLength || n > maxLength) continue;
		if (lang !== 'all' && w.lang !== lang) continue;
		if (!uncertain && w.uncertain) continue;

		wordCount++;
		glyphCount += n;
		for (let i = 0; i < n; i++) {
			let counts = byGlyph.get(w.glyphs[i]);
			if (!counts) {
				counts = new Array(bins).fill(0);
				byGlyph.set(w.glyphs[i], counts);
			}
			counts[positionBin(i, n, bins)]++;
		}
	}

	const rows = [...byGlyph.entries()]
		.map(([glyph, counts]) => {
			const count = counts.reduce((a, b) => a + b, 0);
			return { glyph, count, share: glyphCount ? (count / glyphCount) * 100 : 0, bins: counts };
		})
		.sort((a, b) => a.glyph.localeCompare(b.glyph));

	return { wordCount, glyphCount, rows };
}

/**
 * Colour band (0-based) for a glyph's overall share in %.
 * @param {number} share
 * @returns {number}
 */
export function frequencyBand(share) {
	const idx = FREQUENCY_BANDS.findIndex((upper) => share < upper);
	return idx < 0 ? FREQUENCY_BANDS.length : idx;
}

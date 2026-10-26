/**
 * Position profiles: where an item occurs within its enclosing sequence
 * (beginning → middle → end). Two scopes share the same maths:
 *   - 'glyphs' — EVA glyphs within words
 *   - 'words'  — EVA words within text lines
 * Used by /api/lexicon/positions (aggregation) and PositionProfileSection
 * (colour bands, axis labels).
 */

/** @typedef {'glyphs' | 'words'} PositionUnit */

/** Multi-letter EVA glyphs, longest first — matched greedily before single letters. */
export const GLYPH_GROUPS = ['cfh', 'ckh', 'cph', 'cth', 'ch', 'sh'];

/** Default number of position bins when sequences of different lengths are mixed. */
export const DEFAULT_BINS = 15;

/** Default number of word panels — words are ranked, glyphs are always shown in full. */
export const DEFAULT_WORD_LIMIT = 40;

/**
 * Upper bounds (in % of all counted items) of the colour bands; the last band is
 * open-ended. Band n is drawn with --heat-(n+1). Words are far less concentrated
 * than glyphs (the most frequent word is ~2 % of tokens), hence a finer scale.
 * @type {Record<PositionUnit, number[]>}
 */
export const FREQUENCY_BANDS = {
	glyphs: [0.1, 0.5, 1, 2, 5, 9],
	words: [0.25, 0.5, 0.75, 1, 1.5, 2],
};

/**
 * @typedef {Object} PositionSequence
 * @property {string[]} units - glyphs of a word, or words of a line
 * @property {'A' | 'B' | null} lang - Currier language of the folio
 * @property {boolean[]} uncertain - per unit: consensus reading is uncertain
 */

/**
 * @typedef {Object} PositionRow
 * @property {string} item
 * @property {number} count - occurrences within the filtered sequences
 * @property {number} share - % of all counted items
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
 * Map an index to a position bin. Relative position = index / (length − 1),
 * split into `bins` equal intervals; first and last item land on the end bins,
 * single-item sequences in the middle. With bins === length every slot gets its own bin.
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
 * Aggregate position profiles over the sequences matching the filter. Every
 * unit keeps its position within the full sequence, even where neighbouring
 * uncertain units are excluded from the counts.
 * @param {PositionSequence[]} sequences
 * @param {{ minLength: number, maxLength: number, bins: number, lang: 'all' | 'A' | 'B', uncertain: boolean, sort: 'alpha' | 'count', limit?: number }} filter
 * @returns {{ sequenceCount: number, unitCount: number, rows: PositionRow[] }}
 */
export function aggregatePositions(sequences, { minLength, maxLength, bins, lang, uncertain, sort, limit }) {
	/** @type {Map<string, number[]>} */
	const byItem = new Map();
	let sequenceCount = 0;
	let unitCount = 0;

	for (const seq of sequences) {
		const n = seq.units.length;
		if (n < minLength || n > maxLength) continue;
		if (lang !== 'all' && seq.lang !== lang) continue;

		let counted = 0;
		for (let i = 0; i < n; i++) {
			if (!uncertain && seq.uncertain[i]) continue;
			let counts = byItem.get(seq.units[i]);
			if (!counts) {
				counts = new Array(bins).fill(0);
				byItem.set(seq.units[i], counts);
			}
			counts[positionBin(i, n, bins)]++;
			counted++;
		}
		if (counted) sequenceCount++;
		unitCount += counted;
	}

	const rows = [...byItem.entries()]
		.map(([item, counts]) => {
			const count = counts.reduce((a, b) => a + b, 0);
			return { item, count, share: unitCount ? (count / unitCount) * 100 : 0, bins: counts };
		})
		.sort((a, b) => sort === 'count' ? b.count - a.count || a.item.localeCompare(b.item) : a.item.localeCompare(b.item));

	return { sequenceCount, unitCount, rows: limit ? rows.slice(0, limit) : rows };
}

/**
 * Colour band (0-based) for an item's overall share in %.
 * @param {number} share
 * @param {PositionUnit} unit
 * @returns {number}
 */
export function frequencyBand(share, unit) {
	const bands = FREQUENCY_BANDS[unit];
	const idx = bands.findIndex((upper) => share < upper);
	return idx < 0 ? bands.length : idx;
}

/**
 * Token indexes of the majority-consensus corpus, derived from the corpus base
 * (corpus.js, spec scripts/CORPUS.md) in manuscript order. Independent of any reading model.
 */
import { CORPUS, CORPUS_PAGES, isPositionLocus } from './corpus.js';
import { boundaryFlags } from './eva-utils.js';

/**
 * Every transcribed folio with its parsed paragraphs, for consumers that need their own
 * pass over the corpus without parsing it again.
 * @type {{
 *   data: any,
 *   folio: string,
 *   paragraphs: {
 *     para: string,
 *     cls: import('./locus-classes.data.js').LocusClass,
 *     role: import('./locus-classes.data.js').LocusRole | null,
 *     variants: Record<string, string>,
 *     info: import('./eva-utils.js').ParagraphInfo,
 *     signers: string[][],
 *     flags: import('./eva-utils.js').BoundaryFlags[],
 *   }[],
 * }[]}
 */
export const PARSED_FOLIOS = [];

/**
 * One entry per word and locus. Boundary flags (see eva-utils.js's boundaryFlags()) are
 * OR-combined across all occurrences of the word within the locus, since a word can
 * repeat at different positions within one line; they are set only for loci of the
 * 'positions' view (corpus.js) and false elsewhere.
 * @type {Record<string, ({folio: string, para: string, majority: string[], agreedCount: number, totalCount: number} & import('./eva-utils.js').BoundaryFlags)[]>}
 */
export const TOKEN_INDEX = {};

/**
 * Per-word tallies over every token occurrence (not deduplicated per locus like
 * TOKEN_INDEX): total count plus how many of those occurrences sit at each
 * structural boundary. Boundaries are only counted in the 'positions' view
 * (corpus.js); occurrences in all other loci go to nonParagraphCount instead.
 * Feeds WORD_INDEX.
 * @type {Record<string, { count: number, nonParagraphCount: number } & Record<keyof import('./eva-utils.js').BoundaryFlags, number>>}
 */
const _TOKEN_TALLY = {};

const BOUNDARY_FIELDS = /** @type {const} */ ([
	'lineStart', 'lineEnd', 'lineEndPlant',
	'phraseStart', 'phraseEnd', 'phraseEndPlant',
	'paragraphEnd', 'paragraphEndPlant',
]);

/**
 * Ordered per-paragraph word sequences (majority-consensus tokens, same source as
 * TOKEN_INDEX). Unlike TOKEN_INDEX (a flat, order-less bag keyed by word), this keeps
 * paragraph order intact — needed for adjacency-based rules (R19, R44) that a flat
 * token-bag sample can't see. One entry per locus of the 'all' view, in corpus order.
 * @type {{ folio: string, para: string, words: string[] }[]}
 */
export const PARAGRAPH_POOL = [];

/** @type {import('./eva-utils.js').BoundaryFlags} */
const NO_FLAGS = {
	lineStart: false, lineEnd: false, lineEndPlant: false,
	phraseStart: false, phraseEnd: false, phraseEndPlant: false,
	paragraphEnd: false, paragraphEndPlant: false,
};

/** @type {Map<string, (typeof PARSED_FOLIOS)[number]>} */
const _parsedByFolio = new Map();

for (const loc of CORPUS) {
	const { folio, locus: para, variants, info, signers, totalCount } = loc;
	let page = _parsedByFolio.get(folio);
	if (!page) {
		page = { data: CORPUS_PAGES.get(folio), folio, paragraphs: [] };
		_parsedByFolio.set(folio, page);
		PARSED_FOLIOS.push(page);
	}
	page.paragraphs.push({ para, cls: loc.cls, role: loc.role, variants, info, signers, flags: boundaryFlags(info.tokens) });

	if (loc.tokens.length) PARAGRAPH_POOL.push({ folio, para, words: loc.tokens.map((t) => t.word) });

	// Boundary flags count only in the 'positions' view (text lines of at least two words).
	const positional = isPositionLocus(loc);
	const flags = loc.tokens.map((t) => (positional ? {
		lineStart: t.lineStart, lineEnd: t.lineEnd, lineEndPlant: t.lineEndPlant,
		phraseStart: t.phraseStart, phraseEnd: t.phraseEnd, phraseEndPlant: t.phraseEndPlant,
		paragraphEnd: t.paragraphEnd, paragraphEndPlant: t.paragraphEndPlant,
	} : NO_FLAGS));

	for (let i = 0; i < loc.tokens.length; i++) {
		const tally = (_TOKEN_TALLY[loc.tokens[i].word] ??= /** @type {any} */ (
			Object.fromEntries([['count', 0], ['nonParagraphCount', 0], ...BOUNDARY_FIELDS.map((f) => [f, 0])])
		));
		tally.count++;
		if (!positional) {
			tally.nonParagraphCount++;
			continue;
		}
		for (const field of BOUNDARY_FIELDS) if (flags[i][field]) tally[field]++;
	}

	/** @type {Map<string, import('./eva-utils.js').BoundaryFlags>} */
	const wordFlags = new Map();
	for (let i = 0; i < loc.tokens.length; i++) {
		const w = loc.tokens[i].word;
		const f = flags[i];
		const acc = wordFlags.get(w);
		wordFlags.set(w, acc ? {
			lineStart: acc.lineStart || f.lineStart,
			lineEnd: acc.lineEnd || f.lineEnd,
			lineEndPlant: acc.lineEndPlant || f.lineEndPlant,
			phraseStart: acc.phraseStart || f.phraseStart,
			phraseEnd: acc.phraseEnd || f.phraseEnd,
			phraseEndPlant: acc.phraseEndPlant || f.phraseEndPlant,
			paragraphEnd: acc.paragraphEnd || f.paragraphEnd,
			paragraphEndPlant: acc.paragraphEndPlant || f.paragraphEndPlant,
		} : f);
	}

	const seenInPara = new Set();
	for (const [i, tok] of loc.tokens.entries()) {
		if (seenInPara.has(tok.word)) continue;
		seenInPara.add(tok.word);
		const majority = signers[i];
		(TOKEN_INDEX[tok.word] ??= []).push({
			folio, para, majority, agreedCount: majority.length, totalCount,
			.../** @type {import('./eva-utils.js').BoundaryFlags} */ (wordFlags.get(tok.word)),
		});
	}
}

// ── Word frequency index ──────────────────────────────────────────────────────
// Counts every token occurrence (repeats within one locus included), with per-occurrence
// boundary counters (lineStart/lineEnd, phraseStart/phraseEnd, paragraphEnd and their
// *Plant variants; see eva-utils.js's boundaryFlags()) tallied during the corpus traversal
// above; folioCount comes from TOKEN_INDEX. The boundary counters read the 'positions'
// view (corpus.js); occurrences elsewhere (labels, titles, rings, radial text, one-word
// lines) are counted in nonParagraphCount; count and folioCount include them. Shared by
// /api/lexicon/frequencies and the per-entry lexicon API.

/** @type {Record<string, { count: number, nonParagraphCount: number, folioCount: number, lineStart: number, lineEnd: number, lineEndPlant: number, phraseStart: number, phraseEnd: number, phraseEndPlant: number, paragraphEnd: number, paragraphEndPlant: number }>} */
export const WORD_INDEX = {};

for (const [word, occurrences] of Object.entries(TOKEN_INDEX)) {
	const tally = _TOKEN_TALLY[word];
	const entry = /** @type {any} */ ({ count: tally.count, nonParagraphCount: tally.nonParagraphCount, folioCount: new Set(occurrences.map(o => o.folio)).size });
	for (const field of BOUNDARY_FIELDS) entry[field] = tally[field];
	WORD_INDEX[word] = entry;
}

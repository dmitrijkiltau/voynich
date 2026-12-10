/**
 * Token indexes of the majority-consensus corpus, built in one pass over the folio JSONs.
 * Independent of any reading model.
 */
import { deriveParagraphInfo, tokenSigners, boundaryFlags, isPositionLocus } from './eva-utils.js';

const _folioModules = /** @type {Record<string, any>} */ (
	import.meta.glob('./folios/*.json', { eager: true })
);

/**
 * Every transcribed folio with its parsed paragraphs, for consumers that need their own
 * pass over the corpus without parsing it again.
 * @type {{
 *   data: any,
 *   folio: string,
 *   paragraphs: {
 *     para: string,
 *     variants: Record<string, string>,
 *     info: import('./eva-utils.js').ParagraphInfo,
 *     signers: string[][],
 *     flags: import('./eva-utils.js').BoundaryFlags[],
 *   }[],
 * }[]}
 */
export const PARSED_FOLIOS = [];

/**
 * Boundary flags (see eva-utils.js's boundaryFlags()) are OR-combined across all
 * occurrences of the word within this one locus, since a word can repeat at
 * different positions within a single P.N entry.
 * @type {Record<string, ({folio: string, para: string, majority: string[], agreedCount: number, totalCount: number} & import('./eva-utils.js').BoundaryFlags)[]>}
 */
export const TOKEN_INDEX = {};

/**
 * Per-word tallies over every token occurrence (not deduplicated per locus like
 * TOKEN_INDEX): total count plus how many of those occurrences sit at each
 * structural boundary. Boundaries are only counted in running-text paragraph loci
 * (eva-utils.js's isPositionLocus()); occurrences in all other loci go to
 * nonParagraphCount instead. Feeds WORD_INDEX.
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
 * token-bag sample can't see. Built during the same folio traversal as TOKEN_INDEX, so
 * no extra corpus scan.
 * @type {{ folio: string, para: string, words: string[] }[]}
 */
export const PARAGRAPH_POOL = [];

for (const mod of Object.values(_folioModules)) {
	const data = /** @type {any} */ (mod.default ?? mod);
	const paragraphs = /** @type {Record<string, Record<string, string>> | undefined} */ (data?.transcriptions?.paragraphs);
	if (!paragraphs) continue;
	const folio = /** @type {string} */ (data.folio);
	/** @type {(typeof PARSED_FOLIOS)[number]['paragraphs']} */
	const parsed = [];

	for (const [para, variants] of Object.entries(paragraphs)) {
		const info = deriveParagraphInfo(para, variants);
		const totalCount = Object.keys(variants).length;

		if (info.tokens.length) {
			PARAGRAPH_POOL.push({ folio, para, words: info.tokens.map(t => t.word) });
		}

		// Per-token signers for accurate agreedCount (not limited to eligible set).
		const signers = tokenSigners(info, variants);

		const flags = boundaryFlags(info.tokens);
		const positional = isPositionLocus(para, info.tokens.length);
		for (let i = 0; i < info.tokens.length; i++) {
			const tally = (_TOKEN_TALLY[info.tokens[i].word] ??= /** @type {any} */ (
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
		for (let i = 0; i < info.tokens.length; i++) {
			const w = info.tokens[i].word;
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
		for (const [i, tok] of info.tokens.entries()) {
			if (seenInPara.has(tok.word)) continue;
			seenInPara.add(tok.word);
			const majority = signers[i];
			(TOKEN_INDEX[tok.word] ??= []).push({
				folio, para, majority, agreedCount: majority.length, totalCount,
				.../** @type {import('./eva-utils.js').BoundaryFlags} */ (wordFlags.get(tok.word)),
			});
		}

		parsed.push({ para, variants, info, signers, flags });
	}

	PARSED_FOLIOS.push({ data, folio, paragraphs: parsed });
}

// ── Word frequency index ──────────────────────────────────────────────────────
// Counts every token occurrence (repeats within one locus included), with per-occurrence
// boundary counters (lineStart/lineEnd, phraseStart/phraseEnd, paragraphEnd and their
// *Plant variants; see eva-utils.js's boundaryFlags()) tallied during the folio traversal
// above; folioCount comes from TOKEN_INDEX. The boundary counters count only running-text
// paragraph loci (isPositionLocus()); occurrences elsewhere (labels, rings, radial text,
// single-token loci) are counted in nonParagraphCount; count and folioCount include them. Shared by /api/lexicon/frequencies and the per-entry lexicon API.

/** @type {Record<string, { count: number, nonParagraphCount: number, folioCount: number, lineStart: number, lineEnd: number, lineEndPlant: number, phraseStart: number, phraseEnd: number, phraseEndPlant: number, paragraphEnd: number, paragraphEndPlant: number }>} */
export const WORD_INDEX = {};

for (const [word, occurrences] of Object.entries(TOKEN_INDEX)) {
	const tally = _TOKEN_TALLY[word];
	const entry = /** @type {any} */ ({ count: tally.count, nonParagraphCount: tally.nonParagraphCount, folioCount: new Set(occurrences.map(o => o.folio)).size });
	for (const field of BOUNDARY_FIELDS) entry[field] = tally[field];
	WORD_INDEX[word] = entry;
}

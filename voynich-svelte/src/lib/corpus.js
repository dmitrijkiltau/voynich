/**
 * The corpus base: one record per transcription locus, built once from the folio JSONs
 * (spec: scripts/CORPUS.md). Every corpus statistic in the app reads a named view of
 * CORPUS instead of scanning the folios itself; the workfile export writes the same
 * records, so scripts read the identical base. Independent of any reading model.
 */
import { deriveParagraphInfo, tokenSigners, boundaryFlags } from './eva-utils.js';
import { extFolioOrder } from './folio-index.js';
import {
	DOCUMENTED_CLASSES, TITLE_LETTER, TEXT_MIN_MEDIAN_TOKENS, LOCUS_CLASS_OVERRIDES,
} from './locus-classes.data.js';

/**
 * @typedef {import('./locus-classes.data.js').LocusClass} LocusClass
 * @typedef {import('./locus-classes.data.js').LocusRole} LocusRole
 * @typedef {import('./eva-utils.js').BoundaryFlags & {
 *   word: string,
 *   uncertain: boolean,
 *   agreedCount: number,
 *   paragraphStart: boolean,
 * }} CorpusToken
 *   Boundary flags: 'line' = the locus (one manuscript line), 'phrase' = a segment
 *   delimited by '-' within it, 'paragraph' = '=' delimited. paragraphStart marks the
 *   first token of a paragraph (text lines only).
 * @typedef {{
 *   folio: string,
 *   locus: string,
 *   seq: number,
 *   cls: LocusClass,
 *   role: LocusRole | null,
 *   paragraph: string | null,
 *   totalCount: number,
 *   tokens: CorpusToken[],
 *   variants: Record<string, string>,
 *   info: import('./eva-utils.js').ParagraphInfo,
 *   signers: string[][],
 * }} CorpusLocus
 *   seq: position of the locus on its page (transcription order); paragraph: id of the
 *   paragraph the locus's first token belongs to ("f1r#1"), text lines only.
 * @typedef {'all' | 'text' | 'textCertain' | 'positions' | 'labels' | 'rings'} ViewName
 */

const _folioModules = /** @type {Record<string, any>} */ (
	import.meta.glob('./folios/*.json', { eager: true })
);

/** @param {number[]} xs */
function median(xs) {
	const s = [...xs].sort((a, b) => a - b);
	const m = s.length >> 1;
	return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/**
 * Class and role of every locus of one page, in page order (rules: locus-classes.data.js).
 * @param {string} folio
 * @param {{ locus: string, info: import('./eva-utils.js').ParagraphInfo }[]} loci
 * @returns {{ cls: LocusClass, role: LocusRole | null }[]}
 */
function classifyPage(folio, loci) {
	/** @type {Record<string, number[]>} */
	const lengths = {};
	for (const { locus, info } of loci) (lengths[locus[0]] ??= []).push(info.tokens.length);

	return loci.map(({ locus }) => {
		const letter = locus[0];
		const override = LOCUS_CLASS_OVERRIDES.find((o) => o.folio === folio && o.letter === letter);
		/** @type {{ cls: LocusClass, role: LocusRole | null }} */
		let out;
		if (override) out = { cls: override.cls, role: override.cls === 'text' ? 'line' : null };
		else if (DOCUMENTED_CLASSES[letter]) {
			const cls = DOCUMENTED_CLASSES[letter];
			out = { cls, role: cls !== 'text' ? null : letter === TITLE_LETTER ? 'title' : 'line' };
		} else out = median(lengths[letter]) >= TEXT_MIN_MEDIAN_TOKENS ? { cls: 'text', role: 'line' } : { cls: 'label', role: null };
		return out;
	});
}

/**
 * Every locus of every transcribed folio: folios in manuscript order (extFolioOrder),
 * loci in page order.
 * @type {CorpusLocus[]}
 */
export const CORPUS = [];

/**
 * Folio JSON of every page in CORPUS, keyed by folio id.
 * @type {Map<string, any>}
 */
export const CORPUS_PAGES = new Map();

{
	const pages = Object.values(_folioModules)
		.map((mod) => /** @type {any} */ (mod.default ?? mod))
		.filter((data) => data?.transcriptions?.paragraphs)
		.sort((a, b) => extFolioOrder(a.folio) - extFolioOrder(b.folio) || a.folio.localeCompare(b.folio));

	for (const data of pages) {
		const folio = /** @type {string} */ (data.folio);
		CORPUS_PAGES.set(folio, data);
		const loci = Object.entries(/** @type {Record<string, Record<string, string>>} */ (data.transcriptions.paragraphs))
			.map(([locus, variants]) => ({ locus, variants, info: deriveParagraphInfo(locus, variants) }));
		const classes = classifyPage(folio, loci);

		let paragraphNo = 0;
		let nextStartsParagraph = true;
		loci.forEach(({ locus, variants, info }, seq) => {
			const { cls, role } = classes[seq];
			const signers = tokenSigners(info, variants);
			const flags = boundaryFlags(info.tokens);
			// Paragraphs run through text lines; titles stand outside them.
			const isText = cls === 'text' && role === 'line';
			/** @type {string | null} */
			let paragraph = null;
			const tokens = info.tokens.map((tok, i) => {
				const paragraphStart = isText && nextStartsParagraph;
				if (paragraphStart) paragraphNo++;
				if (isText && i === 0) paragraph = `${folio}#${paragraphNo}`;
				if (isText) nextStartsParagraph = flags[i].paragraphEnd;
				return {
					word: tok.word,
					uncertain: tok.uncertain,
					agreedCount: signers[i].length,
					paragraphStart,
					...flags[i],
				};
			});
			CORPUS.push({ folio, locus, seq, cls, role, paragraph, totalCount: info.totalCount, tokens, variants, info, signers });
		});
	}
}

/** @type {Map<string, CorpusLocus[]>} */
const _byFolio = new Map();
for (const l of CORPUS) {
	const list = _byFolio.get(l.folio);
	if (list) list.push(l);
	else _byFolio.set(l.folio, [l]);
}

/**
 * Every locus of one page, in page order; empty for an untranscribed folio.
 * @param {string} folio  folio id as in the JSON (f1r, fRos)
 * @returns {CorpusLocus[]}
 */
export const corpusPage = (folio) => _byFolio.get(folio) ?? [];

/**
 * A token whose reading is certain: no uncertain glyph in the consensus.
 * @param {{ word: string, uncertain: boolean }} t
 */
export const isCertain = (t) => !t.uncertain && !/[*?]/.test(t.word);

/**
 * Named views of the base (scripts/CORPUS.md): which loci a statistic reads and which
 * of their tokens. Loci left without tokens are not part of a view.
 * @type {Record<ViewName, { locus: (l: CorpusLocus) => boolean, token?: (t: CorpusToken) => boolean }>}
 */
export const VIEWS = {
	all: { locus: () => true },
	text: { locus: (l) => l.cls === 'text' },
	textCertain: { locus: (l) => l.cls === 'text', token: isCertain },
	positions: { locus: (l) => l.cls === 'text' && l.role === 'line' && l.tokens.length >= 2 },
	labels: { locus: (l) => l.cls === 'label' },
	rings: { locus: (l) => l.cls === 'circle' || l.cls === 'radial' },
};

/** @type {Partial<Record<ViewName, CorpusLocus[]>>} */
const _views = {};

/**
 * The loci of a view, tokens filtered by the view; memoized.
 * @param {ViewName} name
 * @returns {CorpusLocus[]}
 */
export function corpusView(name) {
	const cached = _views[name];
	if (cached) return cached;
	const { locus, token } = VIEWS[name];
	const out = CORPUS
		.filter(locus)
		.map((l) => (token ? { ...l, tokens: l.tokens.filter(token) } : l))
		.filter((l) => l.tokens.some((t) => t.word));
	_views[name] = out;
	return out;
}

/**
 * Whether a locus feeds line and paragraph position counters (view 'positions').
 * @param {CorpusLocus} l
 */
export const isPositionLocus = (l) => VIEWS.positions.locus(l);

/**
 * Rules that give every transcription locus a layout class (spec: scripts/CORPUS.md).
 * The locus letters come from the Landini–Stolfi interlinear. Only P, T, L, C and R
 * have a documented meaning that holds on every page; the other letters mix labels
 * and running text from folio to folio and are classed by their measured length.
 *
 * @typedef {'text' | 'label' | 'circle' | 'radial'} LocusClass
 * @typedef {'line' | 'title'} LocusRole
 */

/** Letters with a documented, page-independent class (voynich.nu, transcr.html and sp_transcr.html). */
export const DOCUMENTED_CLASSES = /** @type {Record<string, LocusClass>} */ ({
	P: 'text',
	T: 'text',
	L: 'label',
	C: 'circle',
	R: 'radial',
});

/**
 * T loci are "titles in normal paragraph text" (IVTFF Pt): short units of 1 to 9 words
 * after a closed paragraph or before the text. They are text with role 'title': they
 * count in word statistics but open no paragraph and feed no position counter.
 */
export const TITLE_LETTER = 'T';

/** Any other letter: a folio's group of loci with that letter is running text when its median token count reaches this value, else labels. */
export const TEXT_MIN_MEDIAN_TOKENS = 3;

/**
 * Per-folio exceptions to the rules above, each with its reason.
 * @type {{ folio: string, letter: string, cls: LocusClass, reason: string }[]}
 */
export const LOCUS_CLASS_OVERRIDES = [
	{ folio: 'f66r', letter: 'R', cls: 'text', reason: 'Text-only page: lines of 8 to 14 words with paragraph openers; line-start signature like P.' },
	{ folio: 'f76r', letter: 'R', cls: 'text', reason: 'Text-only page: lines of 8 to 14 words with paragraph openers; line-start signature like P.' },
];

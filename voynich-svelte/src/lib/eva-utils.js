/**
 * Shared EVA transcription tokenization utilities.
 * Separators in Stolfi/voynich.nu format: . - = {anything}
 * Note: ! is an intra-token uncertainty marker, NOT a separator.
 */

/**
 * Normalize a folio page ID to the zero-padded slug used for filenames.
 * E.g. "f40r" -> "f040r", "f72r1" -> "f072r1"
 * @param {string} pageId
 * @returns {string}
 */
export function folioSlug(pageId) {
	const m = pageId.match(/^([a-zA-Z]+)(\d+)(.*)/);
	return m ? `${m[1]}${m[2].padStart(3, '0')}${m[3]}` : pageId;
}

// ── Rich token parser ──────────────────────────────────────────────────────

/**
 * @typedef {'lineEnd' | 'colophon' | 'plant'} EvaMarker
 *
 * @typedef {{ word: string, uncertain: boolean, postMarkers: EvaMarker[] }} EvaToken
 *
 * @typedef {{
 *   id: string,
 *   tokens: EvaToken[],
 *   majoritySigners: string[],
 *   agreedCount: number,
 *   totalCount: number,
 *   isLineEnd: boolean,
 *   isColophon: boolean,
 *   hasPlant: boolean,
 * }} ParagraphInfo
 */

/**
 * Parse a raw EVA line into enriched tokens, preserving structural markers.
 *
 * `postMarkers` on each token records what FOLLOWS it before the next word:
 *   'lineEnd'  — a '-' (manuscript line-continuation marker)
 *   'colophon' — a '=' (paragraph-closing signal)
 *   'plant'    — a {plant} annotation (illustration dividing the line)
 *
 * Uncertainty markers (!, *, at-sign) are stripped from `word` but set `uncertain: true`.
 * Commas (used in N/X siglen as word separators) are treated like periods.
 * Non-{plant} layout annotations ({figure}, {star}, {fold}, {gap}, {pond}, {root}, {diagram}, {label …}) act as soft word separators.
 * Exception: {.} (Grove's "detachable initials") and {&<letter>} ligature codes (e.g. {&T}, {&S}, {&K}) belong to the
 * surrounding word and are dropped without splitting.
 * @param {string} line
 * @returns {EvaToken[]}
 */
export function parseEvaLineTokens(line) {
	/** @type {EvaToken[]} */
	const tokens = [];
	let buf = '';
	/** @type {EvaMarker[]} */
	let post = [];

	/** @param {EvaMarker[]} finalPost */
	function flush(finalPost) {
		const word = buf.replace(/[@*!]/g, '').toLowerCase();
		if (/^[a-z]+$/.test(word)) {
			tokens.push({ word, uncertain: /[@*!]/.test(buf), postMarkers: finalPost });
		}
		buf = '';
		post = [];
	}

	let i = 0;
	while (i < line.length) {
		const ch = line[i];

		if (ch === '{') {
			const end = line.indexOf('}', i);
			const ann = end < 0 ? line.slice(i) : line.slice(i, end + 1);
			i = end < 0 ? line.length : end + 1;

			if (/plant/i.test(ann)) {
				// {plant} is a hard separator AND a post-marker for the preceding word.
				if (buf) {
					flush([...post, 'plant']);
				} else if (tokens.length) {
					// No word before {plant} in this segment — attach to previous token.
					tokens[tokens.length - 1].postMarkers.push('plant');
				}
			} else if (/^\{(?:\.|&[A-Za-z][A-Za-z']*)\}$/.test(ann)) {
				// {.} (Grove's detachable initial) or {&T}/{&S}/{&K} ligature codes:
				// part of the surrounding word, not a separator — drop, keep buf intact.
				continue;
			} else {
				// Other annotation — soft word separator, no structural marker.
				if (buf) flush([...post]);
			}

		} else if (ch === '.' || ch === ',') {
			// '.' = standard word separator; ',' used in N/X siglen.
			if (buf) flush([...post]);
			i++;

		} else if (ch === '-') {
			post.push('lineEnd');
			i++;

		} else if (ch === '=') {
			post.push('colophon');
			i++;

		} else {
			buf += ch;
			i++;
		}
	}

	if (buf) flush([...post]);

	return tokens;
}

// ── !-separator retry ───────────────────────────────────────────────────────
// Transcribers F/U sometimes use ! as a word separator (where H/C use .).
// This helper retries a line with !→. normalization between alpha chars
// when the standard parse yields fewer tokens than targetCount.

/**
 * Parse an EVA line, optionally retrying with ! as word separator.
 * Returns the standard parse unless it is below targetCount AND the
 * normalized version (replacing ! between [a-z] with .) hits targetCount.
 * @param {string} line
 * @param {number} targetCount
 * @returns {EvaToken[]}
 */
export function parseEvaLineTokensRetry(line, targetCount) {
	const tokens = parseEvaLineTokens(line);
	if (tokens.length >= targetCount) return tokens;
	const normalized = line.replace(/([a-z])!([a-z])/gi, '$1.$2');
	const alt = parseEvaLineTokens(normalized);
	return alt.length === targetCount ? alt : tokens;
}

// ── Siglen priority ────────────────────────────────────────────────────────

/**
 * Preference order for tiebreaking majority votes.
 * H (Herbal) is the primary transcription; the rest are roughly by reliability.
 * J is excluded — it only annotates erased-key rows (L.*) and produces no EVA tokens.
 */
const SIGLEN_PREFERRED = ['H', 'F', 'N', 'C', 'D', 'U', 'X'];

// ── Paragraph-level majority derivation ───────────────────────────────────

/**
 * Derive majority-consensus paragraph info from raw siglen variants.
 *
 * Uses `parseEvaLineTokens` to preserve structural markers (lineEnd, colophon,
 * plant) and token-level uncertainty in the output.
 *
 * Eligible set for positional voting is restricted to siglen whose token count
 * equals the maximum — preventing a lone `*` token (orphaned after annotation
 * removal in one siglen) from inflating that siglen's count and excluding others.
 *
 * @param {string} id  paragraph identifier, e.g. 'P.6'
 * @param {Record<string, string>} variants  siglen -> raw EVA line
 * @returns {ParagraphInfo}
 */
export function deriveParagraphInfo(id, variants) {
	const entries = Object.entries(variants);
	const totalCount = entries.length;

	const PREF = SIGLEN_PREFERRED;
	const ordered = [
		...PREF.filter(s => s in variants),
		...entries.map(([s]) => s).filter(s => !PREF.includes(s)),
	];

	const parsed = ordered.map(s => ({ s, tokens: parseEvaLineTokens(variants[s]) }));

	if (!parsed.length) {
		return { id, tokens: [], majoritySigners: [], agreedCount: 0, totalCount,
			isLineEnd: false, isColophon: false, hasPlant: false };
	}

	const maxLen = Math.max(...parsed.map(p => p.tokens.length));

	// Retry transcribers whose token count is below max — they may be using
	// ! as word separator (F/U convention) instead of .
	const retried = parsed.map(p => {
		if (p.tokens.length >= maxLen) return p;
		const alt = parseEvaLineTokensRetry(variants[p.s], maxLen);
		if (alt !== p.tokens) return { ...p, tokens: alt };
		return p;
	});

	const eligible = retried.filter(p => p.tokens.length === maxLen);

	/** @type {EvaToken[]} */
	const tokens = [];
	/** @type {Record<string, number>} */
	const siglenWins = {};

	for (let i = 0; i < maxLen; i++) {
		/** @type {Record<string, string[]>} */
		const votes = {};
		for (const { s, tokens: toks } of eligible) {
			const w = toks[i]?.word;
			if (w) (votes[w] ??= []).push(s);
		}

		const sorted = Object.entries(votes).sort((a, b) => {
			const diff = b[1].length - a[1].length;
			if (diff !== 0) return diff;
			// Tiebreak: group containing the highest-priority siglen wins
			const pa = Math.min(...a[1].map(s => { const idx = PREF.indexOf(s); return idx < 0 ? 99 : idx; }));
			const pb = Math.min(...b[1].map(s => { const idx = PREF.indexOf(s); return idx < 0 ? 99 : idx; }));
			return pa - pb;
		});
		if (!sorted.length) continue;

		const [word, winners] = sorted[0];

		// Post-markers come from the highest-priority winner's token (structural, not voted)
		const refSiglen = PREF.find(s => winners.includes(s)) ?? winners[0];
		const refTok = eligible.find(e => e.s === refSiglen)?.tokens[i];
		const postMarkers = /** @type {EvaMarker[]} */ (refTok?.postMarkers ?? []);

		// Uncertainty: majority of eligible siglen marked this position as uncertain
		const uncertainCount = eligible.filter(e => e.tokens[i]?.uncertain).length;
		const uncertain = uncertainCount > eligible.length / 2;

		tokens.push({ word, uncertain, postMarkers });
		for (const s of winners) siglenWins[s] = (siglenWins[s] ?? 0) + 1;
	}

	const maxWins = Math.max(0, ...Object.values(siglenWins));
	const majoritySigners = maxWins > 0
		? Object.entries(siglenWins).filter(([, w]) => w === maxWins).map(([s]) => s).sort()
		: [];

	const isLineEnd  = tokens.at(-1)?.postMarkers.includes('lineEnd') ?? false;
	const isColophon = tokens.some(t => t.postMarkers.includes('colophon'));
	const hasPlant   = tokens.some(t => t.postMarkers.includes('plant'));

	return { id, tokens, majoritySigners, agreedCount: majoritySigners.length, totalCount,
		isLineEnd, isColophon, hasPlant };
}

// ── Structural boundary flags ──────────────────────────────────────────────

/**
 * @typedef {{
 *   lineStart: boolean, lineEnd: boolean, lineEndPlant: boolean,
 *   phraseStart: boolean, phraseEnd: boolean, phraseEndPlant: boolean,
 *   paragraphEnd: boolean, paragraphEndPlant: boolean,
 * }} BoundaryFlags
 */

/**
 * Per-token structural boundary flags for one locus's tokens (parseEvaLineTokens()/
 * deriveParagraphInfo() output). 'line' = the physical manuscript locus (this token
 * array); 'phrase'/'paragraph' = the '-'/'=' delimited segments within it (stolfi.py's
 * Phrasenende/Paragraphenende — see audit_tools/stolfi.py split_phrases()); the
 * '*Plant' variants mark a boundary immediately followed by a {plant} annotation
 * (an illustration interrupting the text, e.g. f9v.json P.4 "toldy={plant}" or
 * P.5 "daiiin-{plant}").
 * @param {EvaToken[]} tokens
 * @returns {BoundaryFlags[]} one entry per token, same index as `tokens`
 */
export function boundaryFlags(tokens) {
	return tokens.map((tok, i) => {
		const prevMarkers = i > 0 ? tokens[i - 1].postMarkers : [];
		const isParagraphEnd = tok.postMarkers.includes('colophon');
		const isPhraseEnd = tok.postMarkers.includes('lineEnd') && !isParagraphEnd;
		const hasPlant = tok.postMarkers.includes('plant');
		const isLineEnd = i === tokens.length - 1;
		return {
			lineStart: i === 0,
			lineEnd: isLineEnd,
			lineEndPlant: isLineEnd && hasPlant,
			phraseStart: i === 0 || prevMarkers.includes('lineEnd') || prevMarkers.includes('colophon'),
			phraseEnd: isPhraseEnd,
			phraseEndPlant: isPhraseEnd && hasPlant,
			paragraphEnd: isParagraphEnd,
			paragraphEndPlant: isParagraphEnd && hasPlant,
		};
	});
}

// ── Folio utilities ─────────────────────────────────────────────────────────

/**
 * Find the quire object containing a folio.
 * @param {string} folioId
 * @param {Array<{pages: string[], q: string}>} folioPages
 * @returns {any|null}
 */
export function findQuire(folioId, folioPages) {
	for (const q of folioPages) {
		if (q.pages.includes(folioId)) return q;
	}
	return null;
}

/**
 * Build a voynich.nu transliteration URL for a folio.
 * @param {string} pageId
 * @param {string} quire
 * @returns {string|null}
 */
export function trUrl(pageId, quire) {
	const m = pageId.match(/^f(\d+)(.*)$/);
	if (!m) return null;
	return `https://voynich.nu/${quire}/f${m[1].padStart(3, '0')}${m[2]}_tr.txt`;
}

/**
 * Derive analysis status for a folio.
 * @param {any} data
 * @param {string} folioId
 * @param {Set<string>} lacuna
 * @returns {'done'|'confirmed'|'partial'|'none'|'lacuna'}
 */
export function deriveStatus(data, folioId, lacuna) {
	if (!data) return 'none';
	if (lacuna.has(folioId)) return 'lacuna';
	if (data.iconographic) return 'confirmed';
	return 'partial';
}

const TOTUS_ZONES = ['radix', 'caulis', 'folia', 'flosFructus'];
const TOTUS_NOTE = 'Text endet oberhalb der Pflanze ohne Bezug zu einzelnen Pflanzenteilen.';

/**
 * Derives the TOTUS (whole-plant preparation) layout note: when every plant-morphology
 * zone is marked text-free, no zone-specific text placement exists to describe.
 * @param {string[] | undefined | null} textFreeZones
 * @returns {string | null}
 */
export function deriveTotusNote(textFreeZones) {
	if (!textFreeZones) return null;
	const zones = new Set(textFreeZones);
	return TOTUS_ZONES.every(z => zones.has(z)) ? TOTUS_NOTE : null;
}

/**
 * Numeric comparator for grammar rule IDs (e.g. "R14" < "R60"), ordering by the
 * leading numeric portion rather than lexicographically (which would put "R60" before "R7").
 * @param {string} a
 * @param {string} b
 * @returns {number}
 */
export function compareRuleIds(a, b) {
	return (parseInt(a.replace(/\D/g, ''), 10) || 0) - (parseInt(b.replace(/\D/g, ''), 10) || 0);
}


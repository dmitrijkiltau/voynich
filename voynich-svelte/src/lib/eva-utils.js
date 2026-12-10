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

/**
 * Canonical folio path for links from the pages of the archived model: opens the folio
 * with its archive toggle on.
 * @param {string} pageId
 * @returns {string}
 */
export function archivedFolioPath(pageId) {
	return `/folio/${folioSlug(pageId)}?archive=1`;
}

// Page IDs without a leaf number, mapped to the first leaf side they cover
// ("fRos" spans f85v + f86r), so numeric sorting and range grouping place them correctly.
/** @type {Record<string, string>} */
const FOLIO_SORT_ALIASES = { fRos: 'f85v' };

/**
 * Leaf-numbered stand-in for a page ID, for sorting/grouping only — never for links or lookups.
 * E.g. "fRos" -> "f85v"; all other IDs are returned unchanged.
 * @param {string} pageId
 * @returns {string}
 */
export function folioSortId(pageId) {
	return FOLIO_SORT_ALIASES[pageId] ?? pageId;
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

// ── Atomic-run parser (boundary-aware) ─────────────────────────────────────
// '!' marks an uncertain glyph-join in the source (voynich.nu convention) —
// it never splits a word on its own, but two siglen may disagree on whether a
// given join is certain ('.', a real word break) or uncertain ('!', a
// candidate merge). deriveParagraphInfo() resolves that per-boundary by
// majority vote instead of assuming either reading is authoritative.

/**
 * @typedef {{ text: string, uncertain: boolean, postMarkers: EvaMarker[] }} EvaRun
 */

/**
 * Parse a raw EVA line into atomic letter-runs, split on every separator
 * ('.', ',', '!' and hard annotations alike — never merged into `buf`), plus
 * the boundary type between each consecutive pair of runs: 'hard' for '.'/','
 * /annotations (a certain word break) or 'soft' for '!' (an uncertain
 * glyph-join — a merge candidate under majority voting).
 * @param {string} line
 * @returns {{ runs: EvaRun[], boundaries: ('hard'|'soft')[] }}
 */
function parseEvaLineRuns(line) {
	/** @type {EvaRun[]} */
	const runs = [];
	/** @type {('hard'|'soft')[]} */
	const boundaries = [];
	let buf = '';
	/** @type {EvaMarker[]} */
	let post = [];
	/** @type {'hard'|'soft'|null} */
	let pendingBoundary = null;
	// Set when '!' appears with no preceding letters in this segment (e.g. ".!olaiin" or
	// line-initial "!word") — a standalone "this word's reading is uncertain" prefix, not a
	// merge-candidate boundary. Marks the next run uncertain without touching pendingBoundary.
	let pendingRunUncertain = false;

	/** @param {EvaMarker[]} finalPost @param {boolean} [forceUncertain] */
	function flush(finalPost, forceUncertain = false) {
		const uncertain = forceUncertain || pendingRunUncertain || /[@*]/.test(buf);
		const text = buf.replace(/[@*]/g, '').toLowerCase();
		if (/^[a-z]+$/.test(text)) {
			if (runs.length > 0) boundaries.push(pendingBoundary ?? 'hard');
			runs.push({ text, uncertain, postMarkers: finalPost });
			pendingBoundary = null;
		}
		buf = '';
		post = [];
		pendingRunUncertain = false;
	}

	// '-' / '=' follow the word they close. After a '!' boundary (e.g. "sholdy!-", "okchee!g!!-{plant}")
	// that word is already flushed and buf is empty, so the marker goes straight to the last run.
	/** @param {EvaMarker} marker */
	function addPostMarker(marker) {
		if (buf || !runs.length) post.push(marker);
		else if (!runs[runs.length - 1].postMarkers.includes(marker)) runs[runs.length - 1].postMarkers.push(marker);
	}

	let i = 0;
	while (i < line.length) {
		const ch = line[i];

		if (ch === '{') {
			const end = line.indexOf('}', i);
			const ann = end < 0 ? line.slice(i) : line.slice(i, end + 1);
			i = end < 0 ? line.length : end + 1;

			if (/plant/i.test(ann)) {
				if (buf) {
					flush([...post, 'plant']);
				} else if (runs.length) {
					runs[runs.length - 1].postMarkers.push('plant');
				}
				pendingBoundary = 'hard';
			} else if (/^\{(?:\.|&[A-Za-z][A-Za-z']*)\}$/.test(ann)) {
				continue;
			} else {
				if (buf) flush([...post]);
				pendingBoundary = 'hard';
			}

		} else if (ch === '.' || ch === ',') {
			if (buf) flush([...post]);
			pendingBoundary = 'hard';
			i++;

		} else if (ch === '!') {
			if (buf) {
				// Genuine glyph-join ambiguity between two runs — a merge candidate.
				flush([...post], true);
				pendingBoundary = 'soft';
			} else {
				// Standalone prefix marker — flags the upcoming run, not this boundary.
				pendingRunUncertain = true;
			}
			i++;

		} else if (ch === '-' || ch === '=') {
			// A line/paragraph end is a certain word break: "cthod-yko" is two words, and
			// "ab!-cd" must not merge across the break.
			addPostMarker(ch === '-' ? 'lineEnd' : 'colophon');
			if (buf) flush([...post]);
			pendingBoundary = 'hard';
			i++;

		} else {
			buf += ch;
			i++;
		}
	}

	if (buf) flush([...post]);

	return { runs, boundaries };
}

// ── Paragraph-level majority derivation ───────────────────────────────────

// A lone siglen's unshared extra split (e.g. one siglen alone reads "qoka!m"
// where every other siglen reads plain "qokaim", with no '.'/'!' from anyone
// else at that spot at all) must not be allowed to desync run-position
// alignment for the *rest* of the paragraph. ROUND_LOOKAHEAD bounds how many
// consecutive runs a siglen may locally absorb to reconstruc a neighbor's
// run text before alignment gives up and treats it as a real mismatch.
const ROUND_LOOKAHEAD = 4;

/**
 * Derive majority-consensus paragraph info from raw siglen variants.
 *
 * Parses each siglen with `parseEvaLineRuns` (atomic letter-runs, never
 * pre-merged words) and walks all siglen in lockstep, one output "round" per
 * step. Each round's text is the plurality vote among siglen's *current* run;
 * a siglen whose current run doesn't match that text gets a bounded lookahead
 * (`ROUND_LOOKAHEAD`) to see if concatenating its next few runs reconstructs
 * it — absorbing a lone unshared extra split without needing every siglen's
 * *total* run count to match. Only siglen that matched a round with exactly
 * one run ("direct" matches) vote on the boundary type to the next round
 * ('hard' word-break vs 'soft' uncertain glyph-join, majority wins); rounds
 * joined by a winning 'soft' boundary merge into one output token, marked
 * uncertain — regardless of which siglen used '.' at that spot, so e.g.
 * H:"s.air" / C:"s!air" / F:"s!air!ain" (2 of 3 directly read a soft join
 * between s/air) consensus to a single uncertain "sair" token, not H's
 * "s"+"air" — while an unrelated lone extra split later in the same line
 * (absorbed via lookahead, never "direct") can't suppress that vote.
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

	const parsed = ordered.map(s => ({ s, ...parseEvaLineRuns(variants[s]) }));

	if (!parsed.length) {
		return { id, tokens: [], majoritySigners: [], agreedCount: 0, totalCount,
			isLineEnd: false, isColophon: false, hasPlant: false };
	}

	/** @param {string} s @returns {number} */
	function priority(s) { const idx = PREF.indexOf(s); return idx < 0 ? 99 : idx; }

	/** @type {Record<string, number>} */
	const ptr = Object.fromEntries(parsed.map(p => [p.s, 0]));
	/** @type {Record<string, { s: string, runs: EvaRun[], boundaries: ('hard'|'soft')[] }>} */
	const bySiglen = Object.fromEntries(parsed.map(p => [p.s, p]));

	/**
	 * How many runs starting at ptr[s] does siglen `s` need to reconstruct `text`? 0 if it can't within ROUND_LOOKAHEAD.
	 * @param {string} s
	 * @param {string | any[]} text
	 */
	function tryAbsorb(s, text) {
		const { runs } = bySiglen[s];
		let acc = '';
		for (let n = 1; n <= ROUND_LOOKAHEAD && ptr[s] + n - 1 < runs.length; n++) {
			acc += runs[ptr[s] + n - 1].text;
			if (acc === text) return n;
			if (acc.length >= text.length) break;
		}
		return 0;
	}

	/** @type {{ text: string, uncertain: boolean, winners: Set<string>, localIdx: Map<string, number>, endIdx: Map<string, number> }[]} */
	const rounds = [];

	while (parsed.some(p => ptr[p.s] < p.runs.length)) {
		/** @type {Record<string, string[]>} */
		const votes = {};
		for (const { s, runs } of parsed) {
			if (ptr[s] < runs.length) (votes[runs[ptr[s]].text] ??= []).push(s);
		}
		const sorted = Object.entries(votes).sort((a, b) => {
			const diff = b[1].length - a[1].length;
			if (diff !== 0) return diff;
			return Math.min(...a[1].map(priority)) - Math.min(...b[1].map(priority));
		});
		const [text] = sorted[0];

		// winners: siglen whose (possibly absorbed) content agrees with `text` — used for
		// majoritySigners/postMarkers. localIdx: siglen that consumed exactly ONE run this
		// round, content match or not — a content mismatch (e.g. "sal" vs "ar") still has a
		// well-defined boundary opinion and must still count towards boundaryVotes below;
		// only a multi-run *absorption* has no such single boundary to offer.
		/** @type {Set<string>} */
		const winners = new Set();
		/** @type {Map<string, number>} */
		const localIdx = new Map();
		/** @type {Map<string, number>} */
		const endIdx = new Map(); // last run index consumed this round, per winner (direct or absorbed)
		let uncertain = false;
		let contentUncertainVotes = 0, contentVoterCount = 0;
		for (const { s, runs } of parsed) {
			if (ptr[s] >= runs.length) continue;
			if (runs[ptr[s]].text === text) {
				localIdx.set(s, ptr[s]);
				winners.add(s);
				endIdx.set(s, ptr[s]);
				contentVoterCount++;
				if (runs[ptr[s]].uncertain) contentUncertainVotes++;
				ptr[s] += 1;
			} else {
				const n = tryAbsorb(s, text);
				if (n > 0) {
					winners.add(s);
					endIdx.set(s, ptr[s] + n - 1);
					for (let k = 0; k < n; k++) if (runs[ptr[s] + k].uncertain) uncertain = true;
					ptr[s] += n;
				} else {
					localIdx.set(s, ptr[s]); // content mismatch — outvoted on content, still votes on boundary
					ptr[s] += 1;
				}
			}
		}
		if (contentVoterCount > 0 && contentUncertainVotes > contentVoterCount / 2) uncertain = true;

		rounds.push({ text, uncertain, winners, localIdx, endIdx });
	}

	// Drop a *single* trailing round solely "won" by one siglen that was NOT a winner of the
	// round right before it — i.e. debris from a siglen's rejected alternate reading (e.g. C's
	// "qoka!m" for H/F's "qokaim": once outvoted, C's lone leftover "m" run has nobody left to
	// vote against and would otherwise trivially "win" its own bogus final token). Deliberately
	// narrow (exactly one round, not an open-ended run): a siglen that simply diverges from the
	// others for a longer stretch (real, if uncorroborated, content) must stay — dropping it
	// would silently discard genuine transcription instead of one orphaned split fragment.
	if (rounds.length > 1) {
		const last = rounds[rounds.length - 1];
		const prev = rounds[rounds.length - 2];
		if (last.winners.size === 1) {
			const [soleSiglen] = last.winners;
			if (!prev.winners.has(soleSiglen)) rounds.pop();
		}
	}

	// Vote on each boundary's type using only siglen that actually WON round i's content
	// (agreed with the consensus text there, directly or via absorption) and then have a
	// plain single-run continuation right after it in their own reading. A siglen whose
	// content was outvoted at round i (e.g. read a different word entirely) has no bearing
	// on what follows the *consensus* word there — its own leftover runs mustn't be able to
	// out-vote an already-decided round via a boundary nobody else is even still present for.
	/** @type {('hard'|'soft')[]} */
	const boundaryVotes = [];
	for (let i = 0; i < rounds.length - 1; i++) {
		let soft = 0, hard = 0;
		for (const s of rounds[i].winners) {
			const idx = rounds[i].endIdx.get(s);
			if (idx == null || rounds[i + 1].localIdx.get(s) !== idx + 1) continue;
			const b = bySiglen[s].boundaries[idx];
			if (b === 'soft') soft++;
			else if (b === 'hard') hard++;
		}
		boundaryVotes.push(soft > hard ? 'soft' : 'hard');
	}

	// Assemble output tokens, merging rounds across winning 'soft' boundaries.
	/** @type {EvaToken[]} */
	const tokens = [];
	/** @type {Record<string, number>} */
	const siglenWins = {};
	let i = 0;
	while (i < rounds.length) {
		let text = rounds[i].text;
		let uncertain = rounds[i].uncertain;
		let winners = new Set(rounds[i].winners);
		let j = i;
		while (j < rounds.length - 1 && boundaryVotes[j] === 'soft') {
			j++;
			text += rounds[j].text;
			uncertain = true;
			winners = new Set([...winners].filter(s => rounds[j].winners.has(s)));
		}

		// Post-markers come from the highest-priority winner's run (structural, not voted)
		// A merged token can end up with no common winner (0 agreement); then the last round's
		// own siglen still tell where the line ends.
		const lastEnds = rounds[j].endIdx;
		const refSiglen = PREF.find(s => winners.has(s)) ?? [...winners][0]
			?? PREF.find(s => lastEnds.has(s)) ?? [...lastEnds.keys()][0];
		const refIdx = refSiglen != null ? rounds[j].endIdx.get(refSiglen) : undefined;
		const postMarkers = /** @type {EvaMarker[]} */
			(refSiglen != null && refIdx != null ? (bySiglen[refSiglen].runs[refIdx]?.postMarkers ?? []) : []);

		tokens.push({ word: text, uncertain, postMarkers });
		for (const s of winners) siglenWins[s] = (siglenWins[s] ?? 0) + 1;
		i = j + 1;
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

/**
 * Presence-based per-token agreement: for each consensus token of `info`, the siglen
 * whose own reading of the paragraph contains that word (position-independent, so a
 * diverging tokenization elsewhere in the line doesn't cost agreement). Uses the
 * !-separator retry so F/U-style '!' word breaks still count as agreeing.
 * @param {ParagraphInfo} info  result of deriveParagraphInfo() for the same variants
 * @param {Record<string, string>} variants  siglen -> raw EVA line
 * @returns {string[][]}  signers per token, index-aligned with info.tokens
 */
export function tokenSigners(info, variants) {
	const wordSets = Object.entries(variants).map(([s, line]) => ({
		s,
		words: new Set(parseEvaLineTokensRetry(line, info.tokens.length).map(t => t.word)),
	}));
	return info.tokens.map(tok => wordSets.filter(({ words }) => words.has(tok.word)).map(({ s }) => s));
}

// ── Structural boundary flags ──────────────────────────────────────────────

/**
 * @typedef {{
 *   lineStart: boolean, lineEnd: boolean, lineEndPlant: boolean,
 *   phraseStart: boolean, phraseEnd: boolean, phraseEndPlant: boolean,
 *   paragraphEnd: boolean, paragraphEndPlant: boolean,
 * }} BoundaryFlags
 */

/** Locus prefixes of the label and marginalia registers (edge-check correction A1). */
export const LABEL_REGISTERS = ['L', 'M'];

/**
 * Whether a locus feeds line and paragraph position counters: a running-text
 * paragraph locus (prefix P, the unit of the test packages) with at least two tokens.
 * Labels, rings, radial and other loci are left out: their units are short (every
 * one closes with '=') or their start is a segment start, not a line start. A
 * single-token locus is trivially at every edge at once.
 * @param {string} para  locus id, e.g. "P1.3" or "L.2"
 * @param {number} tokenCount
 * @returns {boolean}
 */
export function isPositionLocus(para, tokenCount) {
	return tokenCount >= 2 && para[0] === 'P';
}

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

// ── Transcriber grouping ────────────────────────────────────────────────────

/**
 * @typedef {{
 *   siglen: string[],
 *   paras: string[],
 *   isAll: boolean,
 *   diverging: string[],
 * }} TranscriberGroup
 */

/**
 * Groups siglen that transcribed the same set of paragraphs and collects the
 * words where each group diverges from the paragraph majority reading.
 * Groups are ordered by coverage (most paragraphs first).
 * @param {Record<string, Record<string, string>>} paragraphs  paragraph id -> (siglen -> raw EVA line)
 * @param {number} [maxDiverging] cap on diverging words reported per group
 * @returns {TranscriberGroup[]}
 */
export function groupTranscribers(paragraphs, maxDiverging = 5) {
	const total = Object.keys(paragraphs).length;

	/** @type {Map<string, string[]>} */
	const parasBySiglum = new Map();
	/** @type {Map<string, Set<string>>} */
	const divergingBySiglum = new Map();

	for (const [para, variants] of Object.entries(paragraphs)) {
		for (const s of Object.keys(variants)) {
			parasBySiglum.set(s, [...(parasBySiglum.get(s) ?? []), para]);
		}
		if (Object.keys(variants).length < 2) continue;

		const majority = new Set(deriveParagraphInfo(para, variants).tokens.map(t => t.word));
		for (const [s, line] of Object.entries(variants)) {
			for (const { word } of parseEvaLineTokens(line)) {
				if (majority.has(word)) continue;
				if (!divergingBySiglum.has(s)) divergingBySiglum.set(s, new Set());
				divergingBySiglum.get(s)?.add(word);
			}
		}
	}

	/** @type {Map<string, { siglen: string[], paras: string[] }>} */
	const groups = new Map();
	for (const [s, paras] of parasBySiglum) {
		const key = paras.join('|');
		const group = groups.get(key) ?? { siglen: [], paras };
		group.siglen.push(s);
		groups.set(key, group);
	}

	return [...groups.values()]
		.sort((a, b) => b.paras.length - a.paras.length)
		.map(({ siglen, paras }) => {
			const sorted = siglen.toSorted();
			const diverging = new Set(sorted.flatMap(s => [...(divergingBySiglum.get(s) ?? [])]));
			return {
				siglen: sorted,
				paras,
				isAll: paras.length === total,
				diverging: [...diverging].slice(0, maxDiverging),
			};
		});
}

/**
 * Compresses locus ids in page order into runs of consecutive line numbers,
 * keeping the ids at both ends: ["P1.1", "P1.2", "T1.3", "L.5"] -> "P1.1–T1.3, L.5".
 * Units that restart their numbering ("P.4", "S.1") start a new run.
 * @param {string[]} ids
 * @returns {string}
 */
export function locusRanges(ids) {
	const line = (/** @type {string} */ id) => Number(/\.(\d+)$/.exec(id)?.[1] ?? NaN);
	/** @type {string[][]} */
	const runs = [];
	for (const id of ids) {
		const run = runs.at(-1);
		if (run && line(id) === line(run.at(-1) ?? '') + 1) run.push(id);
		else runs.push([id]);
	}
	return runs.map(run => (run.length > 1 ? `${run[0]}–${run.at(-1)}` : run[0])).join(', ');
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
 * @returns {string}
 */
export function trUrl(pageId, quire) {
	return `https://voynich.nu/${quire}/${folioSlug(pageId)}_tr.txt`;
}

/**
 * Derive analysis status for a folio.
 * @param {any} data
 * @param {string} folioId
 * @param {Set<string>} lacuna
 * @returns {'confirmed'|'partial'|'none'|'lacuna'}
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


/**
 * Prepare an EVA string for display in the EVA Hand 1 font (--font-voynich).
 * The font maps lowercase EVA letters onto their glyphs, so bench ligatures
 * (ch, sh, cth, ckh, cph, cfh) join on their own. Uppercase letters are not
 * EVA: the font uses them to join a glyph to the next one, so input is lowercased
 * to avoid accidental joins. Transcription markup (alternatives, comments,
 * uncertainty markers, inline annotations) has no glyph and is dropped; word
 * separators become spaces, since '.' and '-' render as glyphs in the font.
 * @param {string} eva
 * @returns {string}
 */
export function toVoynichFont(eva) {
	return eva
		.toLowerCase()
		.replace(/<[^>]*>|\{[^}]*\}/g, '')
		.replace(/\[([^:\]]*)(?::[^\]]*)?\]/g, '$1')
		.replace(/[.,\-=]+/g, ' ')
		.replace(/[^a-z ]/g, '')
		.replace(/\s+/g, ' ')
		.trim();
}

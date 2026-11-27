/**
 * Derives lexicon metadata from folio transcription JSONs and backtest.data.js.
 * Uses Vite's import.meta.glob for eager loading at build/dev time.
 *
 * Exported: getLexiconMeta(eva), TOKEN_INDEX
 */

import { TESTED } from '../validierung/backtest.data.js';
import { RULES as _RAW_RULES } from '../grammar/grammar-rules.data.js';
import { LEXICON as _RAW_LEXICON_DATA } from './lexicon.data.js';
import { deriveParagraphInfo, tokenSigners, boundaryFlags, folioSortId, compareRuleIds } from '$lib/eva-utils.js';
import { stripPrefixes, checkR41, classifyR41Prefix, BANK_CLUSTERS } from '../home/gibberish.utils.js';

// ── Anchor set ────────────────────────────────────────────────────────────────
// Typ-I backtest predictions that are simple EVA forms (no compound expressions).
// Exported for reuse by anything that needs the "Rückwärtstest-Anker" exception
// (e.g. R44's anchor exception, see plan.md).
export const ANCHOR_SET = new Set(
	TESTED
		.filter(e => e.type === 'I' && !/[\s·.]/.test(e.pred))
		.map(e => e.pred)
);

// ── Token index ───────────────────────────────────────────────────────────────
// Built eagerly from all available folio JSONs.
// Structure: eva → [{folio, para, majority (siglen[]), agreedCount, totalCount}]

const _folioModules = /** @type {Record<string, any>} */ (
	import.meta.glob('../../../folios/*.json', { eager: true })
);

/**
 * Boundary flags (see eva-utils.js's boundaryFlags()) are OR-combined across all
 * occurrences of the word within this one locus, since a word can repeat at
 * different positions within a single P.N entry.
 * @type {Record<string, ({folio: string, para: string, majority: string[], agreedCount: number, totalCount: number} & import('$lib/eva-utils.js').BoundaryFlags)[]>}
 */
export const TOKEN_INDEX = {};

/** Maps folio ID → Currier language class: 'A', 'B', or null (unclassified by Currier). */
export const FOLIO_LANG = /** @type {Record<string, 'A' | 'B' | null>} */ ({});

/**
 * Per-word tallies over every token occurrence (not deduplicated per locus like
 * TOKEN_INDEX): total count plus how many of those occurrences sit at each
 * structural boundary. Feeds WORD_INDEX.
 * @type {Record<string, { count: number } & Record<keyof import('$lib/eva-utils.js').BoundaryFlags, number>>}
 */
const _TOKEN_TALLY = {};

const BOUNDARY_FIELDS = /** @type {const} */ ([
	'lineStart', 'lineEnd', 'lineEndPlant',
	'phraseStart', 'phraseEnd', 'phraseEndPlant',
	'paragraphEnd', 'paragraphEndPlant',
]);

/** Tokens that appear at two or more consecutive positions in at least one paragraph (R19 signal). */
export const CONSECUTIVE_TOKENS = /** @type {Set<string>} */ (new Set());

/**
 * Ordered per-paragraph word sequences (majority-consensus tokens, same source as
 * TOKEN_INDEX). Unlike TOKEN_INDEX (a flat, order-less bag keyed by word), this keeps
 * paragraph order intact — needed for adjacency-based rules (R19, R44) that a flat
 * token-bag sample can't see. Built during the same folio traversal as TOKEN_INDEX, so
 * no extra corpus scan.
 * @type {{ folio: string, para: string, words: string[] }[]}
 */
export const PARAGRAPH_POOL = [];

/**
 * Maps each EVA token to its most frequent immediate neighbours in the corpus.
 * Structure: eva → { left: { neighbourWord: count, ... }, right: { neighbourWord: count, ... } }
 * Built from the same folio traversal as TOKEN_INDEX.
 * @type {Record<string, { left: Record<string, number>, right: Record<string, number> }>}
 */
export const NEIGHBOR_INDEX = {};

/** Auto-generated rule evidence: ruleId → folioId → noteText (build-time derived from transcriptions). */
export const AUTO_RULE_EVIDENCE = /** @type {Record<string, Record<string, string>>} */ ({});

/**
 * Rule IDs that are automatically derived at build time and must not be set manually.
 * Combined from AUTO_RULE_EVIDENCE (lexicon.meta.js) and the index.js auto-append logic (R2, R41, R43).
 * Note: index.js additionally auto-appends any rule whose diagnostic `tokens` array contains
 * the entry's eva (see _TOKEN_RULES there). Those rules are deliberately NOT listed here —
 * their tokens sets are curated per rule, so their citations remain meaningful signal for
 * CUT hotspot statistics (cut.utils.js filters this list out of hotspot counts).
 */
export const AUTO_DERIVED_RULES = ['R1', 'R2', 'R6', 'R7', 'R8', 'R9', 'R10', 'R11', 'R14', 'R15', 'R17', 'R19', 'R24', 'R34', 'R38', 'R41', 'R43', 'R52a', 'R58', 'R60'];

/**
 * Detects R19 intensification patterns in an ordered word sequence: immediate
 * word-repetition runs (×2/×3/×4+) and ABAB interleaving of two distinct words.
 * Standalone/reusable — takes plain word strings (not EvaToken objects) so any
 * ordered token sequence works, not just a folio paragraph's `info.tokens`
 * (e.g. a future sequence-aware generative CUT sampler, see plan.md).
 * @param {string[]} words
 * @returns {{ words: string, type: '×2' | '×3' | '×4+' | 'ABAB' }[]}
 */
export function detectIntensification(words) {
	/** @type {{ words: string, type: '×2' | '×3' | '×4+' | 'ABAB' }[]} */
	const entries = [];
	let runStart = 0;
	for (let i = 1; i <= words.length; i++) {
		if (i < words.length && words[i] === words[runStart]) continue;
		const runLen = i - runStart;
		if (runLen >= 2) {
			const type = runLen === 2 ? '×2' : runLen === 3 ? '×3' : '×4+';
			entries.push({ words: words.slice(runStart, i).join('·'), type });
		}
		runStart = i;
	}
	for (let i = 0; i + 3 < words.length; i++) {
		if (words[i] === words[i + 2] && words[i + 1] === words[i + 3] && words[i] !== words[i + 1]) {
			entries.push({ words: `${words[i]}·${words[i + 1]}·${words[i + 2]}·${words[i + 3]}`, type: 'ABAB' });
		}
	}
	return entries;
}

for (const mod of Object.values(_folioModules)) {
	const data = /** @type {any} */ (mod.default ?? mod);
	const paragraphs = /** @type {Record<string, Record<string, string>> | undefined} */ (data?.transcriptions?.paragraphs);
	if (!paragraphs) continue;
	const folio = /** @type {string} */ (data.folio);

	// languageClass is Currier's classification ("A", "B", "AB"); absent where Currier left it unclassified
	const langClass = /** @type {string | undefined} */ (data.languageClass);
	FOLIO_LANG[folio] = langClass === 'A' || langClass === 'AB' ? 'A' // treat AB as A for corpus split
	                  : langClass === 'B'                        ? 'B'
	                  :                                            null;

	/** @type {{ para: string, colophonToken: string, agreed: number, total: number }[]} */
	const _colophonParas = [];
	/** @type {{ para: string, count: number }[]} */
	const _daiinTripleParas = [];
	/** @type {{ para: string }[]} */
	const _daiinStarts = [];
	/** @type {{ para: string, words: string, type: string, runLen: number }[]} */
	const _repetitionEntries = [];
	/** @type {{ para: string, words: string, type: string }[]} */
	const _intensifyEntries = [];
	/** @type {{ para: string, word: string, suffixed: boolean }[]} */
	const _starLabels = [];
	let _sholMedial = 0, _sheolFinal = 0, _sheolOther = 0;
	let _tokenTotal = 0, _qoCount = 0;
	/** @type {Set<string>} */
	const _qoExamples = new Set();
	let _oInitialCount = 0, _oInternalCount = 0;
	/** @type {Set<string>} */
	const _oInitialExamples = new Set();
	/** @type {Set<string>} */
	const _oInternalExamples = new Set();
	/** @type {Map<string, { opener: number, colo: number, total: number }>} R9: word → Anker-Tally */
	const _r9Tally = new Map();

	for (const [para, variants] of Object.entries(paragraphs)) {
		const info = deriveParagraphInfo(para, variants);
		const totalCount = Object.keys(variants).length;

		if (info.tokens.length) {
			PARAGRAPH_POOL.push({ folio, para, words: info.tokens.map(t => t.word) });
		}

		// ── R1 (qo-Verteilung) + R2 (o-Position) per-folio tallies ──
		// Char-level o checks are safe: no EVA digraph contains 'o'.
		for (const tok of info.tokens) {
			_tokenTotal++;
			if (tok.word.startsWith('qo')) { _qoCount++; _qoExamples.add(tok.word); }
			if (tok.word.startsWith('o')) { _oInitialCount++; _oInitialExamples.add(tok.word); }
			if (tok.word.slice(1).includes('o')) { _oInternalCount++; _oInternalExamples.add(tok.word); }
		}

		// ── R9: Anker-Positions-Tally (Absatzeröffner / Kolophon-final) ──
		// Wortlänge ≥2 schließt Glyphen-Schlüsselspalten (z. B. f49v) aus;
		// Einzeltoken-Zeilen zählen einfach (nur als Öffner, kein Doppelzählen).
		if (info.tokens.length) {
			const _r9Bump = (/** @type {string} */ w, /** @type {'opener'|'colo'|'total'} */ key) => {
				if (w.length < 2) return;
				const s = _r9Tally.get(w) ?? { opener: 0, colo: 0, total: 0 };
				s[key]++;
				_r9Tally.set(w, s);
			};
			for (const tok of info.tokens) _r9Bump(tok.word, 'total');
			_r9Bump(info.tokens[0].word, 'opener');
			if (info.isColophon && info.tokens.length > 1) {
				_r9Bump(/** @type {string} */ (info.tokens.at(-1)?.word), 'colo');
			}
		}

		// Per-token signers for accurate agreedCount (not limited to eligible set).
		const signers = tokenSigners(info, variants);

		for (let i = 1; i < info.tokens.length; i++) {
			if (info.tokens[i].word === info.tokens[i - 1].word) CONSECUTIVE_TOKENS.add(info.tokens[i].word);
		}

		// ── Auto-rule collection ──
		if (info.isColophon) {
			const colophonToken = info.tokens.filter(t => t.postMarkers.includes('colophon')).at(-1);
			if (colophonToken) {
				_colophonParas.push({ para, colophonToken: colophonToken.word, agreed: info.agreedCount, total: info.totalCount });
			}
		}
		const daiinCount = info.tokens.filter(t => t.word === 'daiin').length;
		if (daiinCount >= 3) {
			_daiinTripleParas.push({ para, count: daiinCount });
		}
		if (info.tokens.length > 0 && info.tokens[0].word === 'daiin') {
			_daiinStarts.push({ para });
		}

		// R52a: Zodiak-Sternlabel (S.N-Paragraphen) — Determinans-Suffix -y/-dy/-ody/-ary/-aly
		// auf dem letzten Token vor '=' (Labels sind teils Kompositum, z. B. "char.oroj=").
		if (/^S\d/.test(para) && info.tokens.length > 0) {
			const word = /** @type {string} */ (info.tokens.at(-1)?.word);
			_starLabels.push({ para, word, suffixed: word.endsWith('y') });
		}

		// R15 Typ A + Typ B (gaps 1–5)
		for (let i = 0; i < info.tokens.length; i++) {
			if (i + 1 < info.tokens.length && info.tokens[i].word === info.tokens[i + 1].word) {
				_repetitionEntries.push({ para, words: `${info.tokens[i].word}·${info.tokens[i + 1].word}`, type: 'A', runLen: 2 });
			}
			for (let gap = 2; gap <= 6; gap++) {
				if (i + gap >= info.tokens.length) break;
				if (info.tokens[i].word !== info.tokens[i + gap].word) continue;
				let allGapDistinct = true;
				for (let k = i + 1; k < i + gap; k++) {
					if (info.tokens[k].word === info.tokens[i].word) { allGapDistinct = false; break; }
				}
				if (!allGapDistinct) continue;
				const words = info.tokens.slice(i, i + gap + 1).map(t => t.word).join('·');
				_repetitionEntries.push({ para, words, type: 'B', runLen: gap + 1 });
			}
		}
		// R19 run-length + ABAB — shared detector (see detectIntensification() above).
		for (const entry of detectIntensification(info.tokens.map(t => t.word))) {
			_intensifyEntries.push({ para, ...entry });
		}
		// R17 shol/sheol positions
		for (const t of info.tokens) {
			if (t.word === 'shol') _sholMedial++;
			if (t.word === 'sheol') {
				if (t.postMarkers.includes('lineEnd')) _sheolFinal++;
				else _sheolOther++;
			}
		}

		const flags = boundaryFlags(info.tokens);
		for (let i = 0; i < info.tokens.length; i++) {
			const tally = (_TOKEN_TALLY[info.tokens[i].word] ??= /** @type {any} */ (
				Object.fromEntries([['count', 0], ...BOUNDARY_FIELDS.map((f) => [f, 0])])
			));
			tally.count++;
			for (const field of BOUNDARY_FIELDS) if (flags[i][field]) tally[field]++;
		}
		/** @type {Map<string, import('$lib/eva-utils.js').BoundaryFlags>} */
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

		// ── NEIGHBOR_INDEX: count immediate left/right neighbours ──
		for (let i = 0; i < info.tokens.length; i++) {
			const word = info.tokens[i].word;
			if (i > 0) {
				const left = info.tokens[i - 1].word;
				(NEIGHBOR_INDEX[word] ??= { left: {}, right: {} }).left[left] = (NEIGHBOR_INDEX[word].left[left] ?? 0) + 1;
			}
			if (i < info.tokens.length - 1) {
				const right = info.tokens[i + 1].word;
				(NEIGHBOR_INDEX[word] ??= { left: {}, right: {} }).right[right] = (NEIGHBOR_INDEX[word].right[right] ?? 0) + 1;
			}
		}

		const seenInPara = new Set();
		for (const [i, tok] of info.tokens.entries()) {
			if (seenInPara.has(tok.word)) continue;
			seenInPara.add(tok.word);
			const majority = signers[i];
			(TOKEN_INDEX[tok.word] ??= []).push({
				folio, para, majority, agreedCount: majority.length, totalCount,
				.../** @type {import('$lib/eva-utils.js').BoundaryFlags} */ (wordFlags.get(tok.word)),
			});
		}
	}

	// ── Auto-rule aggregation ──
	if (_colophonParas.length) {
		const notes = _colophonParas.map(p => `${p.para}: ${p.colophonToken}= (${p.agreed}/${p.total})`).join('; ');
		(AUTO_RULE_EVIDENCE['R11'] ??= {})[folio] = notes;
	}
	if (_daiinTripleParas.length) {
		const notes = _daiinTripleParas.map(p => `${p.para}: ${p.count}× daiin`).join('; ');
		(AUTO_RULE_EVIDENCE['R58'] ??= {})[folio] = notes;
	}
	if (_daiinStarts.length) {
		const paras = _daiinStarts.map(p => p.para).join(', ');
		(AUTO_RULE_EVIDENCE['R7'] ??= {})[folio] = `${_daiinStarts.length}× daiin am Zeilenanfang (${paras})`;
	}
	if (_starLabels.length) {
		const suffixed = _starLabels.filter(l => l.suffixed);
		const pct = Math.round((suffixed.length / _starLabels.length) * 100);
		const examples = suffixed.slice(0, 3).map(l => `${l.para}: ${l.word}=`).join(', ');
		(AUTO_RULE_EVIDENCE['R52a'] ??= {})[folio] =
			`${suffixed.length}/${_starLabels.length} Sternlabels (${pct} %) tragen Determinans-Suffix -y/-dy/-ody` +
			(examples ? ` (z. B. ${examples})` : '') + '.';
	}
	if (_repetitionEntries.length) {
		const seen = new Set();
		const notes = _repetitionEntries.filter(e => {
			const key = `${e.para}:${e.words}`;
			if (seen.has(key)) return false;
			seen.add(key);
			return true;
		}).map(e => `${e.para}: ${e.words} (Typ ${e.type})`).join('; ');
		(AUTO_RULE_EVIDENCE['R15'] ??= {})[folio] = notes;
	}
	if (_intensifyEntries.length) {
		const seen = new Set();
		const notes = _intensifyEntries.filter(e => {
			const key = `${e.para}:${e.words}:${e.type}`;
			if (seen.has(key)) return false;
			seen.add(key);
			return true;
		}).map(e => `${e.para}: ${e.words} (${e.type})`).join('; ');
		(AUTO_RULE_EVIDENCE['R19'] ??= {})[folio] = notes;
	}
	if (_sholMedial > 0 || _sheolFinal > 0) {
		const parts = [];
		if (_sholMedial > 0) parts.push(`shol medial ${_sholMedial}×`);
		if (_sheolFinal > 0) parts.push(`sheol final ${_sheolFinal}×`);
		if (_sheolOther > 0) parts.push(`sheol medial ${_sheolOther}×`);
		(AUTO_RULE_EVIDENCE['R17'] ??= {})[folio] = parts.join(', ');
	}
	// ── R9: Refrain-Wörter in Anker-Position (≥3× Öffner/Kolophon pro Folio) ──
	{
		const parts = [];
		for (const [w, s] of _r9Tally) {
			const anchor = s.opener + s.colo;
			if (anchor >= 3) parts.push(`${w}: ${anchor}× Anker (${s.opener} Öffner, ${s.colo} Kolophon), ${s.total}× gesamt`);
		}
		if (parts.length) {
			(AUTO_RULE_EVIDENCE['R9'] ??= {})[folio] = parts.join('; ');
		}
	}
	// ── R2: o-Positionsdetermination (^o = Ayin, wortintern o = Ḥolam) ──
	// Reine Positionsverteilung — sprachunabhängig (Corpus AB), keine Ausnahmen zu schonen.
	// Die hebräischen Lesarten selbst bleiben kuratierte notes (Mapping-Ebene, s. `or` → אוֹר).
	if (_oInitialCount > 0 || _oInternalCount > 0) {
		const parts = [];
		if (_oInitialCount > 0) parts.push(`^o: ${_oInitialCount} Token (z. B. ${[..._oInitialExamples].slice(0, 3).join(', ')})`);
		if (_oInternalCount > 0) parts.push(`o wortintern: ${_oInternalCount} Token (z. B. ${[..._oInternalExamples].slice(0, 3).join(', ')})`);
		(AUTO_RULE_EVIDENCE['R2'] ??= {})[folio] = parts.join('; ');
	}
	// ── R1: qo- ausschließlich Spr. B (im Regelfall) ──
	// Positive Evidenz nur auf Spr.-B-Folios; Spr.-A-Folios MIT qo- sind R33/R47-Territorium
	// (emergierende/vollständige Integration) und werden hier bewusst NICHT getaggt.
	// Spr.-A-Folios OHNE qo- (f1r) liefern den Negativbeleg der Exklusivitätsaussage.
	if (_tokenTotal > 0) {
		const lang = FOLIO_LANG[folio];
		if (lang === 'B' && _qoCount > 0) {
			const examples = [..._qoExamples].slice(0, 4).join(', ');
			(AUTO_RULE_EVIDENCE['R1'] ??= {})[folio] = `${_qoCount} von ${_tokenTotal} Token qo-initial (z. B. ${examples})`;
		} else if (lang === 'A' && _qoCount === 0) {
			(AUTO_RULE_EVIDENCE['R1'] ??= {})[folio] = `0 qo-Token in ${_tokenTotal} Token (Spr. A): Negativbeleg`;
		}
	}

	// ── Tier 3: R14 (textFreeZones) ──
	const tzf = /** @type {string[] | undefined} */ (data.iconographic?.textFreeZones);
	if (tzf?.length) {
		const zoneLabels = /** @type {Record<string, string>} */ ({ radix: 'RADIX', caulis: 'CAULIS', folia: 'FOLIA', flosFructus: 'FLOS' });
		const notes = tzf.map(/** @param {string} z */ (z) => `${zoneLabels[z] || z} textfrei`).join('; ');
		(AUTO_RULE_EVIDENCE['R14'] ??= {})[folio] = notes;
	}

	// ── Tier 3: R38 ({plant}-Marker-Position) ──
	let plantTotal = 0;
	let plantAtStart = false;
	for (const variants of Object.values(paragraphs)) {
		for (const line of Object.values(variants)) {
			if (line.includes('{plant}')) {
				plantTotal++;
				if (line.trim().startsWith('{plant}')) plantAtStart = true;
			}
		}
	}
	if (plantTotal > 0) {
		const quireCode = FOLIO_LANG[folio];
		const quire = quireCode === 'A' ? 'A' : quireCode === 'B' ? 'B' : '?';
		const note = plantAtStart
			? `{plant}-Marker am Paragraphenanfang (Quire ${quire})`
			: `Kein {plant}-Marker am Paragraphenanfang (konform Quire ${quire})`;
		(AUTO_RULE_EVIDENCE['R38'] ??= {})[folio] = note;
	}

	// ── Tier 3: R60 (Farbcode + Layout) — only for plant-bearing folios ──
	if (data.iconographic?.plantMorphology) {
		const r60Parts = [];
		const hs = data.iconographic?.hasRedStructure;
		if (hs === true) r60Parts.push('Farbsystem Ebene 1 aktiv');
		else if (hs === false) r60Parts.push('Farbsystem Ebene 1 inaktiv');
		const lt = data.iconographic?.layoutType;
		if (lt) r60Parts.push(`Layout Typ ${lt}`);
		if (tzf?.length) {
			const zoneLabels = /** @type {Record<string, string>} */ ({ radix: 'RADIX', caulis: 'CAULIS', folia: 'FOLIA', flosFructus: 'FLOS' });
			for (const z of tzf) {
				const label = zoneLabels[z] || z;
				const korollar = z === 'folia' ? ' (Korollar 3)' : '';
				r60Parts.push(`${label} textfrei${korollar}`);
			}
		}
		if (r60Parts.length) {
			(AUTO_RULE_EVIDENCE['R60'] ??= {})[folio] = r60Parts.join('; ');
		}
	}
}

// ── Corpus totals ─────────────────────────────────────────────────────────────
// Count distinct A- and B-folios across all loaded JSONs (for 20 % threshold).

let _totalA = 0, _totalB = 0;
for (const lang of Object.values(FOLIO_LANG)) {
	if (lang === 'A') _totalA++;
	else if (lang === 'B') _totalB++;
}

/** Total number of Currier-A folio files loaded. */
export const TOTAL_A = _totalA;

/** Total number of Currier-B folio files loaded. */
export const TOTAL_B = _totalB;

// ── Word frequency index ──────────────────────────────────────────────────────
// Counts every token occurrence (repeats within one locus included), with per-occurrence
// boundary counters (lineStart/lineEnd, phraseStart/phraseEnd, paragraphEnd and their
// *Plant variants; see eva-utils.js's boundaryFlags()) tallied during the folio traversal
// above; folioCount comes from TOKEN_INDEX. Shared by /api/lexicon/frequencies and the
// per-entry lexicon API.

/** @type {Record<string, { count: number, folioCount: number, lineStart: number, lineEnd: number, lineEndPlant: number, phraseStart: number, phraseEnd: number, phraseEndPlant: number, paragraphEnd: number, paragraphEndPlant: number }>} */
export const WORD_INDEX = {};

for (const [word, occurrences] of Object.entries(TOKEN_INDEX)) {
	const tally = _TOKEN_TALLY[word];
	const entry = /** @type {any} */ ({ count: tally.count, folioCount: new Set(occurrences.map(o => o.folio)).size });
	for (const field of BOUNDARY_FIELDS) entry[field] = tally[field];
	WORD_INDEX[word] = entry;
}

// ── Folio ID list and range formatting ───────────────────────────────────────

/** Extended sort key: handles multi-page suffixes (f67r1, f67r2 …) and places non-numeric IDs last. */
function _extFolioOrder(/** @type {string} */ id) {
	const m = folioSortId(id).match(/^f(\d+)([rv])(\d*)$/);
	if (!m) return 999999;
	return parseInt(m[1]) * 10000 + (m[2] === 'r' ? 0 : 5000) + parseInt(m[3] || '0');
}

/** Sorted list of all loaded folio IDs (those with transcription paragraphs). */
export const FOLIO_IDS = /** @type {string[]} */ (
	Object.keys(FOLIO_LANG).sort((a, b) => _extFolioOrder(a) - _extFolioOrder(b))
);

/**
 * Convert a sorted list of folio IDs into a compact range string.
 * Adjacent folio numbers (same or +1) are collapsed into "first–last".
 * A simple r+v pair of the same folio is written as "fNr/v".
 * @param {string[]} ids
 * @returns {string}
 */
export function buildFolioRangeStr(/** @type {string[]} */ ids) {
	if (!ids.length) return '';
	/** @type {string[][]} */
	const runs = [];
	let run = [ids[0]];
	for (let i = 1; i < ids.length; i++) {
		const prev = ids[i - 1];
		const curr = ids[i];
		const pn = parseInt((folioSortId(prev).match(/^f(\d+)/) ?? [])[1] ?? 'NaN');
		const cn = parseInt((folioSortId(curr).match(/^f(\d+)/) ?? [])[1] ?? 'NaN');
		if (!isNaN(pn) && !isNaN(cn) && cn <= pn + 1) {
			run.push(curr);
		} else {
			runs.push(run);
			run = [curr];
		}
	}
	runs.push(run);
	return runs.map(r => {
		if (r.length === 1) return r[0];
		const m0 = r[0].match(/^f(\d+)([rv])(\d*)$/);
		const mN = r[r.length - 1].match(/^f(\d+)([rv])(\d*)$/);
		if (r.length === 2 && m0 && mN && m0[1] === mN[1] && m0[2] === 'r' && mN[2] === 'v' && !m0[3] && !mN[3]) {
			return `f${m0[1]}r/v`;
		}
		return `${r[0]}–${r[r.length - 1]}`;
	}).join(', ');
}

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Sort key for folio IDs: f1r < f1v < f2r < f2v … */
function folioOrder(/** @type {string} */ id) {
	const m = folioSortId(id).match(/^f(\d+)([rv])/);
	return m ? parseInt(m[1]) * 2 + (m[2] === 'r' ? 0 : 1) : 9999;
}

// ── R6: Zeilenabschluss-Prognose (Spr. B) ────────────────────────────────────
// sheol/shol zeilen-/paragraphenfinal → Todesprognose; or → Heilungsprognose.
// Paragraphenfinale Treffer sind mit '=' markiert. Nur Sprache B (corpus 'B') —
// zeilenfinales sheol in Spr. A ist R34-Evidenz, nicht R6.
{
	/** @type {Map<string, { death: string[], heal: string[] }>} */
	const _r6ByFolio = new Map();
	for (const w of ['sheol', 'shol', 'or']) {
		for (const occ of (TOKEN_INDEX[w] ?? [])) {
			if (occ.agreedCount / occ.totalCount <= 0.5) continue;
			if (FOLIO_LANG[occ.folio] !== 'B') continue;
			const isFinal = occ.paragraphEnd || occ.lineEnd || occ.phraseEnd;
			if (!isFinal) continue;
			const slot = _r6ByFolio.get(occ.folio) ?? { death: [], heal: [] };
			const label = `${w} ${occ.para}${occ.paragraphEnd ? '=' : ''}`;
			(w === 'or' ? slot.heal : slot.death).push(label);
			_r6ByFolio.set(occ.folio, slot);
		}
	}
	for (const [folio, { death, heal }] of _r6ByFolio) {
		const parts = [];
		if (death.length) parts.push(`Todesprognose zeilenfinal: ${death.join(', ')}`);
		if (heal.length) parts.push(`Heilungsprognose zeilenfinal: ${heal.join(', ')}`);
		(AUTO_RULE_EVIDENCE['R6'] ??= {})[folio] = parts.join('; ');
	}
}

// ── R8: -aiin-Suffix = עַיִן (Auge) ──────────────────────────────────────────
// Diagnose-Menge direkt aus den kuratierten heb-Lesarten des Lexikons abgeleitet:
// eva endet auf -iin (deckt -aiin und die kontrahierte Form -oiin ab; das bloße
// Lemma 'aiin' ist als Nicht-Suffix ausgenommen) UND die punktbereinigte
// heb-Lesart enthält עין. Schließt דין (daiin, Urteil) und חיין (chaiin, Leben)
// korrekt aus. Single Source für die Folio-Evidenz hier UND den R8-Auto-Append
// in index.js — keine manuellen R8-Tags in lexicon.data.js nötig.
export const R8_AUGE_TOKENS = new Set(
	_RAW_LEXICON_DATA
		.filter((/** @type {any} */ e) => e.eva.endsWith('iin') && e.eva !== 'aiin'
			&& e.heb && e.heb.replace(/[֑-ׇ]/g, '').includes('עין'))
		.map((/** @type {any} */ e) => e.eva)
);
{
	/** @type {Map<string, { count: number, examples: Set<string> }>} */
	const _r8ByFolio = new Map();
	for (const eva of R8_AUGE_TOKENS) {
		for (const occ of (TOKEN_INDEX[eva] ?? [])) {
			if (occ.agreedCount / occ.totalCount <= 0.5) continue;
			const s = _r8ByFolio.get(occ.folio) ?? { count: 0, examples: new Set() };
			s.count++;
			s.examples.add(eva);
			_r8ByFolio.set(occ.folio, s);
		}
	}
	for (const [folio, { count, examples }] of _r8ByFolio) {
		(AUTO_RULE_EVIDENCE['R8'] ??= {})[folio] = `-aiin=עַיִן: ${count}× (z. B. ${[...examples].slice(0, 4).join(', ')})`;
	}
}

// ── R10: -ody-Listenregister (Spr. B) ────────────────────────────────────────
// Listenparagraph = ≥3 Wörter, davon ≥50 % -ody-final (Dominanz-Lesart; die lose
// Lesart „Paragraph enthält ≥1 -ody-Wort“ ist korpusweit falsifiziert: 95/794
// solcher Paragraphen enthalten chedy/shedy). Unter der Dominanz-Lesart gilt die
// Exklusion strikt (0 Verletzungen) — Verletzungen würden explizit ausgewiesen.
{
	const _r10Excl = new Set(['chedy', 'shedy']);
	/** @type {Map<string, { labels: string[], viol: boolean }>} */
	const _r10ByFolio = new Map();
	for (const p of PARAGRAPH_POOL) {
		if (FOLIO_LANG[p.folio] !== 'B') continue;
		if (p.words.length < 3) continue;
		const odyN = p.words.filter(w => w.endsWith('ody')).length;
		if (odyN / p.words.length < 0.5) continue;
		const hasExcl = p.words.some(w => _r10Excl.has(w));
		const s = _r10ByFolio.get(p.folio) ?? { labels: [], viol: false };
		s.labels.push(`${p.para}: ${odyN}/${p.words.length} -ody${hasExcl ? ', VERLETZUNG: enthält chedy/shedy' : ''}`);
		s.viol ||= hasExcl;
		_r10ByFolio.set(p.folio, s);
	}
	for (const [folio, { labels, viol }] of _r10ByFolio) {
		(AUTO_RULE_EVIDENCE['R10'] ??= {})[folio] =
			labels.join('; ') + (viol ? '' : '; 0× chedy/shedy (Exklusion hält)');
	}
}

// ── R24: shol·dy·[…]·shol — Emphase-Dopplung mit Genitiv-Brücke ──────────────
// Mustersuche korpusweit; jeder Beleg trägt die Sprachklasse, damit der
// Cross-Corpus-Grenzbefund f49r P.1 sichtbar bleibt statt still mitzuzählen.
// Bewusst KEINE Konsenszahl im Label: TOKEN_INDEX aggregiert pro Paragraph und
// würde beim doppelt vorkommenden shol den unstrittigen Slot spiegeln (f49r:
// erster Slot nur H-Lage, C/F lesen chol — kuratiert in R24.syntax vermerkt).
// Brücke zwischen dy und zweitem shol: ≤3 Wörter; ein Beleg pro Paragraph.
{
	/** @type {Map<string, string[]>} */
	const _r24ByFolio = new Map();
	for (const p of PARAGRAPH_POOL) {
		const w = p.words;
		for (let i = 0; i + 2 < w.length; i++) {
			if (w[i] !== 'shol' || w[i + 1] !== 'dy') continue;
			let j = -1;
			for (let k = i + 2; k < w.length && k - i - 2 <= 3; k++) {
				if (w[k] === 'shol') { j = k; break; }
			}
			if (j < 0) continue;
			const lang = FOLIO_LANG[p.folio] ? `Spr. ${FOLIO_LANG[p.folio]}` : 'Spr. ?';
			const list = _r24ByFolio.get(p.folio) ?? [];
			list.push(`${p.para}: ${w.slice(i, j + 1).join('·')} (${lang})`);
			_r24ByFolio.set(p.folio, list);
			break;
		}
	}
	for (const [folio, labels] of _r24ByFolio) {
		(AUTO_RULE_EVIDENCE['R24'] ??= {})[folio] = labels.join('; ');
	}
}

// ── R34: sheol (Vollform) paragraphenfinal in Spr. A (ab Quire C) ────────────
// Kandidatenregel mit aktuell genau 1 Beleg (f17v P.13) — der Generator existiert
// primär als Frühwarnsystem: taucht in einem künftigen Folio-JSON ein weiterer
// Spr.-A-paragraphenfinaler sheol auf, erscheint er sofort als Beleg (Validierung
// bei ≥2). Mediale sheol-Einzelvorkommen in Spr. A (f3r, f4r) sind R17-Domäne
// und zählen bewusst nicht.
{
	for (const p of PARAGRAPH_POOL) {
		if (FOLIO_LANG[p.folio] !== 'A') continue;
		if (p.words.at(-1) !== 'sheol') continue;
		const occ = (TOKEN_INDEX['sheol'] ?? []).find(o => o.folio === p.folio && o.para === p.para);
		const cons = occ ? ` (${occ.agreedCount}/${occ.totalCount})` : '';
		const prev = (AUTO_RULE_EVIDENCE['R34'] ??= {})[p.folio];
		const label = `${p.para}: sheol paragraphenfinal${cons}`;
		AUTO_RULE_EVIDENCE['R34'][p.folio] = prev ? `${prev}; ${label}` : label;
	}
}

// ── R41: Präfix-Hierarchie-Protokoll — Konformität geschichteter Präfixketten ────
// Nutzt dieselbe stripPrefixes/checkR41-Logik wie der Gibberish-Validator und der
// Translator (gibberish.utils.js) — single source of truth für R41, keine Parallel-
// Implementierung. checkR41() filtert intern bereits auf R41s eigenes Slot-Inventar
// (s. grammar.data.js GRAMMAR_PREFIXES r41Slot / R41_SLOT); y-/t- (R3/R4-Verbalpräfixe)
// und p- (OP-A-Randallograph-Kandidat) zählen dort nicht als R41-Schale. classifyR41Prefix
// wird hier nur zusätzlich genutzt, um für die Beleg-Anzeige die tatsächlichen Präfix-
// Strings statt nur ihrer Slotnummern zu behalten (v9.9.3-Regel-Audit, s. R41.syntax/notes).
// Wichtig: Vergleich explizit gegen `null`, nicht Truthiness — Slot 0 (op-/of-, die
// äußerste Schale) ist ein gültiger, aber falsy Rückgabewert.
// Nur Tokens mit ≥2 geschichteten R41-Präfixen testen die Ordnungsregel wirklich (ein
// einzelnes Präfix hat naturgemäß keine Reihenfolge zu verletzen); jede Verletzung wird
// unabhängig von der Präfixzahl gemeldet, da Klausel (c) bereits bei 1 Präfix greifen kann.
// Ein Wort pro Paragraph (Erstvorkommen), analog TOKEN_INDEX-Granularität.
{
	/** @type {Map<string, { valid: string[], violations: string[] }>} */
	const _r41ByFolio = new Map();
	for (const p of PARAGRAPH_POOL) {
		const seen = new Set();
		for (const word of p.words) {
			if (seen.has(word)) continue;
			seen.add(word);
			const { prefixes: rawPrefixes } = stripPrefixes(word);
			const prefixes = rawPrefixes.filter(pfx => classifyR41Prefix(pfx) !== null);
			if (!prefixes.length) continue;
			const check = checkR41(rawPrefixes);
			const s = _r41ByFolio.get(p.folio) ?? { valid: [], violations: [] };
			if (!check.valid) {
				s.violations.push(`${p.para}: ${word} (${prefixes.join('-')}-, Grund ${check.reason})`);
			} else if (prefixes.length >= 2) {
				s.valid.push(`${word} (${prefixes.join('-')}-)`);
			}
			_r41ByFolio.set(p.folio, s);
		}
	}
	for (const [folio, { valid, violations }] of _r41ByFolio) {
		const parts = [];
		if (valid.length) {
			const examples = valid.slice(0, 4).join(', ') + (valid.length > 4 ? ' …' : '');
			parts.push(`${valid.length}× korrekt geschichtete Präfixkette (${examples})`);
		}
		if (violations.length) parts.push(`VERLETZUNG: ${violations.join('; ')}`);
		if (parts.length) (AUTO_RULE_EVIDENCE['R41'] ??= {})[folio] = parts.join('; ');
	}
}

// ── Token-derived rule evidence ──────────────────────────────────────────────
// ruleId → folioId → noteText, built from each rule's diagnostic `tokens` array ×
// TOKEN_INDEX (majority-agreed occurrences only, same threshold as getRuleMeta).
// Third evidence tier after manual archive.rules notes and AUTO_RULE_EVIDENCE —
// merged by getRuleEvidenceFromFolios (rule pages) and mergeAutoRuleEvidence (folio
// page / API / markdown export) so both sides of the folio↔rule relation stay in sync.
export const TOKEN_RULE_EVIDENCE = /** @type {Record<string, Record<string, string>>} */ ({});
for (const rule of _RAW_RULES) {
	if (!rule.tokens?.length) continue;
	/** @type {Map<string, string[]>} */
	const byFolio = new Map();
	for (const tok of rule.tokens) {
		for (const occ of (TOKEN_INDEX[tok] ?? [])) {
			if (occ.agreedCount / occ.totalCount <= 0.5) continue;
			const notes = byFolio.get(occ.folio) ?? [];
			notes.push(`${occ.para}: ${tok} (${occ.agreedCount}/${occ.totalCount})`);
			byFolio.set(occ.folio, notes);
		}
	}
	for (const [folio, notes] of byFolio) {
		(TOKEN_RULE_EVIDENCE[rule.id] ??= {})[folio] = notes.join('; ');
	}
}

// ── Rule folio index ─────────────────────────────────────────────────────────

/** Maps rule ID → folio IDs that explicitly cite it in archive.rules */
export const RULE_FOLIO_INDEX = /** @type {Record<string, string[]>} */ ({});
for (const mod of Object.values(_folioModules)) {
	const data = /** @type {any} */ (mod.default ?? mod);
	const folio = /** @type {string} */ (data.folio);
	for (const ruleId of Object.keys(data.archive?.rules ?? {})) {
		(RULE_FOLIO_INDEX[ruleId] ??= []).push(folio);
	}
}
// Merge auto-rule folios into RULE_FOLIO_INDEX
for (const [ruleId, folioMap] of Object.entries(AUTO_RULE_EVIDENCE)) {
	for (const folio of Object.keys(folioMap)) {
		if (!RULE_FOLIO_INDEX[ruleId]?.includes(folio)) {
			(RULE_FOLIO_INDEX[ruleId] ??= []).push(folio);
		}
	}
}

/**
 * Collects per-folio evidence snippets for a rule, sourced from (in priority order):
 * 1. each folio's manually-authored `archive.rules[ruleId]` note — folio-authored
 *    replacement for the legacy `notes` field in grammar-rules.data.js;
 * 2. `AUTO_RULE_EVIDENCE[ruleId]`, built from rule-specific structural pattern detection
 *    during the folio traversal above (R11, R15, R19, ...);
 * 3. `TOKEN_RULE_EVIDENCE[ruleId]`, derived from the rule's diagnostic `tokens` array —
 *    for rules whose evidence is simply "diagnostic token X occurs here" (e.g. R4's
 *    t-initial forms), this needs no per-rule detection code or manual tagging at all.
 * Membership = key presence; empty-string manual notes are membership-only (counted for
 * folioCount, omitted from evidence text).
 * @param {string} ruleId
 * @returns {{ folio: string, note: string }[]}
 */
export function getRuleEvidenceFromFolios(ruleId) {
	const out = [];
	for (const mod of Object.values(_folioModules)) {
		const data = /** @type {any} */ (mod.default ?? mod);
		const note = data.archive?.rules?.[ruleId];
		if (note === undefined) continue;
		out.push({ folio: /** @type {string} */ (data.folio), note: note || '' });
	}
	// Append auto-generated, then token-derived evidence for folios without a manual note
	for (const map of [AUTO_RULE_EVIDENCE[ruleId], TOKEN_RULE_EVIDENCE[ruleId]]) {
		if (!map) continue;
		for (const [folio, note] of Object.entries(map)) {
			if (!out.some(e => e.folio === folio)) {
				out.push({ folio, note });
			}
		}
	}
	return out.sort((a, b) => _extFolioOrder(a.folio) - _extFolioOrder(b.folio));
}

/**
 * A folio's `archive` object (the fields of the archived Hebrew reading model) with the
 * auto-derived rule evidence merged into `archive.rules`. Manual entries always win, then
 * the AUTO_RULE_EVIDENCE generators, then TOKEN_RULE_EVIDENCE (same priority as
 * getRuleEvidenceFromFolios); rules are returned in rule order. Returns null when the folio
 * has nothing archived. Never mutates the input, which may be a cached, eagerly imported
 * JSON module shared across requests.
 * @param {any} data folio JSON
 * @param {string} folioId short folio id as stored in a folio JSON's own `folio` field, e.g. "f5v"
 * @returns {Record<string, any> | null}
 */
export function buildFolioArchive(data, folioId) {
	/** @type {Record<string, string>} */
	const rules = { ...data?.archive?.rules };
	for (const source of [AUTO_RULE_EVIDENCE, TOKEN_RULE_EVIDENCE]) {
		for (const [ruleId, folios] of Object.entries(source)) {
			const note = folios[folioId];
			if (note && !rules[ruleId]) rules[ruleId] = note;
		}
	}
	const archive = { ...data?.archive };
	if (Object.keys(rules).length) {
		archive.rules = Object.fromEntries(Object.entries(rules).sort(([a], [b]) => compareRuleIds(a, b)));
	}
	return Object.keys(archive).length ? archive : null;
}

/**
 * Derive metadata for a grammar rule from token occurrences + iconographic references.
 * `tokens` are diagnostic EVA forms whose corpus distribution evidences the rule's scope.
 * confidenceStars is intentionally NOT floored here — rule confidence reflects structural
 * validation depth, not mere token frequency.
 *
 * @param {{ id: string, tokens?: string[] }} rule
 * @returns {{
 *   r43: boolean,
 *   folioIds: string[],
 *   folioCount: number,
 * }}
 */
export function getRuleMeta(rule) {
	const { id, tokens = [] } = rule;
	const folioSet = new Set();

	for (const tok of tokens) {
		for (const occ of (TOKEN_INDEX[tok] ?? [])) {
			if (occ.agreedCount / occ.totalCount > 0.5) folioSet.add(occ.folio);
		}
	}
	for (const fid of (RULE_FOLIO_INDEX[id] ?? [])) {
		folioSet.add(fid);
	}

	const folioIds = [...folioSet].sort((a, b) => _extFolioOrder(a) - _extFolioOrder(b));
	return { r43: folioIds.length >= 2, folioIds, folioCount: folioIds.length };
}

/**
 * Live corpus occurrence count for R66's c-Bank-Ligatur clusters (BANK_CLUSTERS —
 * cth/ckh/cph/cfh, gibberish.utils.js), weighted by paragraph occurrence (TOKEN_INDEX,
 * same weighting NGRAM_INDEX/frequencies API use) rather than distinct word types.
 *
 * Used only as a DEV-time drift guard (see index.js) against R66's hand-authored
 * "2 111 Vorkommen" claim (grammar-rules.data.js) — NOT substituted into the rule text
 * itself. The further basisinitial-vs-wurzelintern split (97,1 % / 2,9 %) needs
 * paleographic/morphological judgment a mechanical scan can't safely reproduce: a "cluster
 * immediately follows a mechanically strippable prefix (stripPrefixes())" heuristic was
 * tried and landed at ~50 % basisinitial, wildly off the documented figure, because common
 * word onsets like ch-/sh- aren't strippable prefixes in stripPrefixes' R41 sense even
 * though they plausibly still count as "basisinitial" in R66's own (looser) reading.
 * Automating a wrong split would be worse than leaving it hand-authored.
 * @returns {number}
 */
export function countBankClusterOccurrences() {
	let total = 0;
	for (const [word, occurrences] of Object.entries(TOKEN_INDEX)) {
		if (BANK_CLUSTERS.some(c => word.includes(c))) total += occurrences.length;
	}
	return total;
}

const FOLIO_CITATION_RE = /^(f\d{3}[rv]\d*|fRos)\b/;

/**
 * Extracts the distinct folio IDs cited in a rule's `notes` string
 * (only items that begin with a folio ID — e.g. "f18v P.10: …", or a
 * comma-separated list of such items within one `;`-clause, e.g.
 * "f71r (53 %: 8/15), f71v (47 %: 7/15)"). Items without a folio prefix
 * (e.g. morphological example lists as in R2) are ignored, as they are
 * not folio attestations.
 * @param {string} notes
 * @returns {string[]}
 */
export function citedFoliosFromNotes(notes) {
	const items = (notes ?? '').split(';').flatMap(s => s.split(',')).map(s => s.trim());
	/** @type {string[]} */
	const folios = [];
	for (const item of items) {
		const m = item.match(FOLIO_CITATION_RE);
		if (m && !folios.includes(m[1])) folios.push(m[1]);
	}
	return folios;
}

/**
 * Dev-only drift check: compares the folios cited in `notes` against the
 * mechanically computed `folioIds` (token index + archive.rules tags).
 * Only meaningful for rules with a `tokens` array — for untokenized rules,
 * `folioIds` depends on the audit state of the folio JSONs and may legitimately
 * lag behind hand-curated `notes` (see README above).
 * @param {{ id: string, tokens?: string[], notes?: string }} rule
 * @param {string[]} computedFolioIds
 * @returns {{ notesFolios: string[], missingFromComputed: string[] }}
 */
export function checkRuleEvidenceDrift(rule, computedFolioIds) {
	const notesFolios = citedFoliosFromNotes(rule?.notes?.toString() ?? '');
	const computedSet = new Set(computedFolioIds);
	return {
		notesFolios,
		missingFromComputed: notesFolios.filter(f => !computedSet.has(f)),
	};
}

// ── Public API ────────────────────────────────────────────────────────────────

/**
 * Derive metadata for a lexicon entry from folio transcriptions + backtest.
 * Only covers folios that have a JSON file in src/lib/folios/.
 *
 * @param {string} eva
 * @param {{ hasR40?: boolean, hasR41?: boolean }} [opts]
 * @returns {{
 *   isAnchor: boolean,
 *   r43: boolean,
 *   confFloor: number,
 *   computedEvidence: string,
 *   computedAnchorFolio: string,
 *   folioCount: number,
 *   corpusType: 'A' | 'B' | 'AB' | null,
 *   corpusNote: 'A-dominant' | 'B-dominant' | null,
 * }}
 */
export function getLexiconMeta(eva, { hasR40 = false, hasR41 = false } = {}) {
	const isAnchor = ANCHOR_SET.has(eva);
	// Only count occurrences where the majority of transcribers agreed on this token.
	const occurrences = (TOKEN_INDEX[eva] ?? [])
		.filter(occ => occ.agreedCount / occ.totalCount > 0.5);

	/** @type {Record<string, {para: string, majority: string[], agreedCount: number, totalCount: number}[]>} */
	const byFolio = {};
	for (const { folio, para, majority, agreedCount, totalCount } of occurrences) {
		(byFolio[folio] ??= []).push({ para, majority, agreedCount, totalCount });
	}

	const folioIds = Object.keys(byFolio).sort((a, b) => folioOrder(a) - folioOrder(b));
	const r43 = folioIds.length >= 2;

	// Corpus type must be known before confFloor (register-sensitive scoring).
	const aFolioCount = folioIds.filter(f => FOLIO_LANG[f] === 'A').length;
	const bFolioCount = folioIds.filter(f => FOLIO_LANG[f] === 'B').length;
	const hasA   = aFolioCount > 0;
	const hasB   = bFolioCount > 0;
	const isOnlyB = hasB && !hasA;
	const isAB    = hasA && hasB;

	// Register-sensitive confidence floor:
	// - B-only tokens cannot reach 5★ from folio count alone (frequent ≠ semantically understood)
	// - Cross-register AB r43 → immediate 4★ (strongest R43 signal)
	// - A-only r43 + ≥5 folios → 4★ (content-word evidence)
	// - B-only 10+ folios → capped at 4★
	const majorityFolioCount = folioIds.length;
	const confFloor = majorityFolioCount >= 10 && !isOnlyB   ? 5
	              : isAnchor                                   ? 4
	              : isAB && r43                                ? 4
	              : r43 && majorityFolioCount >= 5 && !isOnlyB ? 4
	              : majorityFolioCount >= 10                   ? 4
	              : r43                                        ? 3
	              : hasR40 && hasR41                           ? 3
	              : occurrences.length > 0                     ? 2
	              : 1;

	let computedEvidence = '';
	let computedAnchorFolio = '';

	if (folioIds.length > 0) {
		const parts = [];
		// When 4+ distinct folios: show para detail only for first 3, collapse the rest to folio-id only
		const detailLimit = folioIds.length >= 4 ? 3 : Infinity;

		for (let fi = 0; fi < folioIds.length; fi++) {
			const fid = folioIds[fi];
			const occList = byFolio[fid];
			const isFirst = fi === 0;
			const tag = isFirst ? ', Erstbeleg' : '';

			if (fi >= detailLimit) {
				parts.push(fid);
				continue;
			}

			if (occList.length === 1) {
				const { para, majority, agreedCount, totalCount } = occList[0];
				const occ = `${fid} ${para} (${majority.join('/')} ${agreedCount}/${totalCount}${tag})`;
				parts.push(occ);
				if (isFirst) computedAnchorFolio = occ;
			} else if (occList.length <= 3) {
				const paraList = occList.map(o => o.para).join(', ');
				parts.push(`${fid} (${paraList}${tag})`);
				if (isFirst) {
					const { para, majority, agreedCount, totalCount } = occList[0];
					computedAnchorFolio = `${fid} ${para} (${majority.join('/')} ${agreedCount}/${totalCount}${tag})`;
				}
			} else if (occList.length <= 6) {
				const paraFirst = occList[0].para;
				const paraLast = occList[occList.length - 1].para;
				parts.push(`${fid} (${paraFirst}–${paraLast}, ×${occList.length}${tag})`);
				if (isFirst) {
					const { para, majority, agreedCount, totalCount } = occList[0];
					computedAnchorFolio = `${fid} ${para} (${majority.join('/')} ${agreedCount}/${totalCount}${tag})`;
				}
			} else {
				parts.push(isFirst ? `${fid} (Erstbeleg)` : fid);
				if (isFirst) {
					const { para, majority, agreedCount, totalCount } = occList[0];
					computedAnchorFolio = `${fid} ${para} (${majority.join('/')} ${agreedCount}/${totalCount}${tag})`;
				}
			}
		}
		computedEvidence = parts.join(', ');
	}

	const corpusType = /** @type {'A' | 'B' | 'AB' | null} */ (
		hasA && hasB ? 'AB' : hasA ? 'A' : hasB ? 'B' : null
	);

	// 20 % threshold: flag register-dominant entries so the UI can display an info note.
	const pctB = TOTAL_B > 0 ? bFolioCount / TOTAL_B : 0;
	const pctA = TOTAL_A > 0 ? aFolioCount / TOTAL_A : 0;
	const corpusNote = /** @type {'A-dominant' | 'B-dominant' | null} */ (
		hasA && pctB < 0.20 ? 'A-dominant' :
		hasB && pctA < 0.20 ? 'B-dominant' :
		null
	);

	return { isAnchor, r43, confFloor, computedEvidence, computedAnchorFolio, folioCount: folioIds.length, corpusType, corpusNote };
}

/**
 * Classify a folio's average agreed/total ratio for accent styling.
 * @param {{agreedCount:number, totalCount:number}[]} occurrences
 * @returns {'strong'|'mixed'|'weak'|null}
 */
function occurrenceQuality(occurrences) {
	if (!occurrences.length) return null;
	const avg = occurrences.reduce((sum, o) => sum + o.agreedCount / o.totalCount, 0) / occurrences.length;
	return avg >= 0.8 ? 'strong' : avg >= 0.5 ? 'mixed' : 'weak';
}

/** @typedef {{ folio: string, occurrences: {para: string, majority: string[], agreedCount: number, totalCount: number}[], firstAttestation: boolean, quality: 'strong'|'mixed'|'weak'|null }} LexiconEvidenceGroup */

/**
 * Full, untruncated per-folio occurrence data for a lexicon entry, built directly
 * from TOKEN_INDEX — richer than the compact `entry.evidence` string (@see
 * getLexiconMeta), which truncates detail beyond the first 3 folios for
 * markdown-export brevity. For the interactive detail page only; markdown export
 * keeps using `entry.evidence` unchanged.
 * @param {string} eva
 * @returns {LexiconEvidenceGroup[]}
 */
export function getFullEvidenceFolios(eva) {
	const occurrences = (TOKEN_INDEX[eva] ?? []).filter(occ => occ.agreedCount / occ.totalCount > 0.5);
	/** @type {Record<string, {para: string, majority: string[], agreedCount: number, totalCount: number}[]>} */
	const byFolio = {};
	for (const { folio, para, majority, agreedCount, totalCount } of occurrences) {
		(byFolio[folio] ??= []).push({ para, majority, agreedCount, totalCount });
	}
	return Object.keys(byFolio)
		.sort((a, b) => folioOrder(a) - folioOrder(b))
		.map((folio, i) => ({
			folio,
			occurrences: byFolio[folio],
			firstAttestation: i === 0,
			quality: occurrenceQuality(byFolio[folio]),
		}));
}

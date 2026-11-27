/**
 * Shared lexicon lookup utilities.
 * Extracted from TranslatorSection.svelte and api/translate to avoid duplication.
 * Uses the ENRICHED lexicon from the index.js barrel so lookups carry the same
 * confidenceStars (confFloor-raised), isAnchor and rulesApplied as the lexicon pages.
 * Cycle-safe: nothing in index.js' import graph imports this module — its only lib
 * consumers (folio.markdown.js, ConsensusOverlay.svelte) are reached from routes only.
 */
import { LEXICON } from './components/sections/archive/model.js';
import { LEXICON_ALIASES, getLexiconKind } from './components/sections/lexicon/lexicon.data.js';
import { PREFIXES } from './components/sections/methodology/mapping.data.js';
import { deriveParagraphInfo } from './eva-utils.js';

/**
 * Direct lexicon lookup by EVA form, with alias fallback.
 * @param {string} eva
 * @returns {any | undefined}
 */
export function lexLookup(eva) {
	return LEXICON.find(e => e.eva === eva)
		?? LEXICON.find(e => e.eva === LEXICON_ALIASES[eva]);
}

/**
 * Look up a word in the lexicon — direct match first, then prefix decomposition.
 * @param {string} w — EVA word
 * @returns {any | null}
 */
export function lookupWord(w) {
	const wl = w.toLowerCase().trim();

	const direct = lexLookup(wl);
	if (direct) return {
		...direct,
		eva: wl,
		kind: getLexiconKind(direct),
		matchType: 'found',
	};
	for (const pre of PREFIXES) {
		if (wl.startsWith(pre.eva) && wl.length > pre.eva.length) {
			const rest = wl.slice(pre.eva.length);
			const base = lexLookup(rest);
			if (base) return {
				eva: w,
				heb: pre.heb + base.heb,
				de: pre.de + ' + ' + base.de,
				kind: getLexiconKind(base),
				matchType: 'prefix',
			};
		}
	}
	return null;
}

/**
 * R6 (Spr. B): Zeilenabschluss-Prognose — sheol/shol = Tod, or = Heilung.
 * Nur bei vorhandenem Zeilen-/Kolophon-Marker; die Sprach-B-Einschränkung
 * kommunizieren Aufrufer selbst (freie Eingaben tragen keine Sprachklasse).
 * @param {string} word
 * @param {string[]} postMarkers
 * @returns {'death' | 'heal' | null}
 */
export function r6Prognosis(word, postMarkers) {
	if (!postMarkers.includes('lineEnd') && !postMarkers.includes('colophon')) return null;
	if (word === 'sheol' || word === 'shol') return 'death';
	if (word === 'or') return 'heal';
	return null;
}

/**
 * Compute the readability ratio for a folio from its consensus reading.
 * Counts every token (including uncertain ones) from deriveParagraphInfo.
 * @param {any} data — folio JSON object
 * @returns {{ known: number, total: number, pct: number } | null}
 */
export function computeFolioReadability(data) {
	const paragraphs = data?.transcriptions?.paragraphs;
	if (!paragraphs) return null;

	let known = 0;
	let total = 0;

	for (const [id, variants] of Object.entries(paragraphs)) {
		const info = deriveParagraphInfo(id, /** @type {Record<string, string>} */ (variants));
		for (const tok of info.tokens) {
			total++;
			if (lookupWord(tok.word)) known++;
		}
	}

	if (total === 0) return null;
	return { known, total, pct: Math.round((known / total) * 1000) / 10 };
}

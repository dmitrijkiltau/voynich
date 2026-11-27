import { STEM_WORDS, LEXICON_DERIVED, RULES } from '$lib/components/sections/archive/model.js';
import { LEXICON_ALIASES, getLexiconRules } from './lexicon.data.js';
import { GRAMMAR_PREFIXES_DISPLAY, GRAMMAR_SUFFIXES } from '$lib/components/sections/grammar/grammar.data.js';
import { compareRuleIds } from '$lib/eva-utils.js';

/**
 * Lexicon browser index: every entry is flattened once, at module load, into a
 * record with precomputed search text, affix-chip matches and facet values, so
 * filtering, ranking and facet counting on each keystroke are plain lookups.
 *
 * @typedef {'stem' | 'derived'} EntryKind
 * @typedef {'confirmed' | 'candidate'} EntryStatus
 * @typedef {'anchor' | 'uncertain' | 'opA'} EntryFlag
 * @typedef {'' | 'eva' | 'de' | 'stars' | 'folios'} SortCol
 *
 * @typedef {{
 *   entry: any,
 *   eva: string,
 *   kind: EntryKind,
 *   status: EntryStatus,
 *   stars: number,
 *   corpus: string,
 *   layer: string,
 *   folios: number,
 *   rules: string[],
 *   prefixes: string[],
 *   suffixes: string[],
 *   flags: EntryFlag[],
 *   aliases: string[],
 *   primaryText: string,
 *   secondaryText: string,
 * }} BrowserRecord
 *
 * @typedef {{
 *   query: string,
 *   kind: '' | EntryKind,
 *   status: '' | EntryStatus,
 *   stars: Set<number>,
 *   corpus: string,
 *   layer: string,
 *   prefix: string,
 *   suffix: string,
 *   rules: Set<string>,
 *   flags: Set<EntryFlag>,
 * }} BrowserFilters
 *
 * @typedef {'kind' | 'status' | 'stars' | 'corpus' | 'layer' | 'prefix' | 'suffix' | 'rules' | 'flags'} FacetGroup
 * @typedef {Record<FacetGroup, Map<string | number, number>>} FacetCounts
 */

export const PREFIX_CHIPS = /** @type {{ eva: string, fn: string }[]} */ (GRAMMAR_PREFIXES_DISPLAY);
export const SUFFIX_CHIPS = /** @type {{ eva: string, fn: string }[]} */ (GRAMMAR_SUFFIXES);
export const CORPUS_TYPES = /** @type {const} */ (['A', 'B', 'AB']);
export const STAR_LEVELS = /** @type {const} */ ([5, 4, 3, 2, 1]);
export const FLAGS = /** @type {EntryFlag[]} */ (['anchor', 'uncertain', 'opA']);

/** @type {FacetGroup[]} */
const GROUPS = ['kind', 'status', 'stars', 'corpus', 'layer', 'prefix', 'suffix', 'rules', 'flags'];

/** @type {Record<string, string[]>} canonical eva → aliases pointing at it */
const ALIAS_REVERSE = {};
for (const [alias, canonical] of Object.entries(LEXICON_ALIASES)) {
	(ALIAS_REVERSE[canonical] ??= []).push(alias);
}

/**
 * Case-, diacritic- and niqqud-insensitive form, so "חי" finds "חַי" and
 * "uber" finds "über".
 * @param {unknown} s
 */
export function normalize(s) {
	return String(s ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

/**
 * A chip like "op-/of-" or "sh-/she-" stands for several alternatives.
 * @param {string} chip
 */
const alternatives = (chip) => chip.split('/').map((a) => a.trim()).filter(Boolean);

/**
 * Stems carry their prefix in the EVA form itself; derived entries spell it
 * out in `morph` ("o- + p- + …").
 * @param {any} entry @param {EntryKind} kind @param {string} chip
 */
function matchesPrefix(entry, kind, chip) {
	if (kind === 'stem') return alternatives(chip).some((a) => entry.eva.startsWith(a.replace(/-$/, '')));
	const morph = String(entry.morph ?? '');
	if (chip === 'op-/of-') return morph.includes('o- + p-') || morph.includes('o- + f-');
	return alternatives(chip).some((a) => morph.startsWith(a));
}

/** @param {any} entry @param {string} chip */
function matchesSuffix(entry, chip) {
	return alternatives(chip).some((a) => entry.eva.endsWith(a.replace(/^-/, '')));
}

/**
 * @param {any} entry
 * @param {EntryKind} kind
 * @returns {BrowserRecord}
 */
function toRecord(entry, kind) {
	const aliases = ALIAS_REVERSE[entry.eva] ?? [];
	/** @type {EntryFlag[]} */
	const flags = [];
	if (entry.isAnchor) flags.push('anchor');
	if (entry.uncertain) flags.push('uncertain');
	if (entry.opACandidate) flags.push('opA');
	return {
		entry,
		eva: entry.eva,
		kind,
		status: entry.candidate ? 'candidate' : 'confirmed',
		stars: entry.confidenceStars ?? 0,
		corpus: entry.corpusType ?? '',
		layer: entry.layer ?? '',
		folios: entry.folioCount ?? 0,
		rules: getLexiconRules(entry),
		prefixes: PREFIX_CHIPS.filter((p) => matchesPrefix(entry, kind, p.eva)).map((p) => p.eva),
		suffixes: SUFFIX_CHIPS.filter((s) => matchesSuffix(entry, s.eva)).map((s) => s.eva),
		flags,
		aliases,
		primaryText: normalize([entry.heb, entry.de, entry.morph, ...aliases].join(' ')),
		secondaryText: normalize([
			entry.layer, entry.register, entry.textFunc, entry.note, entry.relatedTo?.eva,
			entry.anchorFolio, entry.evidence,
		].join(' ')),
	};
}

/** @type {BrowserRecord[]} */
export const RECORDS = [
	...STEM_WORDS.map((/** @type {any} */ e) => toRecord(e, 'stem')),
	...LEXICON_DERIVED.map((/** @type {any} */ e) => toRecord(e, 'derived')),
];

/** @type {Map<string, BrowserRecord>} */
export const RECORD_BY_EVA = new Map(RECORDS.map((r) => [r.eva, r]));

export const LAYERS = [...new Set(RECORDS.map((r) => r.layer).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'de'));
export const RULE_IDS = [...new Set(RECORDS.flatMap((r) => r.rules))].sort(compareRuleIds);

/** @type {Map<string, any>} rule id → enriched rule, for the detail pane's inline rule texts */
export const RULE_BY_ID = new Map(RULES.map((/** @type {any} */ r) => [r.id, r]));

/**
 * Splits a computed evidence string ("f1r P3.16 (…, Erstbeleg), f2v (P.5, P.6), f7v")
 * into folio ids and their paragraph details; commas inside parentheses stay put.
 * @param {string} evidence
 * @returns {{ folio: string, detail: string }[]}
 */
export function splitEvidence(evidence) {
	/** @type {string[]} */
	const parts = [];
	let depth = 0;
	let cur = '';
	for (const ch of String(evidence ?? '')) {
		if (ch === '(') depth++;
		else if (ch === ')') depth--;
		if (ch === ',' && depth === 0) {
			parts.push(cur);
			cur = '';
		} else cur += ch;
	}
	parts.push(cur);
	return parts.map((p) => p.trim()).filter(Boolean).map((p) => {
		const m = p.match(/^(f\d+[rv]\d*|fRos)\s*(.*)$/);
		return m ? { folio: m[1], detail: m[2] } : { folio: '', detail: p };
	});
}

/** Whole-lexicon totals for the overview panel. */
export const TOTALS = {
	all: RECORDS.length,
	stems: RECORDS.filter((r) => r.kind === 'stem').length,
	derived: RECORDS.filter((r) => r.kind === 'derived').length,
	confirmed: RECORDS.filter((r) => r.status === 'confirmed').length,
	candidates: RECORDS.filter((r) => r.status === 'candidate').length,
	fiveStars: RECORDS.filter((r) => r.stars >= 5).length,
	anchors: RECORDS.filter((r) => r.flags.includes('anchor')).length,
};

/**
 * Search rank: 0 exact EVA, 1 EVA prefix, 2 EVA substring, 3 Hebrew/gloss/
 * morphology/alias, 4 notes and evidence; -1 no match.
 * @param {BrowserRecord} r @param {string} q normalized query
 */
function searchRank(r, q) {
	if (!q) return 0;
	if (r.eva === q) return 0;
	if (r.eva.startsWith(q)) return 1;
	if (r.eva.includes(q)) return 2;
	if (r.primaryText.includes(q)) return 3;
	if (r.secondaryText.includes(q)) return 4;
	return -1;
}

/**
 * Whether a record passes one facet group's filter.
 * @param {BrowserRecord} r @param {BrowserFilters} f @param {FacetGroup} g
 */
function passes(r, f, g) {
	switch (g) {
		case 'kind':   return !f.kind || r.kind === f.kind;
		case 'status': return !f.status || r.status === f.status;
		case 'stars':  return f.stars.size === 0 || f.stars.has(r.stars);
		case 'corpus': return !f.corpus || r.corpus === f.corpus;
		case 'layer':  return !f.layer || r.layer === f.layer;
		case 'prefix': return !f.prefix || r.prefixes.includes(f.prefix);
		case 'suffix': return !f.suffix || r.suffixes.includes(f.suffix);
		case 'rules':  return f.rules.size === 0 || r.rules.some((id) => f.rules.has(id));
		case 'flags':
			for (const flag of f.flags) if (!r.flags.includes(flag)) return false;
			return true;
	}
}

/**
 * The values a record contributes to a facet group's counts.
 * @param {BrowserRecord} r @param {FacetGroup} g
 * @returns {(string | number)[]}
 */
function facetValues(r, g) {
	switch (g) {
		case 'kind':   return [r.kind];
		case 'status': return [r.status];
		case 'stars':  return [r.stars];
		case 'corpus': return r.corpus ? [r.corpus] : [];
		case 'layer':  return r.layer ? [r.layer] : [];
		case 'prefix': return r.prefixes;
		case 'suffix': return r.suffixes;
		case 'rules':  return r.rules;
		case 'flags':  return r.flags;
	}
}

/**
 * Filters, ranks and sorts the lexicon in one pass, and computes facet counts
 * along the way: each group's counts reflect every *other* active filter, so
 * a count always says how many results picking that value would give.
 *
 * @param {BrowserFilters} f
 * @param {{ col: SortCol, dir: 1 | -1 }} sort
 * @returns {{ rows: BrowserRecord[], counts: FacetCounts }}
 */
export function queryLexicon(f, sort) {
	const q = normalize(f.query.trim());
	const counts = /** @type {FacetCounts} */ (Object.fromEntries(GROUPS.map((g) => [g, new Map()])));
	/** @type {{ r: BrowserRecord, rank: number }[]} */
	const hits = [];

	for (const r of RECORDS) {
		const rank = searchRank(r, q);
		if (rank < 0) continue;

		/** @type {FacetGroup | null} */
		let failed = null;
		let failures = 0;
		for (const g of GROUPS) {
			if (!passes(r, f, g)) {
				failed = g;
				if (++failures > 1) break;
			}
		}
		if (failures > 1) continue;

		for (const g of failed ? [failed] : GROUPS) {
			const map = counts[g];
			for (const v of facetValues(r, g)) map.set(v, (map.get(v) ?? 0) + 1);
		}
		if (!failed) hits.push({ r, rank });
	}

	const { col, dir } = sort;
	/** @param {BrowserRecord} x @param {BrowserRecord} y @param {number} rx @param {number} ry */
	const compare = (x, y, rx, ry) => {
		switch (col) {
			case 'de':     return String(x.entry.de ?? '').localeCompare(String(y.entry.de ?? ''), 'de');
			case 'stars':  return x.stars - y.stars;
			case 'folios': return x.folios - y.folios;
			case 'eva':    return x.eva.localeCompare(y.eva);
			default:       return rx - ry;
		}
	};
	hits.sort((a, b) => compare(a.r, b.r, a.rank, b.rank) * (col ? dir : 1) || a.r.eva.localeCompare(b.r.eva));

	return { rows: hits.map((h) => h.r), counts };
}

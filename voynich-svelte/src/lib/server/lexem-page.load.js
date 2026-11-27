import { LEXICON } from '$lib/components/sections/archive/model.js';
import { error } from '@sveltejs/kit';
import { TESTED } from '$lib/components/sections/validierung/backtest.data.js';
import { runChecks } from '$lib/components/sections/validierung/backtest.runner.js';
import { LEXICON_ALIASES } from '$lib/components/sections/lexicon/lexicon.data.js';
import { WORD_INDEX, PARAGRAPH_POOL } from '$lib/token-index.js';
import { NEIGHBOR_INDEX, getFullEvidenceFolios } from '$lib/components/sections/lexicon/lexicon.meta.js';
import { lexLookup } from '$lib/lexicon-lookup.js';
import { getDefaultSegmentationResult } from '$lib/components/sections/validierung/segmentation.cache.js';
import { getDefaultGrammarComparison } from '$lib/components/sections/archive/segmentation-grammar.js';
import { linkFor } from '$lib/i18n/link.js';
import { t } from '$lib/i18n/messages.js';
import { archivedFolioPath } from '$lib/eva-utils.js';

/**
 * Lexicon entry page loader, shared by /lexicon/[lexem] and /de/lexikon/[lexem]
 * (both route files re-export `load`).
 */

/** Prev/next walk the lexicon alphabetically, not in data-file order. */
const ALPHABETICAL = [...LEXICON].sort((a, b) => a.eva.localeCompare(b.eva));

/** @typedef {{ eva: string, de: string, heb: string }} FamilyMember */

/** @type {Map<string, any>} */
const BY_EVA = new Map(LEXICON.map(e => [e.eva, e]));

/**
 * Base entries an entry is built on, read off its morphological analysis
 * ("d- + qo- + k- + chol + -dy" → chol): parts that are neither prefixes (x-)
 * nor suffixes (-x), resolved through the lexicon and its aliases.
 * @param {any} entry
 * @returns {string[]}
 */
function basesOf(entry) {
	return [...new Set(String(entry.morph ?? '').split('+')
		.map(p => p.trim())
		.filter(p => p && !p.endsWith('-') && !p.startsWith('-'))
		.map(p => (BY_EVA.has(p) ? p : LEXICON_ALIASES[p] ?? null))
		.filter(b => b && b !== entry.eva))];
}

/** eva → its bases, and base → entries built on it (computed once per server start). */
const BASES = new Map(LEXICON.map(e => [e.eva, basesOf(e)]));
/** @type {Map<string, string[]>} */
const DERIVED_FROM = new Map();
for (const [eva, bases] of BASES) {
	for (const b of bases) {
		if (!DERIVED_FROM.has(b)) DERIVED_FROM.set(b, []);
		/** @type {string[]} */ (DERIVED_FROM.get(b)).push(eva);
	}
}

const SIBLING_LIMIT = 24;

/** @param {string} eva @returns {FamilyMember} */
function member(eva) {
	const e = BY_EVA.get(eva);
	return { eva, de: e?.de ?? '', heb: e?.heb ?? '' };
}

/**
 * Word family from the morphological analyses: bases, derived forms, entries
 * sharing a base, and entries whose `relatedTo` points here.
 * @param {any} entry
 */
function familyInfo(entry) {
	const bases = BASES.get(entry.eva) ?? [];
	const derived = DERIVED_FROM.get(entry.eva) ?? [];
	const exclude = new Set([entry.eva, ...bases, ...derived]);
	const siblings = [...new Set(bases.flatMap(b => DERIVED_FROM.get(b) ?? []))].filter(e => !exclude.has(e));
	const variants = LEXICON.filter(e => e.relatedTo?.eva === entry.eva && e.eva !== entry.eva)
		.map(e => ({ ...member(e.eva), type: e.relatedTo.type }));
	if (!bases.length && !derived.length && !siblings.length && !variants.length) return null;
	return {
		bases: bases.map(member),
		derived: derived.sort((a, b) => a.localeCompare(b)).map(member),
		siblings: siblings.sort((a, b) => a.localeCompare(b)).slice(0, SIBLING_LIMIT).map(member),
		siblingTotal: siblings.length,
		variants,
	};
}

const CONCORDANCE_LIMIT = 300;
const CONTEXT_WORDS = 5;

/**
 * Keyword-in-context lines from the consensus transcription (PARAGRAPH_POOL, one
 * entry per line locus, corpus order). Capped, and without per-row links (the
 * page builds them), to keep the payload small.
 * @param {string} eva
 */
function concordanceInfo(eva) {
	/** @type {{ folio: string, locus: string, left: string, right: string }[]} */
	const rows = [];
	let total = 0;
	for (const { folio, para, words } of PARAGRAPH_POOL) {
		for (let i = 0; i < words.length; i++) {
			if (words[i] !== eva) continue;
			total++;
			if (rows.length >= CONCORDANCE_LIMIT) continue;
			rows.push({
				folio,
				locus: para,
				left: words.slice(Math.max(0, i - CONTEXT_WORDS), i).join(' '),
				right: words.slice(i + 1, i + 1 + CONTEXT_WORDS).join(' '),
			});
		}
	}
	return total ? { total, rows } : null;
}

/**
 * @param {string} eva
 */
function segmentationInfo(eva) {
	const { clusters } = getDefaultSegmentationResult();
	const comparison = getDefaultGrammarComparison();

	/** @param {import('$lib/components/sections/validierung/segmentation.utils.js').AffixCandidate[]} list */
	const findForm = (list) => list.find(c => c.form === eva) ?? null;

	const confirmedPrefix = findForm(comparison.confirmedPrefixes);
	const novelPrefix = findForm(comparison.novelPrefixes);
	const confirmedSuffix = findForm(comparison.confirmedSuffixes);
	const novelSuffix = findForm(comparison.novelSuffixes);

	const asPrefix = confirmedPrefix ?? novelPrefix;
	const asSuffix = confirmedSuffix ?? novelSuffix;
	const cluster = clusters.find(c => c.stems.includes(eva)) ?? null;

	if (!asPrefix && !asSuffix && !cluster) return null;

	return {
		asPrefix: asPrefix ? { branchingFactor: asPrefix.branchingFactor, support: asPrefix.support, confirmed: !!confirmedPrefix } : null,
		asSuffix: asSuffix ? { branchingFactor: asSuffix.branchingFactor, support: asSuffix.support, confirmed: !!confirmedSuffix } : null,
		stemCluster: cluster ? {
			stems: cluster.stems,
			sharedPrefixes: cluster.sharedPrefixes,
			sharedSuffixes: cluster.sharedSuffixes,
			totalSupport: cluster.totalSupport,
		} : null,
	};
}

/** @param {string} eva */
function backtestInfo(eva) {
	const tested = TESTED.find((/** @type {{ pred: string }} */ t) => t.pred === eva);
	if (!tested) return null;
	const checkResults = runChecks(tested.checks);
	const checks = tested.checks?.map((c, i) => ({
		...c,
		pass: checkResults[i]?.pass ?? null,
		message: checkResults[i]?.message ?? '',
	})) ?? null;
	return {
		type: tested.type,
		heb: tested.heb,
		context: tested.context ?? null,
		result: tested.result ?? null,
		checks,
		pass: checks?.length ? checks.every(c => c.pass) : null,
	};
}

/** @param {import('@sveltejs/kit').ServerLoadEvent<{ lexem: string }>} event */
export function load({ params, locals }) {
	const { lexem } = params;
	const locale = locals.locale;
	const idx = ALPHABETICAL.findIndex(e => e.eva === lexem);

	if (idx === -1) {
		error(404, t(locale, 'lexPage.notFoundId', { eva: lexem }));
	}

	const entry = ALPHABETICAL[idx];
	const prev = idx > 0 ? ALPHABETICAL[idx - 1] : null;
	const next = idx < ALPHABETICAL.length - 1 ? ALPHABETICAL[idx + 1] : null;

	// anchorFolio reads like "f1r P3.16 (…)"; only the folio id is linkable.
	const anchorFolioId = String(entry.anchorFolio ?? '').split(/\s/)[0];
	const anchorFolio = anchorFolioId
		? { id: anchorFolioId, href: linkFor(locale, archivedFolioPath(anchorFolioId)) }
		: null;

	const frequency = WORD_INDEX[lexem] ?? null;
	const segmentation = segmentationInfo(lexem);
	const backtest = backtestInfo(lexem);
	const evidenceFolios = getFullEvidenceFolios(lexem);
	const family = familyInfo(entry);
	const concordance = concordanceInfo(lexem);

	/** @type {{ left: { word: string, count: number, href: ?string }[], right: { word: string, count: number, href: ?string }[] } | null} */
	const neighbors = (() => {
		const raw = NEIGHBOR_INDEX[lexem];
		if (!raw) return null;
		const sortByCount = (/** @type {[string, number][]} */ entries) =>
			entries.sort((a, b) => b[1] - a[1]).slice(0, 8).map(([word, count]) => {
				const target = lexLookup(word);
				return { word, count, href: target ? linkFor(locale, '/lexicon/' + target.eva) : null };
			});
		return {
			left: sortByCount(Object.entries(raw.left)),
			right: sortByCount(Object.entries(raw.right)),
		};
	})();

	return {
		entry,
		anchorFolio,
		prev: prev ? { href: linkFor(locale, '/lexicon/' + prev.eva), label: prev.eva, subtitle: prev.de } : null,
		next: next ? { href: linkFor(locale, '/lexicon/' + next.eva), label: next.eva, subtitle: next.de } : null,
		position: { index: idx, total: ALPHABETICAL.length },
		frequency,
		segmentation,
		backtest,
		neighbors,
		evidenceFolios,
		family,
		concordance,
	};
}

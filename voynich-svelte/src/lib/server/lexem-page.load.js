import { LEXICON } from '$lib/index.js';
import { error } from '@sveltejs/kit';
import { TESTED } from '$lib/components/sections/validierung/backtest.data.js';
import { runChecks } from '$lib/components/sections/validierung/backtest.runner.js';
import { LEXICON_ALIASES } from '$lib/components/sections/lexicon/lexicon.data.js';
import { WORD_INDEX, NEIGHBOR_INDEX, getFullEvidenceFolios } from '$lib/components/sections/lexicon/lexicon.meta.js';
import { lexLookup } from '$lib/lexicon-lookup.js';
import { getDefaultSegmentationResult } from '$lib/components/sections/validierung/segmentation.cache.js';
import { linkFor } from '$lib/i18n/link.js';
import { t } from '$lib/i18n/messages.js';
import { folioSlug } from '$lib/eva-utils.js';

/**
 * Lexicon entry page loader, shared by /lexicon/[lexem] and /de/lexikon/[lexem]
 * (both route files re-export `load`).
 */

/** Prev/next walk the lexicon alphabetically, not in data-file order. */
const ALPHABETICAL = [...LEXICON].sort((a, b) => a.eva.localeCompare(b.eva));

/**
 * @typedef {{ eva: string, type: string, de: string, morph?: ?string }} NetEntry
 */

/**
 * @param {string} eva
 */
function segmentationInfo(eva) {
	const { comparison, clusters } = getDefaultSegmentationResult();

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

/** @param {string} eva */
function aliasInfo(eva) {
	const aliasFor = LEXICON_ALIASES[eva] ?? null;
	const aliases = Object.entries(LEXICON_ALIASES).filter(([, target]) => target === eva).map(([alias]) => alias);
	if (!aliasFor && !aliases.length) return null;
	return { aliasFor, aliases };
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
		? { id: anchorFolioId, href: linkFor(locale, '/folio/' + folioSlug(anchorFolioId)) }
		: null;

	const frequency = WORD_INDEX[lexem] ?? null;
	const segmentation = segmentationInfo(lexem);
	const backtest = backtestInfo(lexem);
	const alias = aliasInfo(lexem);
	const evidenceFolios = getFullEvidenceFolios(lexem);

	/** @type {NetEntry[]} */
	const outgoing = entry.relatedTo
		? entry.relatedTo.eva.split('+')
			.map((/** @type {string} */ part) => part.trim())
			.flatMap((/** @type {string} */ eva) => {
				const target = LEXICON.find(e => e.eva === eva);
				return target ? [{ eva, type: entry.relatedTo.type, de: target.de, morph: target.morph ?? null }] : [];
			})
		: [];

	/** @type {NetEntry[]} */
	const incoming = LEXICON.filter(
		e => e.relatedTo?.eva === entry.eva && e.eva !== entry.eva
	).map(e => ({
		eva: e.eva,
		type: e.relatedTo.type,
		de: e.de,
		morph: e.morph ?? null,
	}));

	const firstSet = new Set();
	outgoing.forEach(e => firstSet.add(e.eva));
	incoming.forEach(e => firstSet.add(e.eva));

	const lexiconMap = /** @type {Record<string, any>} */ ({});
	LEXICON.forEach(e => { lexiconMap[e.eva] = e; });

	/** @type {{ eva: string, de: string }[]} */
	const secondDegree = [];
	const seen = new Set([entry.eva]);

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
	firstSet.forEach(eva => seen.add(eva));

	for (const eva of firstSet) {
		const rel = lexiconMap[eva];
		if (!rel) continue;
		if (rel.relatedTo && !seen.has(rel.relatedTo.eva)) {
			seen.add(rel.relatedTo.eva);
			const t = lexiconMap[rel.relatedTo.eva];
			secondDegree.push({ eva: rel.relatedTo.eva, de: t?.de ?? '' });
		}
		for (const e of LEXICON) {
			if (e.relatedTo?.eva === eva && !seen.has(e.eva)) {
				seen.add(e.eva);
				secondDegree.push({ eva: e.eva, de: e.de });
			}
		}
	}

	return {
		entry,
		anchorFolio,
		prev: prev ? { href: linkFor(locale, '/lexicon/' + prev.eva), label: prev.eva, subtitle: prev.de } : null,
		next: next ? { href: linkFor(locale, '/lexicon/' + next.eva), label: next.eva, subtitle: next.de } : null,
		outgoing,
		incoming,
		secondDegree,
		frequency,
		segmentation,
		backtest,
		alias,
		neighbors,
		evidenceFolios,
	};
}

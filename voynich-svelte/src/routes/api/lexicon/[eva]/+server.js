import { json } from '@sveltejs/kit';
import { LEXICON, RULES } from '$lib/components/sections/archive/model.js';
import { TESTED } from '$lib/components/sections/validierung/backtest.data.js';
import { runChecks } from '$lib/components/sections/validierung/backtest.runner.js';
import { LEXICON_ALIASES } from '$lib/components/sections/lexicon/lexicon.data.js';
import { WORD_INDEX } from '$lib/token-index.js';
import { NEIGHBOR_INDEX } from '$lib/components/sections/lexicon/lexicon.meta.js';
import { getDefaultSegmentationResult } from '$lib/components/sections/validierung/segmentation.cache.js';
import { getDefaultGrammarComparison } from '$lib/components/sections/archive/segmentation-grammar.js';
import { version } from '../../../../../package.json';

/**
 * Everything the default-params segmentation snapshot (segmentation.cache.js) says
 * about this specific eva: its role as an affix candidate (if short enough to be
 * one) and/or its membership in a stem cluster. Returns null when the word doesn't
 * show up in either — most entries won't, since segmentation candidates are capped
 * to statistically salient forms.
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
	const checks = runChecks(tested.checks);
	return {
		type: tested.type,
		heb: tested.heb,
		context: tested.context ?? null,
		result: tested.result ?? null,
		checks: checks.length ? checks : null,
		pass: checks.length ? checks.every(c => c.pass) : null,
	};
}

/** @param {string} eva */
function aliasInfo(eva) {
	const aliasFor = LEXICON_ALIASES[eva] ?? null;
	const aliases = Object.entries(LEXICON_ALIASES).filter(([, target]) => target === eva).map(([alias]) => alias);
	if (!aliasFor && !aliases.length) return null;
	return { aliasFor, aliases };
}

export function GET({ params }) {
	const eva = params.eva.toLowerCase();
	const entry = LEXICON.find((/** @type {{ eva: string }} */ e) => e.eva === eva);
	if (!entry) {
		return json({ error: 'not found' }, { status: 404, headers: { 'Access-Control-Allow-Origin': '*' } });
	}

	// Everything else in the compiled state that references this eva: token
	// frequency/boundary stats, segmentation's statistical view of it, grammar
	// rules whose diagnostic tokens cite it, a matching backtest prediction (run
	// live, not just stored), and alias relationships.
	const citingRules = RULES.filter((/** @type {{ tokens?: string[] }} */ r) => r.tokens?.includes(eva)).map((/** @type {{ id: string }} */ r) => r.id);

	const neighbors = (() => {
		const raw = NEIGHBOR_INDEX[eva];
		if (!raw) return null;
		const sortByCount = (/** @type {[string, number][]} */ entries) =>
			entries.sort((a, b) => b[1] - a[1]).slice(0, 8).map(([word, count]) => ({ word, count }));
		return {
			left: sortByCount(Object.entries(raw.left)),
			right: sortByCount(Object.entries(raw.right)),
		};
	})();

	return json({
		version,
		data: entry,
		frequency: WORD_INDEX[eva] ?? null,
		segmentation: segmentationInfo(eva),
		citingRules: citingRules.length ? citingRules : null,
		backtest: backtestInfo(eva),
		alias: aliasInfo(eva),
		neighbors,
	}, {
		headers: { 'Access-Control-Allow-Origin': '*' },
	});
}

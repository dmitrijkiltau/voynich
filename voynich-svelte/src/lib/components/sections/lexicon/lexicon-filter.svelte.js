import { SvelteSet } from 'svelte/reactivity';

/**
 * Lexicon browser state. Module-level on purpose: filters, sort and the
 * selected entry survive navigating to an entry page and back.
 *
 * @typedef {import('./lexicon-browser.utils.js').EntryKind} EntryKind
 * @typedef {import('./lexicon-browser.utils.js').EntryStatus} EntryStatus
 * @typedef {import('./lexicon-browser.utils.js').EntryFlag} EntryFlag
 * @typedef {import('./lexicon-browser.utils.js').SortCol} SortCol
 */

let query = $state('');
let kind = $state(/** @type {'' | EntryKind} */ (''));
let status = $state(/** @type {'' | EntryStatus} */ (''));
let corpus = $state('');
let layer = $state('');
let prefix = $state('');
let suffix = $state('');
const stars = /** @type {SvelteSet<number>} */ (new SvelteSet());
const rules = /** @type {SvelteSet<string>} */ (new SvelteSet());
const flags = /** @type {SvelteSet<EntryFlag>} */ (new SvelteSet());
let sort = $state(/** @type {{ col: SortCol, dir: 1 | -1 }} */ ({ col: '', dir: 1 }));
let selected = $state('');

function clearAll() {
	query = '';
	kind = '';
	status = '';
	corpus = '';
	layer = '';
	prefix = '';
	suffix = '';
	stars.clear();
	rules.clear();
	flags.clear();
}

/**
 * Snapshot of the filters in the shape queryLexicon() expects. Shared by the
 * browser and the entry page, which steps through the same result list.
 * @returns {import('./lexicon-browser.utils.js').BrowserFilters}
 */
function currentFilters() {
	return { query, kind, status, stars, corpus, layer, prefix, suffix, rules, flags };
}

/** Number of active filters (search included), for the "clear" affordance. */
function activeCount() {
	return [query.trim(), kind, status, corpus, layer, prefix, suffix].filter(Boolean).length
		+ stars.size + rules.size + flags.size;
}

export const lexiconFilter = {
	get query() { return query; },
	set query(v) { query = v; },
	get kind() { return kind; },
	set kind(v) { kind = v; },
	get status() { return status; },
	set status(v) { status = v; },
	get corpus() { return corpus; },
	set corpus(v) { corpus = v; },
	get layer() { return layer; },
	set layer(v) { layer = v; },
	get prefix() { return prefix; },
	set prefix(v) { prefix = v; },
	get suffix() { return suffix; },
	set suffix(v) { suffix = v; },
	get stars() { return stars; },
	get rules() { return rules; },
	get flags() { return flags; },
	get sort() { return sort; },
	set sort(v) { sort = v; },
	get selected() { return selected; },
	set selected(v) { selected = v; },
	clearAll,
	activeCount,
	currentFilters,
};

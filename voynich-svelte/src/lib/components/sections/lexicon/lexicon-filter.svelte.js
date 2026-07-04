import { SvelteSet } from 'svelte/reactivity';

let searchText = $state('');
let filter = $state('');
let filterSfxChip = $state('');
let filterLayer = $state('');
let filterRulesSet = $state.raw(/** @type {SvelteSet<string>} */ (new SvelteSet()));
let filterStarsSet = $state.raw(/** @type {SvelteSet<number>} */ (new SvelteSet()));
let filterCorpus = $state(/** @type {'A' | 'B' | 'AB' | ''} */ (''));

function clearAll() {
	searchText = '';
	filter = '';
	filterSfxChip = '';
	filterLayer = '';
	filterRulesSet.clear();
	filterStarsSet.clear();
	filterCorpus = '';
}

export const lexiconFilter = {
	get searchText() { return searchText; },
	set searchText(v) { searchText = v; },
	get filter() { return filter; },
	set filter(v) { filter = v; },
	get filterSfxChip() { return filterSfxChip; },
	set filterSfxChip(v) { filterSfxChip = v; },
	get filterLayer() { return filterLayer; },
	set filterLayer(v) { filterLayer = v; },
	get filterRulesSet() { return filterRulesSet; },
	set filterRulesSet(v) { filterRulesSet = v; },
	get filterStarsSet() { return filterStarsSet; },
	set filterStarsSet(v) { filterStarsSet = v; },
	get filterCorpus() { return filterCorpus; },
	set filterCorpus(v) { filterCorpus = v; },
	clearAll,
};

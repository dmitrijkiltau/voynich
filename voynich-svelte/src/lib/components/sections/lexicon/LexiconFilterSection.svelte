<script>
	import { STEM_WORDS, LEXICON_DERIVED } from '$lib';
	import { getLexiconRules } from './lexicon.data.js';
	import { LEXICON_CONTENT as C } from './lexicon.content.js';
	import { SvelteSet } from 'svelte/reactivity';
	import Chip from '$lib/components/Chip.svelte';
	import ChipsSection from '$lib/components/ChipsSection.svelte';
	import Button from '$lib/components/Button.svelte';
	import { GRAMMAR_PREFIXES_DISPLAY as GRAMMAR_PREFIXES, GRAMMAR_SUFFIXES } from '$lib/components/sections/grammar/grammar.data.js';

	let {
		searchText = $bindable(''),
		filter = $bindable(''),
		filterSfxChip = $bindable(''),
		filterLayer = $bindable(''),
		filterRulesSet = $bindable(),
		filterStarsSet = $bindable(),
		filterCorpus = $bindable(''),
	} = $props();

	const ALL_ENTRIES = /** @type {any[]} */ ([...STEM_WORDS, ...LEXICON_DERIVED]);
	const LAYERS = [...new Set(STEM_WORDS.map((/** @type {any} */ e) => e.layer).filter(Boolean))].sort();
	const ALL_RULES = [...new Set(ALL_ENTRIES.flatMap((/** @type {any} */ e) => getLexiconRules(e)))]
		.sort((a, b) => parseInt(a.replace(/\D/g, ''), 10) - parseInt(b.replace(/\D/g, ''), 10));
	const CORPUS_TYPES = /** @type {('A' | 'B' | 'AB')[]} */ (['A', 'B', 'AB']);

	const hasActiveFilter = $derived(!!(searchText.trim() || filter || filterSfxChip || filterLayer || (filterRulesSet && filterRulesSet.size > 0) || (filterStarsSet && filterStarsSet.size > 0) || filterCorpus));

	function clearAll() { searchText = ''; filter = ''; filterSfxChip = ''; filterLayer = ''; if (filterRulesSet) filterRulesSet.clear(); if (filterStarsSet) filterStarsSet.clear(); filterCorpus = ''; }
</script>

<section class="section" id="lexicon-filter">
	<h2>{C.title(ALL_ENTRIES.length.toString())}</h2>
	<p>{C.intro}</p>

	<div class="lex-filter-bar hidden-print">
		<div class="filter-row">
			<label class="lbl-xs filter-label" for="lex-search">{C.filter.searchLabel}</label>
			<input
				id="lex-search"
				type="search"
				class="filter-input"
				bind:value={searchText}
				placeholder={C.filter.searchPlaceholder}
			/>
			{#if hasActiveFilter}
				<button type="button" class="filter-clear" onclick={clearAll} title={C.filter.clearAll}>✕</button>
			{/if}
		</div>

		<div class="filter-chips">
			<ChipsSection label={C.filter.prefix}>
				{#each GRAMMAR_PREFIXES as pfx ('pfx-' + pfx.eva)}
					<Button mono active={filter === pfx.eva} title={pfx.fn}
						onclick={() => { filter = filter === pfx.eva ? '' : pfx.eva; }}>{pfx.eva}</Button>
				{/each}
			</ChipsSection>

			<ChipsSection label={C.filter.suffix}>
				{#each GRAMMAR_SUFFIXES as sfx ('sfx-' + sfx.eva)}
					<Button mono active={filterSfxChip === sfx.eva} title={sfx.fn}
						onclick={() => { filterSfxChip = filterSfxChip === sfx.eva ? '' : sfx.eva; }}>{sfx.eva}</Button>
				{/each}
			</ChipsSection>

			<div class="filter-field">
				<label class="lbl-2xs" for="lex-layer">{C.filter.layer}</label>
				<select id="lex-layer" class="filter-select" bind:value={filterLayer}>
					<option value="">{C.filter.layerAll}</option>
					{#each LAYERS as layer (layer)}
						<option value={layer}>{layer}</option>
					{/each}
				</select>
			</div>

			<ChipsSection label={C.filter.rules}>
				{#each ALL_RULES as rule (rule)}
					<Button mono active={filterRulesSet?.has(rule)}
						onclick={() => { if (filterRulesSet) filterRulesSet.has(rule) ? filterRulesSet.delete(rule) : filterRulesSet.add(rule); }}>{rule}</Button>
				{/each}
			</ChipsSection>

			<ChipsSection label={C.filter.starsMin}>
				{#each [1, 2, 3, 4, 5] as s (s)}
					<Button mono active={filterStarsSet?.has(s)}
						onclick={() => { if (filterStarsSet) filterStarsSet.has(s) ? filterStarsSet.delete(s) : filterStarsSet.add(s); }}>{'★'.repeat(s)}</Button>
				{/each}
			</ChipsSection>

			<ChipsSection label={C.filter.corpus}>
				{#each CORPUS_TYPES as ct (ct)}
					<Button
						variant={ct === 'A' ? 'blue' : ct === 'B' ? 'green' : 'gold'}
						mono
						active={filterCorpus === ct}
						onclick={() => { filterCorpus = filterCorpus === ct ? '' : ct; }}>{ct}</Button>
				{/each}
			</ChipsSection>
		</div>
	</div>
</section>

<style>
	#lexicon-filter {
		container-type: inline-size;
	}

	.lex-filter-bar {
		display: flex;
		flex-direction: column;
		gap: .6rem;
		padding: .8rem 1rem;
		margin-bottom: 1.2rem;
		border: 1px solid var(--parch-dk);
		background: var(--parch-d);
	}

	.filter-row {
		display: flex;
		align-items: center;
		gap: .45rem;
	}

	.filter-label {
		white-space: nowrap;
		flex-shrink: 0;
	}

	.filter-input {
		flex: 1;
		min-width: 0;
		padding: .32rem .6rem;
		font-size: var(--text-sm);
		font-family: var(--font-mono);
		border: 1px solid var(--border);
		background: var(--parch);
		color: var(--ink);
		outline: none;
		transition: border-color var(--t-norm), box-shadow var(--t-norm);

		&:focus {
			border-color: var(--red);
			box-shadow: 0 0 0 2px color-mix(in srgb, var(--red) 20%, transparent);
		}

		&::-webkit-search-cancel-button { cursor: pointer; }
	}

	.filter-clear {
		flex-shrink: 0;
		padding: .28rem .45rem;
		font-family: var(--font-smallcaps);
		font-size: var(--text-2xs);
		letter-spacing: .08em;
		text-transform: uppercase;
		color: var(--ink-f);
		border: 1px solid var(--parch-dk);
		background: transparent;
		cursor: pointer;
		white-space: nowrap;
		transition: all var(--t-fast);

		&:hover {
			color: var(--red);
			border-color: var(--red);
		}
	}

	.filter-chips {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: .5rem 1rem;
	}

	.filter-field {
		display: flex;
		flex-direction: column;
		gap: .2rem;
	}

	.filter-select {
		padding: .25rem .45rem;
		font-size: var(--text-xs);
		font-family: var(--font-serif);
		border: 1px solid var(--border);
		background: var(--parch);
		color: var(--ink);
		outline: none;
		cursor: pointer;

		&:focus {
			border-color: var(--red);
			box-shadow: 0 0 0 2px color-mix(in srgb, var(--red) 20%, transparent);
		}
	}

	@media print {
		.lex-filter-bar { display: none !important; }
	}
</style>

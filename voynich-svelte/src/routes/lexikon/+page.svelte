<script>
	import { STATS, STEM_WORDS, LEXICON_DERIVED } from '$lib';
	import PageShell from '$lib/components/PageShell.svelte';
	import LexiconSection from '$lib/components/sections/lexicon/LexiconSection.svelte';
	import Button from '$lib/components/Button.svelte';
	import ChipsSection from '$lib/components/ChipsSection.svelte';
	import { evaBar } from '$lib/eva-bar.svelte.js';
	import { getLexiconRules } from '$lib/components/sections/lexicon/lexicon.data.js';
	import { GRAMMAR_PREFIXES, GRAMMAR_SUFFIXES } from '$lib/components/sections/grammar/grammar.data.js';
	import { LEXICON_CONTENT as C } from '$lib/components/sections/lexicon/lexicon.content.js';
	import { SvelteSet } from 'svelte/reactivity';

	let activeSection = $state('lexicon');
	let menuOpen      = $state(false);
	let lexiconFilter = $state('');

	// ── Filter state (lifted from LexiconSection) ──
	let searchText      = $state('');
	let filterLayer     = $state('');
	let filterSfxChip   = $state('');
	let filterRulesSet  = $state.raw(new SvelteSet(/** @type {string[]} */ ([])));
	let filterStarsSet  = $state.raw(new SvelteSet(/** @type {number[]} */ ([])));
	let filterCorpus    = $state(/** @type {'A' | 'B' | 'AB' | ''} */ (''));

	const LAYERS = [...new Set(STEM_WORDS.map((/** @type {any} */ e) => e.layer).filter(Boolean))].sort();

	const ALL_ENTRIES = /** @type {any[]} */ ([...STEM_WORDS, ...LEXICON_DERIVED]);
	const ALL_RULES = [...new Set(ALL_ENTRIES.flatMap((e) => getLexiconRules(e)))]
		.sort((a, b) => parseInt(a.replace(/\D/g, ''), 10) - parseInt(b.replace(/\D/g, ''), 10));

	const CORPUS_TYPES = /** @type {('A' | 'B' | 'AB')[]} */ (['A', 'B', 'AB']);

	const hasActiveFilter = $derived(!!(searchText.trim() || lexiconFilter || filterSfxChip || filterLayer || filterRulesSet.size > 0 || filterStarsSet.size > 0 || filterCorpus));

	/** @param {string} chipEva */
	function toggleChip(chipEva) { lexiconFilter = lexiconFilter === chipEva ? '' : chipEva; }
	/** @param {string} sfxEva */
	function toggleSfxChip(sfxEva) { filterSfxChip = filterSfxChip === sfxEva ? '' : sfxEva; }
	/** @param {string} rule */
	function toggleRule(rule) { filterRulesSet.has(rule) ? filterRulesSet.delete(rule) : filterRulesSet.add(rule); }
	/** @param {number} stars */
	function toggleStars(stars) { filterStarsSet.has(stars) ? filterStarsSet.delete(stars) : filterStarsSet.add(stars); }
	function clearAll() { searchText = ''; lexiconFilter = ''; filterSfxChip = ''; filterLayer = ''; filterRulesSet.clear(); filterStarsSet.clear(); filterCorpus = ''; }
</script>

<svelte:head>
	<title>Lexikon — Voynich Mapping {STATS.version}</title>
	<meta name="description" content="Vollständiges Lexikon des Voynich-Manuskripts mit hebräisch-aramäischen Einträgen, EVA-Transkription, Konfidenzstufen und morphologischer Analyse." />
</svelte:head>

<PageShell
	bind:activeSection
	bind:menuOpen
	stats={STATS}
	headerKicker="Voynich-Manuskript · Version {STATS.version}"
	headerTitle="Lexikon"
	headerSubtitle="{STATS.lexicon} bestätigte Einträge · Hebräisch-Aramäisch"
	footerSubtitle="Lexikon: {STATS.lexicon} Einträge · Grammatikregeln: {STATS.rules} · Rückwärtstest: {STATS.backtestFraction}"
>
	{#snippet sidebarChildren()}
		<div class="lex-sidebar-filter">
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

			<ChipsSection label={C.filter.prefix}>
				{#each GRAMMAR_PREFIXES as pfx ('pfx-' + pfx.eva)}
					<Button mono active={lexiconFilter === pfx.eva} title={pfx.fn}
						onclick={() => toggleChip(pfx.eva)}>{pfx.eva}</Button>
				{/each}
			</ChipsSection>

			<ChipsSection label={C.filter.suffix}>
				{#each GRAMMAR_SUFFIXES as sfx ('sfx-' + sfx.eva)}
					<Button mono active={filterSfxChip === sfx.eva} title={sfx.fn}
						onclick={() => toggleSfxChip(sfx.eva)}>{sfx.eva}</Button>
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
					<Button mono active={filterRulesSet.has(rule)}
						onclick={() => toggleRule(rule)}>{rule}</Button>
				{/each}
			</ChipsSection>

			<ChipsSection label={C.filter.starsMin}>
				{#each [1, 2, 3, 4, 5] as s (s)}
					<Button mono active={filterStarsSet.has(s)}
						onclick={() => toggleStars(s)}>{'★'.repeat(s)}</Button>
				{/each}
			</ChipsSection>

			<ChipsSection label={C.filter.corpus}>
				{#each CORPUS_TYPES as ct (ct)}
					<Button
						variant={ct === 'A' ? 'blue' : ct === 'B' ? 'green' : 'gold'}
						mono
						active={filterCorpus === ct}
						onclick={() => { filterCorpus = filterCorpus === ct ? '' : ct }}>{ct}</Button>
				{/each}
			</ChipsSection>
		</div>
	{/snippet}

	<LexiconSection
		onInsert={evaBar.insert}
		bind:filter={lexiconFilter}
		bind:searchText
		bind:filterLayer
		bind:filterSfxChip
		bind:filterRulesSet
		bind:filterStarsSet
		bind:filterCorpus
	/>
</PageShell>

<style>
	/* ── Sidebar filter styles ─────────────────────────── */
	.lex-sidebar-filter {
		display: flex;
		flex-direction: column;
		gap: .75rem;
		padding: .5rem .8rem .8rem;
		border-top: 1px solid var(--parch-dk);
	}

	.filter-row {
		display: flex;
		align-items: center;
		gap: .45rem;
	}

	.filter-label {
		white-space: nowrap;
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

	.filter-field {
		display: flex;
		flex-direction: column;
		gap: .28rem;
	}

	.filter-select {
		width: 100%;
		padding: .3rem .5rem;
		font-size: var(--text-sm);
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
</style>

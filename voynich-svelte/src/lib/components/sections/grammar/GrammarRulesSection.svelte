<script>
	import { RULES } from '$lib/components/sections/archive/model.js';
	import { MODEL_STATS } from '$lib/components/sections/archive/model-stats.js';
	import Button from '$lib/components/Button.svelte';
	import ChipsSection from '$lib/components/ChipsSection.svelte';
	import RuleCard from './RuleCard.svelte';
	import { grammarRulesContent } from './grammar-rules.content.js';
	import { CORPUS_CHIPS } from './grammar.meta.js';
	import { getLocale } from '$lib/i18n/locale.svelte.js';

	const C = $derived(grammarRulesContent(getLocale()));

	const STAR_OPTIONS = [...new Set(RULES.map(r => r.confidenceStars))].sort((a, b) => a - b);

	let filterCorpus = $state(/** @type {'' | 'A' | 'B' | 'AB'} */ (''));
	let filterStars  = $state(0);

	const filteredRules = $derived(RULES.filter(r => {
		if (filterCorpus && r.corpus !== filterCorpus) return false;
		if (filterStars  && r.confidenceStars !== filterStars) return false;
		return true;
	}));

	const hasFilter = $derived(!!(filterCorpus || filterStars));

	function clearFilters() { filterCorpus = ''; filterStars = 0; }
</script>

<section class="section" id="grammar-rules">
	<div class="section-inner wide">
		<h2>{C.title}</h2>

		<p>{@html C.introHtml(RULES.length, MODEL_STATS.validatedRules, RULES.filter(r => r.confidenceStars === 5).length)}</p>

		<div class="rules-filter hidden-print">
			<ChipsSection label="Korpus">
				{#each CORPUS_CHIPS as { corpus, variant } (corpus)}
					<Button {variant} active={filterCorpus === corpus} onclick={() => { filterCorpus = filterCorpus === corpus ? '' : corpus; }}>
						{corpus}
					</Button>
				{/each}
			</ChipsSection>
			<ChipsSection label="Konfidenz">
				{#each STAR_OPTIONS as s (s)}
					<Button active={filterStars === s} onclick={() => { filterStars = filterStars === s ? 0 : s; }}>
						{'★'.repeat(s)}{'☆'.repeat(5 - s)}
					</Button>
				{/each}
			</ChipsSection>
			{#if hasFilter}
				<div class="filter-meta">
					<span class="filter-count">{filteredRules.length} / {RULES.length}</span>
					<Button variant="ghost" size="icon" onclick={clearFilters}>✕</Button>
				</div>
			{/if}
		</div>

		<div class="rules-grid">
			{#each filteredRules as r (r.id)}
				<RuleCard rule={r} />
			{/each}
		</div>
	</div>
</section>

<style>
	#grammar-rules {
		container-type: inline-size;
	}

	.rules-filter {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: .5rem .9rem;
		margin-bottom: 1.1rem;
	}

	.filter-meta {
		display: flex;
		align-items: center;
		gap: .4rem;
		margin-left: auto;
	}

	.filter-count {
		font-size: var(--text-xs);
		color: var(--ink-f);
	}

	.rules-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
		gap: .7rem;
		align-items: start;
	}

	@media print {
		.rules-filter {
			display: none;
		}

		.rules-grid {
			grid-template-columns: repeat(2, 1fr);
			gap: .4rem;
		}
	}
</style>

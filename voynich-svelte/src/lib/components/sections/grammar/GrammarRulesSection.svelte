<script>
	import { STATS, RULES } from '$lib';
	import { toStars } from '$lib';
	import Box from '$lib/components/Box.svelte';
	import Button from '$lib/components/Button.svelte';
	import CardAccent from '$lib/components/CardAccent.svelte';
	import FolioButton from '$lib/components/FolioButton.svelte';
	import Chip from '$lib/components/Chip.svelte';
	import ChipsSection from '$lib/components/ChipsSection.svelte';
	import { GRAMMAR_RULES_CONTENT as C } from './grammar-rules.content.js';
	import { CORPUS_CHIPS, CITATION_LIMIT } from './grammar.meta.js';

	const STAR_OPTIONS = [...new Set(RULES.map(r => r.confidenceStars))].sort((a, b) => a - b);

	/** @type {Record<string, boolean>} */
	let expanded = $state({});

	let filterCorpus = $state(/** @type {'' | 'A' | 'B' | 'AB'} */ (''));
	let filterStars  = $state(0);

	const filteredRules = $derived(RULES.filter(r => {
		if (filterCorpus && r.corpus !== filterCorpus) return false;
		if (filterStars  && r.confidenceStars !== filterStars) return false;
		return true;
	}));

	const hasFilter = $derived(!!(filterCorpus || filterStars));

	function clearFilters() { filterCorpus = ''; filterStars = 0; }

	/**
	 * Parse the syntax string and replace semicolons outside of parentheses with line breaks.
	 * @param {string} syntax
	 * @returns {string}
	 */
	function parseSyntax(syntax) {
		let depth = 0;
		let result = '';
		for (let char of syntax) {
			if (char === '(') depth++;
			else if (char === ')') depth--;
			else if (char === ';' && depth === 0) {
				result += '<br>';
				continue;
			}
			result += char;
		}
		return result;
	}

	/**
	 * Group folio evidence by identical note text.
	 * When multiple folios share the same note, they are combined into one entry.
	 * @param {{ folio: string, note: string }[]} folioEvidence
	 * @returns {{ folios: string[], note: string }[]}
	 */
	function groupEvidence(folioEvidence) {
		/** @type {Map<string, string[]>} */
		const groups = new Map();
		for (const { folio, note } of folioEvidence) {
			const list = groups.get(note);
			if (list) list.push(folio);
			else groups.set(note, [folio]);
		}
		return [...groups.entries()].map(([note, folios]) => ({ folios, note }));
	}

	/** @param {string} id */
	function toggle(id) {
		expanded[id] = !expanded[id];
	}
</script>

<section class="section" id="grammar-rules">
	<h2>{C.title}</h2>

	<p>{@html C.introHtml(RULES.length, STATS.validatedRules, RULES.filter(r => r.confidenceStars === 5).length)}</p>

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
				<button type="button" class="filter-clear" onclick={clearFilters}>✕</button>
			</div>
		{/if}
	</div>

	<div class="rules-list">
		{#each filteredRules as r (r.id)}
			{@const grouped = groupEvidence(r.folioEvidence)}
			{@const manualNotes = r.notes ? [{ folios: [], note: r.notes }] : []}
			{@const allItems = [...grouped, ...manualNotes]}
			{@const isExpanded = !!expanded[r.id]}
			{@const hidden = isExpanded ? 0 : Math.max(0, allItems.length - CITATION_LIMIT)}
			{@const visibleItems = isExpanded ? allItems : allItems.slice(0, CITATION_LIMIT)}
			<div class="rule-card reveal" id="{r.id}">
				<div class="rule-conf">
					<span class={r.confidenceStars === 5 ? 'conf5' : 'conf'}>{toStars(r.confidenceStars)}</span>
				</div>
				<div class="rule-header">
					<Chip variant="red">{r.id}</Chip>
					{#if r.status === 'kandidat'}<Chip variant="gold">Kandidat</Chip>{/if}
					{#if r.corpus}<Chip corpus={r.corpus}>{r.corpus}</Chip>{/if}
					<span class="rule-focus">{@html r.focus}</span>
				</div>
				<div class="rule-body">
				<CardAccent title={C.columns.syntax} variant="gold" class="rule-section">
					<p>{@html parseSyntax(r.syntax)}</p>
				</CardAccent>
				{#if allItems.length > 0}
				<CardAccent title={`${C.columns.evidence} (${r.folioEvidence.length} ${r.folioEvidence.length === 1 ? 'Beleg' : 'Belege'}${r.folioEvidence.length > 0 ? `, ${r.folioEvidence.length} ${r.folioEvidence.length === 1 ? 'Folio' : 'Folios'}` : ''})`} variant="red" class="rule-section rule-section-full">
					<ul class="citation-list">
						{#each visibleItems as item, i (i)}
							<li class:li-grouped={item.folios.length > 1}>
								{#if item.folios.length > 1}
									<div class="citation-folios">
										{#each item.folios as folio (folio)}
											<FolioButton {folio} mono>{folio}</FolioButton>
										{/each}
									</div>
									<span>{@html item.note}</span>
								{:else if item.folios.length === 1}
									<FolioButton folio={item.folios[0]} mono>{item.folios[0]}</FolioButton>
									<span>{@html item.note}</span>
								{:else}
									<span>{@html item.note}</span>
								{/if}
							</li>
						{/each}
					</ul>
					{#if hidden > 0}
						<button class="expand-btn" onclick={() => toggle(r.id)}>
							{isExpanded ? '▲ weniger' : `+${hidden} weitere`}
						</button>
					{/if}
				</CardAccent>
				{/if}
				</div>
			</div>
		{/each}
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

	.filter-clear {
		all: unset;
		font-size: var(--text-xs);
		color: var(--ink-f);
		cursor: pointer;
		line-height: 1;
		padding: .15em .3em;

		&:hover { color: var(--ink); }
	}

	.rules-list {
		display: flex;
		flex-direction: column;
		gap: 1.2rem;
	}

	.rule-card {
		position: relative;
		border: 1px solid var(--border);
		padding: 1rem 1rem .85rem;
		break-inside: avoid;

		@media screen {
			background: var(--parch);
		}
	}

	.rule-conf {
		position: absolute;
		top: .85rem;
		right: .9rem;
		font-size: var(--text-sm);
	}

	.rule-header {
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		gap: .4rem .5rem;
		padding-right: 4rem;
		padding-bottom: .65rem;
		margin-bottom: .75rem;
		border-bottom: 1px solid var(--border);
	}

	.rule-focus {
		font-size: var(--text-base);
		font-weight: 600;
		line-height: 1.4;
	}

	.rule-body {
		display: flex;
		flex-wrap: wrap;
		gap: .6rem;

		& > :global(.rule-section) {
			flex: 1 1 280px;
		}
	}

	:global(.rule-section) {
		display: flex;
		flex-direction: column;
		gap: .25rem;
	}

	:global(.rule-section-full) {
		flex: 1 1 100%;
	}

	/* Citation list */
	.citation-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: .3rem;

		& span {
			font-family: var(--font-serif);
			font-size: var(--text-sm);
			line-height: 1.5;
			color: var(--ink);
		}

		& li {
			margin: 0;
			padding: 0;
			padding-left: .9rem;
			position: relative;
			display: flex;
			align-items: flex-start;
			gap: .35rem;

			&::before {
				content: '·';
				position: absolute;
				left: 0;
				color: var(--ink-f);
				font-weight: 700;
			}

			& :global(.btn) {
				flex-shrink: 0;
			}

			&.li-grouped {
				flex-direction: column;
				align-items: stretch;
				gap: .3rem;
			}
		}
	}

	.citation-folios {
		display: flex;
		flex-wrap: wrap;
		gap: .3rem;
	}

	.expand-btn {
		all: unset;
		display: inline-block;
		margin-top: .4rem;
		font-size: var(--text-xs, .7rem);
		color: var(--ink-f);
		cursor: pointer;
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.expand-btn:hover {
		color: var(--ink);
	}

	@media print {
		.rule-card {
			border: none;
			border-top: 1px solid var(--border);
			padding: .6rem 0;
			gap: .5rem;
		}

		.rule-conf {
			position: static;
			display: inline-block;
		}

		.rule-header {
			border-bottom: none;
			padding-bottom: .3rem;
			margin-bottom: .3rem;
		}

		.expand-btn {
			display: none;
		}
	}
</style>

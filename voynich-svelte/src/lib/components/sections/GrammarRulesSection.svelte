<script>
	import { STATS, RULES, RULES_CHANGELOG } from '$lib';
	import { getLexiconConfidence } from '$lib/lexicon-data.js';
	import Box from '$lib/components/Box.svelte';
	import Chip from '$lib/components/Chip.svelte';
	import ChipsSection from '$lib/components/ChipsSection.svelte';
	import { CONTENT } from '$lib/content.js';

	const C = CONTENT.grammarRules;
	const CITATION_LIMIT = 4;
	const FOLIO_DISPLAY_LIMIT = 15;

	/** @type {Record<string, boolean>} */
	let expanded = $state({});

	let filterCorpus = $state(/** @type {'' | 'A' | 'B' | 'AB'} */ (''));
	let filterStars  = $state(0);

	/** @type {{ corpus: 'A' | 'B' | 'AB', variant: 'blue' | 'green' | 'gold' }[]} */
	const CORPUS_CHIPS = [
		{ corpus: 'A',  variant: 'blue'  },
		{ corpus: 'B',  variant: 'green' },
		{ corpus: 'AB', variant: 'gold'  },
	];
	const STAR_OPTIONS = [...new Set(RULES.map(r => r.confidenceStars))].sort((a, b) => a - b);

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
	 * Split a semicolon-separated evidence string into discrete citation items.
	 * The convention in grammar-rules-data.js is to separate citations with ';'.
	 * @param {string} evidence
	 * @returns {string[]}
	 */
	function parseCitations(evidence) {
		return evidence.split(';').map(s => s.trim()).filter(Boolean);
	}

	/** @param {string} id */
	function toggle(id) {
		expanded[id] = !expanded[id];
	}
</script>

<section class="section" id="grammar-rules">
	<h2>{C.title}</h2>

	<p>{@html C.introHtml(RULES.length, STATS.validatedRules, RULES.filter(r => r.confidenceStars === 5).length)}</p>

	<div class="updates-box hidden-print">
		<Box variant="hl" title={C.changelogTitle}>
			<ul class="changelog">
				{#each RULES_CHANGELOG.slice().reverse() as entry, index (index)}
					<li><strong>{entry.version}</strong>: {@html entry.change}</li>
				{/each}
			</ul>
		</Box>
	</div>

	<div class="rules-filter hidden-print">
		<ChipsSection label="Korpus">
			{#each CORPUS_CHIPS as { corpus, variant } (corpus)}
				<Chip {variant} active={filterCorpus === corpus} onclick={() => { filterCorpus = filterCorpus === corpus ? '' : corpus; }}>
					{corpus}
				</Chip>
			{/each}
		</ChipsSection>
		<ChipsSection label="Konfidenz">
			{#each STAR_OPTIONS as s (s)}
				<Chip active={filterStars === s} onclick={() => { filterStars = filterStars === s ? 0 : s; }}>
					{'★'.repeat(s)}{'☆'.repeat(5 - s)}
				</Chip>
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
			{@const citations = parseCitations(r.evidence)}
			{@const isExpanded = !!expanded[r.id]}
			{@const hidden = Math.max(0, citations.length - CITATION_LIMIT)}
			<div class="rule-card" id="rule-{r.id}">
				<div class="rule-conf">
					<span class={r.confidenceStars === 5 ? 'conf5' : 'conf'}>{getLexiconConfidence(r.confidenceStars)}</span>
				</div>
				<div class="rule-header">
					<span class="rule-badge">{r.id}</span>
					{#if r.corpus}<span class="rule-corpus rule-corpus-{r.corpus}">{r.corpus}</span>{/if}
					<span class="rule-focus">{@html r.focus}</span>
				</div>
				<div class="rule-body">
					<div class="rule-section">
						<span class="section-label">{C.columns.syntax}</span>
						<div class="section-content syntax">{@html parseSyntax(r.syntax)}</div>
					</div>
					{#if r.folioIds?.length >= 2}
					<div class="rule-section rule-section-full">
						<span class="section-label">{C.columns.folios} ({r.folioCount})</span>
						<div class="section-content folios">
							{#each r.folioIds.slice(0, FOLIO_DISPLAY_LIMIT) as fid (fid)}
								<span class="folio-chip">{fid}</span>
							{/each}
							{#if r.folioCount > FOLIO_DISPLAY_LIMIT}
								<span class="folio-overflow">+{r.folioCount - FOLIO_DISPLAY_LIMIT} weitere</span>
							{/if}
						</div>
					</div>
					{/if}
					{#if citations.length > 0}
					<div class="rule-section">
						<span class="section-label">{C.columns.evidence}</span>
						<div class="section-content evidence">
							<ul class="citation-list" class:is-collapsed={!isExpanded && hidden > 0}>
								{#each citations as c, i (i)}
									<li>{@html c}</li>
								{/each}
							</ul>
							{#if hidden > 0}
								<button class="expand-btn" onclick={() => toggle(r.id)}>
									{isExpanded ? '▲ weniger' : `+${hidden} weitere`}
								</button>
							{/if}
						</div>
					</div>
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
		border-radius: var(--radius-sm);

		&:hover { color: var(--ink); }
	}

	.updates-box {
		margin-bottom: 1.4rem;

		& ul.changelog {
			max-height: 128px;
			margin: .4rem 0 0;
			padding-left: 1.2rem;
			display: flex;
			flex-direction: column;
			gap: .3rem;
			overflow-y: auto;
		}

		& li {
			font-size: var(--text-sm);
			line-height: 1.5;
		}
	}

	.rules-list {
		display: flex;
		flex-direction: column;
		gap: 1.2rem;
	}

	.rule-card {
		position: relative;
		border: 1px solid var(--border);
		border-radius: 6px;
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

	.rule-badge {
		flex-shrink: 0;
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		font-weight: 700;
		color: var(--ink-f);
		background: var(--parch-d);
		border: 1px solid var(--border);
		border-radius: 3px;
		padding: .1em .45em;
		line-height: 1.4;
	}

	.rule-corpus {
		flex-shrink: 0;
		font-family: var(--font-mono);
		font-size: var(--text-xs);
		font-weight: 700;
		padding: .1em .4em;
		border-radius: 3px;
		border: 1px solid;
		line-height: 1.4;
	}

	.rule-corpus-A {
		color: var(--blue);
		background: color-mix(in srgb, var(--blue) 10%, var(--parch-d));
		border-color: color-mix(in srgb, var(--blue) 30%, transparent);
	}

	.rule-corpus-B {
		color: var(--green);
		background: color-mix(in srgb, var(--green) 10%, var(--parch-d));
		border-color: color-mix(in srgb, var(--green) 30%, transparent);
	}

	.rule-corpus-AB {
		color: var(--gold);
		background: color-mix(in srgb, var(--gold) 12%, var(--parch-d));
		border-color: color-mix(in srgb, var(--gold) 35%, transparent);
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

		& > .rule-section {
			flex: 1 1 280px;
		}
	}

	.rule-section {
		display: flex;
		flex-direction: column;
		gap: .25rem;
	}

	.section-label {
		font-size: var(--text-xs, .7rem);
		text-transform: uppercase;
		letter-spacing: .06em;
		color: var(--ink-f);
		font-weight: 600;
	}

	.section-content {
		font-size: var(--text-sm);
		line-height: 1.55;
		padding: .55rem .7rem;
		border-radius: 4px;
		border-left: 3px solid var(--border);
		background: var(--parch-d);
		color: var(--ink);
	}

	.section-content.evidence {
		border-left-color: var(--ink-l);
		padding-bottom: .4rem;
	}

	.rule-section-full {
		flex: 1 1 100%;
	}

	.section-content.folios {
		display: flex;
		flex-wrap: wrap;
		gap: .25rem .3rem;
		border-left-color: var(--border);
		padding: .4rem .7rem;
	}

	.folio-chip {
		font-family: var(--font-mono);
		font-size: var(--text-xs);
		color: var(--ink-f);
		background: var(--parch-d);
		border: 1px solid var(--border);
		border-radius: 3px;
		padding: .1em .4em;
		line-height: 1.5;
		white-space: nowrap;
	}

	.folio-overflow {
		font-size: var(--text-xs);
		color: var(--ink-f);
		align-self: center;
	}

	/* Citation list */
	.citation-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: .3rem;
	}

	.citation-list li {
		margin: 0;
		padding: 0;
		padding-left: .9rem;
		position: relative;
	}

	.citation-list li::before {
		content: '·';
		position: absolute;
		left: 0;
		color: var(--ink-f);
		font-weight: 700;
	}

	.citation-list.is-collapsed li:nth-child(n+5) {
		display: none;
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
			border-radius: 0;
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

		.section-content {
			padding: .3rem .5rem;
			background: none;
		}

		/* Always show all citations in print */
		.citation-list.is-collapsed li:nth-child(n+5) {
			display: list-item;
		}

		.expand-btn {
			display: none;
		}
	}
</style>

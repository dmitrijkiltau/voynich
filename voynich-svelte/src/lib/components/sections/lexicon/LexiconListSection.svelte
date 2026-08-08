<script>
	import { getLexiconRules, LEXICON_ALIASES } from './lexicon.data.js';
	import { getLocale } from '$lib/i18n/locale.svelte.js';
	import { lexiconContent } from './lexicon.content.js';
	import { lexiconFilter } from './lexicon-filter.svelte.js';
	import Button from '$lib/components/Button.svelte';
	import LexiconCard from './LexiconCard.svelte';

	/**
	 * @type {{
	 *   sectionId: string,
	 *   title: string,
	 *   tables: { id: string, title: string, rows: any[], sortCols: { key: string, label: string }[] }[],
	 *   isDerived: boolean,
	 *   onInsert: (eva: string) => void,
	 *   matchChipFn: (entry: any, chip: string) => boolean,
	 *   searchFields: (entry: any) => (string | null | undefined)[],
	 *   useLayerFilter?: boolean,
	 * }}
	 */
	let { sectionId, title, tables, isDerived, onInsert, matchChipFn, searchFields, useLayerFilter = false } = $props();

	const C = $derived(lexiconContent(getLocale()));

	const PAGE_SIZE = 60;

	/** @type {Record<string, { col: string, dir: 1|-1 }>} */
	let sortStates = $derived(
		Object.fromEntries(tables.map((table) => [table.id, { col: '', dir: 1 }]))
	);

	/** @type {Record<string, number>} */
	let visibleCounts = $state({});

	/** @type {Record<string, string[]>} */
	const ALIAS_REVERSE = {};
	for (const [alias, canonical] of Object.entries(LEXICON_ALIASES)) {
		(ALIAS_REVERSE[canonical] ??= []).push(alias);
	}

	/** @param {any} entry @param {string} key */
	function sortValue(entry, key) {
		switch (key) {
			case 'confidenceStars':
				return entry.confidenceStars ?? 0;
			case 'rules':
				return getLexiconRules(entry).join(', ');
			case 'isAnchor':
				return entry.isAnchor ? 1 : 0;
			default:
				return String(entry[key] ?? '');
		}
	}

	/** @param {string} tableId @param {string} col */
	function toggleSort(tableId, col) {
		const s = sortStates[tableId];
		if (s.col === col && s.dir === -1) {
			sortStates[tableId] = { col: '', dir: 1 };
		} else {
			sortStates[tableId] = {
				col,
				dir: s.col === col ? /** @type {1|-1} */ (-s.dir) : 1,
			};
		}
	}

	/** @param {any[]} rows */
	function applyBaseFilters(rows) {
		const q = lexiconFilter.searchText.trim().toLowerCase();
		if (q) {
			rows = rows.filter((entry) => {
				const fields = searchFields(entry);
				return fields.some((f) => String(f ?? '').toLowerCase().includes(q));
			});
		}
		if (useLayerFilter && lexiconFilter.filterLayer)
			rows = rows.filter((entry) => entry.layer === lexiconFilter.filterLayer);
		return rows;
	}

	/** @param {{ id: string, rows: any[] }} table */
	function computeRows(table) {
		const { col, dir } = sortStates[table.id];
		let rows = applyBaseFilters(table.rows);

		if (lexiconFilter.filter)        rows = rows.filter((entry) => matchChipFn(entry, lexiconFilter.filter));
		if (lexiconFilter.filterSfxChip) rows = rows.filter((entry) => matchChipFn(entry, lexiconFilter.filterSfxChip));
		if (lexiconFilter.filterRulesSet && lexiconFilter.filterRulesSet.size > 0) rows = rows.filter((entry) => getLexiconRules(entry).some((/** @type {string} */ r) => lexiconFilter.filterRulesSet.has(r)));
		if (lexiconFilter.filterStarsSet && lexiconFilter.filterStarsSet.size > 0) rows = rows.filter((entry) => lexiconFilter.filterStarsSet.has(entry.confidenceStars ?? 0));
		if (lexiconFilter.filterCorpus)  rows = rows.filter((entry) => entry.corpusType === lexiconFilter.filterCorpus);

		if (!col) return rows;
		return [...rows].sort((a, b) => {
			const av = sortValue(a, col);
			const bv = sortValue(b, col);
			return av < bv ? -dir : av > bv ? dir : 0;
		});
	}

	/** @type {Record<string, any[]>} */
	let filteredRows = $derived.by(() =>
		Object.fromEntries(tables.map((table) => [table.id, computeRows(table)]))
	);

	// Filters/search/sort narrowed the results — restart pagination at PAGE_SIZE.
	$effect(() => {
		void filteredRows;
		visibleCounts = {};
	});

	/** @param {string} tableId */
	function showMore(tableId) {
		visibleCounts[tableId] = (visibleCounts[tableId] ?? PAGE_SIZE) + PAGE_SIZE;
	}

	/** @param {HTMLElement} node @param {string} tableId */
	function loadMoreOnScroll(node, tableId) {
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries[0]?.isIntersecting) showMore(tableId);
			},
			{ root: node.closest('.lex-list'), rootMargin: '200px' }
		);
		observer.observe(node);
		return {
			destroy() {
				observer.disconnect();
			},
		};
	}

	// Printing expects the full list, not just the paginated slice on screen.
	$effect(() => {
		const expandForPrint = () => {
			visibleCounts = Object.fromEntries(tables.map((table) => [table.id, Infinity]));
		};
		const collapseAfterPrint = () => {
			visibleCounts = {};
		};
		window.addEventListener('beforeprint', expandForPrint);
		window.addEventListener('afterprint', collapseAfterPrint);
		return () => {
			window.removeEventListener('beforeprint', expandForPrint);
			window.removeEventListener('afterprint', collapseAfterPrint);
		};
	});
</script>

<section class="section" id={sectionId}>
	<div class="section-inner wide">
		<h2>{title}</h2>

		<div class="lex-content">
			{#each tables as table ('table-' + table.id)}
				{@const rows = filteredRows[table.id]}
				{@const visibleCount = visibleCounts[table.id] ?? PAGE_SIZE}
				{@const visibleRows = rows.slice(0, visibleCount)}
				{#if rows.length > 0}
					<div id={table.id} class="lexicon-group">
						<div class="group-header">
							<h3>
								{table.title}
								{#if rows.length !== table.rows.length}
									<span class="filter-count">({rows.length} / {table.rows.length})</span>
								{:else}
									<span class="filter-count">({rows.length})</span>
								{/if}
							</h3>
							<div class="sort-bar hidden-print">
								{#each table.sortCols as col ('sort-' + col.key)}
									{@const s = sortStates[table.id]}
									<Button
										type="button"
										variant="default"
										tone="primary"
										size="xs"
										active={s.col === col.key}
										activeVariant="soft"
										onclick={() => toggleSort(table.id, col.key)}
									>
										{col.label}{#if s.col === col.key}<span class="sort-icon" aria-hidden="true">{s.dir === 1 ? ' ▲' : ' ▼'}</span>{/if}
									</Button>
								{/each}
							</div>
						</div>

						<div class="lex-list">
							{#each visibleRows as entry, i ('entry-' + entry.eva + '-' + i)}
								<LexiconCard {entry} {isDerived} {onInsert} aliasReverse={ALIAS_REVERSE} />
							{/each}
							{#if rows.length === 0}
								<p class="no-results">{C.noResults}</p>
							{/if}
							{#if rows.length > visibleCount}
								<p class="scroll-sentinel hidden-print" use:loadMoreOnScroll={table.id}>
									{C.loadingMore}
								</p>
							{/if}
						</div>
					</div>
				{/if}
			{/each}
		</div>
	</div>
</section>

<style>
	section {
		container-type: inline-size;
	}

	.lex-content {
		min-width: 0;

		@media screen {
			& .lex-list {
				max-height: 520px;
				overflow-y: auto;
				padding-right: .2rem;
			}
		}
	}

	.lexicon-group {
		margin-bottom: 2rem;
	}

	.group-header {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 1rem;
		flex-wrap: wrap;
		margin-bottom: .65rem;
	}

	.group-header h3 {
		margin: 0;
	}

	.filter-count {
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		font-weight: normal;
		color: var(--ink-f);
		margin-left: .25em;
	}

	.sort-bar {
		display: flex;
		gap: .25rem;
		flex-wrap: wrap;
		align-items: center;
	}

	.sort-icon {
		font-size: .75em;
		opacity: .6;
	}

	.lex-list {
		container-type: inline-size;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
		gap: .7rem;
		align-items: start;
	}

	.no-results {
		grid-column: 1 / -1;
		text-align: center;
		padding: .8rem;
		font-style: italic;
		color: var(--ink-f);
		font-size: var(--text-xs);
		margin: 0;
	}

	.scroll-sentinel {
		grid-column: 1 / -1;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: .5rem;
		padding: .8rem;
		margin: 0;
		font-style: italic;
		color: var(--ink-f);
		font-size: var(--text-xs);

		&::before {
			content: '';
			width: 1em;
			height: 1em;
			border: 2px solid var(--border);
			border-top-color: var(--ink-f);
			border-radius: 50%;
			animation: sentinel-spin .7s linear infinite;
		}
	}

	@keyframes sentinel-spin {
		to { transform: rotate(360deg); }
	}

	@media print {
		.sort-bar {
			display: none;
		}

		.lex-content {
			display: block;
		}

		.lex-list {
			width: 100%;
			max-height: none !important;
			overflow: visible !important;
			grid-template-columns: repeat(2, 1fr);
			gap: .4rem;
			align-items: stretch;
		}
	}
</style>

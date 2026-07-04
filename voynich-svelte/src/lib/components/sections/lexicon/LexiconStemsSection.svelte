<script>
	import { STEM_WORDS } from '$lib';
	import { getLexiconRules, LEXICON_ALIASES } from './lexicon.data.js';
	import { LEXICON_CONTENT as C } from './lexicon.content.js';
	import { LEXICON_STEMS_CONTENT as S } from './lexicon-stems.content.js';
	import { lexiconFilter } from './lexicon-filter.svelte.js';
	import LexiconCard from './LexiconCard.svelte';

	let { onInsert } = $props();

	const TABLES = [
		{
			id: 'stems',
			title: C.tables.stems,
			rows: STEM_WORDS.filter((/** @type {any} */ e) => !e.candidate),
			sortCols: [
				{ key: 'eva',             label: C.columns.eva },
				{ key: 'layer',           label: C.columns.layer },
				{ key: 'confidenceStars', label: C.columns.confidenceStars },
			],
		},
		{
			id: 'stems-candidates',
			title: C.tables.stemsCandidates,
			rows: STEM_WORDS.filter((/** @type {any} */ e) => e.candidate),
			sortCols: [
				{ key: 'eva',             label: C.columns.eva },
				{ key: 'layer',           label: C.columns.layer },
				{ key: 'confidenceStars', label: C.columns.confidenceStars },
			],
		},
	];

	/** @type {Record<string, { col: string, dir: 1|-1 }>} */
	let sortStates = $state(
		Object.fromEntries(TABLES.map((table) => [table.id, { col: '', dir: 1 }]))
	);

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

	/**
	 * @param {any} entry @param {string} chip
	 */
	function matchesChip(entry, chip) {
		if (!chip) return true;
		if (chip === 'op-/of-') {
			return entry.eva.startsWith('op') || entry.eva.startsWith('of');
		}
		if (chip.startsWith('-')) return entry.eva.endsWith(chip.slice(1));
		return entry.eva.startsWith(chip.replace(/-$/, ''));
	}

	/**
	 * @param {any[]} rows
	 */
	function applyBaseFilters(rows) {
		const q = lexiconFilter.searchText.trim().toLowerCase();
		if (q) {
			rows = rows.filter((entry) => {
				const fields = [entry.eva, entry.heb, entry.de, entry.layer, entry.anchorFolio, entry.register, entry.textFunc, entry.note, entry.relatedTo?.eva];
				return fields.some((f) => String(f ?? '').toLowerCase().includes(q));
			});
		}
		if (lexiconFilter.filterLayer)
			rows = rows.filter((entry) => entry.layer === lexiconFilter.filterLayer);
		return rows;
	}

	/** @param {{ id: string, rows: any[] }} table */
	function rowsFor(table) {
		const { col, dir } = sortStates[table.id];
		let rows = applyBaseFilters(table.rows);

		if (lexiconFilter.filter)        rows = rows.filter((entry) => matchesChip(entry, lexiconFilter.filter));
		if (lexiconFilter.filterSfxChip) rows = rows.filter((entry) => matchesChip(entry, lexiconFilter.filterSfxChip));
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
</script>

<section class="section" id="lexicon-stems">
	<h2>{S.title}</h2>

	<div class="lex-content">
		{#each TABLES as table ('table-' + table.id)}
			{@const rows = rowsFor(table)}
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
								<button
									type="button"
									class="sort-btn"
									class:sort-btn-active={s.col === col.key}
									onclick={() => toggleSort(table.id, col.key)}
								>
									{col.label}{#if s.col === col.key}<span class="sort-icon" aria-hidden="true">{s.dir === 1 ? ' ▲' : ' ▼'}</span>{/if}
								</button>
							{/each}
						</div>
					</div>

					<div class="lex-list">
						{#each rows as entry, i ('entry-' + entry.eva + '-' + i)}
							<LexiconCard {entry} isDerived={false} {onInsert} aliasReverse={ALIAS_REVERSE} />
						{/each}
						{#if rows.length === 0}
							<p class="no-results">{C.noResults}</p>
						{/if}
					</div>
				</div>
			{/if}
		{/each}
	</div>
</section>

<style>
	#lexicon-stems {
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

	.sort-btn {
		padding: .18rem .5rem;
		font-size: var(--text-xs);
		font-family: var(--font-serif);
		border: 1px solid var(--border);
		background: rgba(255, 255, 255, .5);
		color: var(--ink-l);
		cursor: pointer;
		white-space: nowrap;
		transition: all var(--t-fast);

		&:hover {
			background: rgba(255, 255, 255, .9);
			color: var(--ink);
		}

		&:focus-visible {
			outline: 2px solid var(--red);
			outline-offset: 1px;
		}
	}

	.sort-btn-active {
		background: var(--parch-d) !important;
		border-color: var(--parch-dk) !important;
		color: var(--ink) !important;
	}

	.sort-icon {
		font-size: .75em;
		opacity: .6;
	}

	.lex-list {
		container-type: inline-size;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
		gap: .55rem;
		align-items: start;
	}

	.no-results {
		grid-column: 1 / -1;
		text-align: center;
		padding: .8rem;
		font-style: italic;
		color: var(--ink-f);
		font-size: var(--text-sm);
		margin: 0;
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

<script>
	import Eva from '$lib/components/Eva.svelte';
	import { LEXICON } from '$lib';
	import { contextPanel } from '$lib/context-panel.svelte.js';
  import { SvelteURLSearchParams } from 'svelte/reactivity';

	/** @type {{ type: 'words' | 'letters' }} */
	let { type } = $props();

	/** @type {Record<string, any>} */
	const LEXICON_MAP = {};
	for (const e of LEXICON) LEXICON_MAP[/** @type {{ eva: string }} */ (e).eva] = e;

	/** @type {any[]} */
	let data = $state([]);
	let loading = $state(true);
	let error = $state('');
	let minCount = $state(1);
	let sortField = $derived(type === 'words' ? 'count' : 'total');
	let sortOrder = $state('desc');

	// For "words" this is a max-length ceiling (default: longest attested EVA word,
	// so nothing is filtered out initially); for "letters" an exact-length match
	// (default: 1, single letters). Left `null` until the user overrides it.
	let lengthFilter = $state(/** @type {number | null} */ (null));
	let lengthBound = $state(/** @type {number | null} */ (null));

	const WORD_SORT_FIELDS = [
		{ key: 'count', label: 'Vorkommen' },
		{ key: 'lineStart', label: 'Zeilenstart' },
		{ key: 'lineEnd', label: 'Zeilenende' },
		{ key: 'phraseStart', label: 'Phrasenanfang' },
		{ key: 'phraseEnd', label: 'Phrasenende' },
		{ key: 'paragraphEnd', label: 'Paragraphenende' },
		{ key: 'phraseEndPlant', label: 'Phrasenende/Pflanze' },
		{ key: 'lineEndPlant', label: 'Zeilenende/Pflanze' },
		{ key: 'paragraphEndPlant', label: 'Paragraphenende/Pflanze' },
		{ key: 'folioCount', label: 'Folios' },
		{ key: 'item', label: 'Alphabet' },
	];

	const NGRAM_SORT_FIELDS = [
		{ key: 'total', label: 'Vorkommen' },
		{ key: 'prefix', label: 'Präfix' },
		{ key: 'suffix', label: 'Suffix' },
		{ key: 'word', label: 'Als Wort' },
		{ key: 'item', label: 'Alphabet' },
	];

	const sortFields = () => type === 'words' ? WORD_SORT_FIELDS : NGRAM_SORT_FIELDS;
	const lengthLabel = () => type === 'words' ? 'Max. Länge' : 'Länge';

	async function loadData() {
		loading = true;
		error = '';
		try {
			const params = new SvelteURLSearchParams({
				type, min: String(minCount), sort: sortField, order: sortOrder, limit: '500',
			});
			if (lengthFilter != null) {
				params.set(type === 'words' ? 'maxLength' : 'length', String(lengthFilter));
			}
			const res = await fetch(`/api/lexicon/frequencies?${params}`);
			if (!res.ok) throw new Error((await res.json()).error || 'Fehler beim Laden');
			const json = await res.json();
			data = json.data;
			lengthBound = type === 'words' ? json.meta.longestWordLength : json.meta.maxUsefulNgramLength;
		} catch (e) {
			error = /** @type {Error} */ (e).message;
			data = [];
		} finally {
			loading = false;
		}
	}

	$effect(() => {
		loadData();
	});

	function toggleOrder() {
		sortOrder = sortOrder === 'desc' ? 'asc' : 'desc';
	}

	/** @param {number} i */
	function rankClass(i) {
		if (i === 0) return 'rank-1';
		if (i === 1) return 'rank-2';
		if (i === 2) return 'rank-3';
		return '';
	}
</script>

<div class="filter-row">
	<div class="min-filter">
		<label>
			Min. Vorkommen:
			<input type="number" bind:value={minCount} min="1" max="10000" />
		</label>
	</div>

	<div class="min-filter">
		<label>
			{lengthLabel()}:
			<input
				type="number"
				min="1"
				max={lengthBound ?? undefined}
				value={lengthFilter ?? (type === 'words' ? lengthBound : 1) ?? ''}
				oninput={(e) => { lengthFilter = e.currentTarget.valueAsNumber || null; }}
			/>
		</label>
	</div>

	<div class="sort-bar">
		<span class="sort-label">Sortieren:</span>
		{#each sortFields() as field ('sort-field-' + field.key)}
			<button
				class="sort-btn"
				class:sort-btn-active={sortField === field.key}
				onclick={() => { sortField = field.key; }}
			>{field.label}</button>
		{/each}
		<button class="order-btn" onclick={toggleOrder} aria-label="Reihenfolge umkehren">
			{sortOrder === 'desc' ? '↓' : '↑'}
		</button>
	</div>
</div>

{#if loading}
	<p class="loading">Lade Daten…</p>
{:else if error}
	<p class="error">{error}</p>
{:else}
	<div class="freq-list">
		{#each data as entry, i ('freq-' + entry.item)}
			<div class="freq-item {rankClass(i)}">
				<span class="freq-rank">{i + 1}</span>
				<div class="freq-body">
					<span class="freq-title">
						{#if type === 'words'}
							{#if LEXICON_MAP[entry.item]}
								<button class="word-btn" onclick={() => contextPanel.openLexicon(LEXICON_MAP[entry.item])}>
									<Eva>{entry.item}</Eva>
								</button>
							{:else}
								<Eva>{entry.item}</Eva>
							{/if}
						{:else}
							<code class="ngram">{entry.item}</code>
						{/if}
						<span class="freq-count">{entry.count?.toLocaleString() ?? entry.total?.toLocaleString()}</span>
					</span>
					<span class="freq-meta">
						{#if type === 'words'}
							{entry.folioCount} Folios
							{entry.lineStart > 0 ? ` · ${entry.lineStart.toLocaleString()} am Zeilenstart` : ''}
							{entry.lineEnd > 0 ? ` · ${entry.lineEnd.toLocaleString()} am Zeilenende` : ''}
							{entry.phraseStart > 0 ? ` · ${entry.phraseStart.toLocaleString()} am Phrasenanfang` : ''}
							{entry.phraseEnd > 0 ? ` · ${entry.phraseEnd.toLocaleString()} am Phrasenende` : ''}
							{entry.paragraphEnd > 0 ? ` · ${entry.paragraphEnd.toLocaleString()} am Paragraphenende` : ''}
							{entry.phraseEndPlant > 0 ? ` · ${entry.phraseEndPlant.toLocaleString()} Phrasenende vor {plant}` : ''}
							{entry.lineEndPlant > 0 ? ` · ${entry.lineEndPlant.toLocaleString()} Zeilenende vor {plant}` : ''}
							{entry.paragraphEndPlant > 0 ? ` · ${entry.paragraphEndPlant.toLocaleString()} Paragraphenende vor {plant}` : ''}
						{:else}
							{entry.prefix > 0 ? `${entry.prefix.toLocaleString()} als Präfix` : ''}
							{entry.suffix > 0 ? `${entry.prefix > 0 ? ' · ' : ''}${entry.suffix.toLocaleString()} als Suffix` : ''}
							{entry.word > 0 ? `${(entry.prefix > 0 || entry.suffix > 0) ? ' · ' : ''}${entry.word.toLocaleString()} als Wort` : ''}
						{/if}
					</span>
				</div>
			</div>
		{/each}
	</div>
{/if}

<style>
	.filter-row {
		display: flex;
		flex-wrap: wrap;
		gap: .75rem 1.5rem;
		margin-bottom: 1rem;
		align-items: flex-end;
	}

	.min-filter {
		& label {
			font-size: var(--text-sm);
			color: var(--ink-f);
		}

		& input {
			width: 5rem;
			margin-left: .5rem;
			padding: .2rem .4rem;
			font-family: var(--font-mono);
			font-size: var(--text-sm);
			border: 1px solid var(--border);
			background: rgba(255, 255, 255, .6);
			color: var(--ink);
		}
	}

	.sort-bar {
		display: flex;
		align-items: center;
		gap: .25rem;
		flex-wrap: wrap;
	}

	.sort-label {
		font-size: var(--text-sm);
		color: var(--ink-f);
		margin-right: .15rem;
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

	.order-btn {
		width: 28px;
		height: 28px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: var(--text-sm);
		border: 1px solid var(--border);
		background: rgba(255, 255, 255, .5);
		color: var(--ink-l);
		cursor: pointer;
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

	.loading, .error {
		font-style: italic;
		color: var(--ink-f);
		font-size: var(--text-sm);
	}

	.error {
		color: var(--red);
	}

	.freq-list {
		display: grid;
		gap: .25rem;
		max-height: 32rem;
		overflow-y: auto;
	}

	.freq-item {
		display: flex;
		align-items: center;
		gap: .5rem;
		padding: .3rem .5rem;
		border-bottom: 1px solid var(--border);
	}

	.freq-item.rank-1 {
		border-top: 2px solid var(--gold);
	}

	.freq-item.rank-2 {
		border-top: 2px solid var(--ink-l);
	}

	.freq-item.rank-3 {
		border-top: 2px solid #b87333;
	}

	.freq-rank {
		font-family: var(--font-mono);
		font-size: var(--text-xs);
		color: var(--ink-f);
		min-width: 2rem;
		text-align: right;
		flex-shrink: 0;
	}

	.freq-item.rank-1 .freq-rank {
		color: var(--gold);
		font-weight: 700;
	}

	.freq-item.rank-2 .freq-rank {
		color: var(--ink-l);
		font-weight: 700;
	}

	.freq-item.rank-3 .freq-rank {
		color: #b87333;
		font-weight: 700;
	}

	.freq-body {
		flex: 1;
		min-width: 0;
	}

	.freq-title {
		display: inline-flex;
		align-items: center;
		gap: .5rem;
	}

	.freq-count {
		font-family: var(--font-mono);
		font-size: var(--text-xs);
		color: var(--ink-f);
		background: var(--parch-d);
		padding: .05rem .45rem;
		border-radius: 3px;
		white-space: nowrap;
	}

	.freq-meta {
		display: block;
		font-size: var(--text-xs);
		color: var(--ink-f);
		margin-top: .1rem;
	}

	.word-btn {
		font: inherit;
		color: inherit;
		padding: 0;
		border: none;
		background: none;
		cursor: pointer;
		display: inline;

		& :global(.eva) {
			transition: background var(--t-fast);
		}

		&:hover :global(.eva) {
			background: rgba(0, 0, 0, .08);
		}

		&:focus-visible {
			outline: 2px solid var(--red);
			outline-offset: 2px;
			border-radius: 2px;
		}
	}

	.ngram {
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		color: var(--ink-eva);
		background: rgba(0, 0, 0, .04);
		padding: .05rem .4rem;
	}

	@media print {
		.filter-row { display: none; }
	}
</style>

<script>
	import Eva from '$lib/components/Eva.svelte';
	import Button from '$lib/components/Button.svelte';
	import { LEXICON } from '$lib';
	import { contextPanel } from '$lib/context-panel.svelte.js';
	import { tt } from '$lib/i18n/locale.svelte.js';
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
		'count', 'lineStart', 'lineEnd', 'phraseStart', 'phraseEnd', 'paragraphEnd',
		'phraseEndPlant', 'lineEndPlant', 'paragraphEndPlant', 'folioCount', 'item',
	];

	const NGRAM_SORT_FIELDS = [
		'total', 'prefix', 'suffix', 'word', 'item',
	];

	const sortFields = () => type === 'words' ? WORD_SORT_FIELDS : NGRAM_SORT_FIELDS;
	const lengthLabel = () => tt(type === 'words' ? 'freq.maxLength' : 'freq.length');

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
			if (!res.ok) throw new Error((await res.json()).error || tt('freq.error'));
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
			{tt('freq.minCount')}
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
		<span class="sort-label">{tt('freq.sort')}</span>
		{#each sortFields() as key ('sort-field-' + key)}
			<Button
				variant="default"
				tone="primary"
				size="xs"
				active={sortField === key}
				activeVariant="soft"
				onclick={() => { sortField = key; }}
			>{tt('freq.col.' + key)}</Button>
		{/each}
		<Button size="icon" variant="default" onclick={toggleOrder} aria-label={tt('freq.toggleOrder')}>
			{sortOrder === 'desc' ? '↓' : '↑'}
		</Button>
	</div>
</div>

{#if loading}
	<p class="loading">{tt('freq.loading')}</p>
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
							{tt('freq.meta.folios', { n: entry.folioCount.toLocaleString() })}
							{entry.lineStart > 0 ? ` · ${tt('freq.meta.lineStart', { n: entry.lineStart.toLocaleString() })}` : ''}
							{entry.lineEnd > 0 ? ` · ${tt('freq.meta.lineEnd', { n: entry.lineEnd.toLocaleString() })}` : ''}
							{entry.phraseStart > 0 ? ` · ${tt('freq.meta.phraseStart', { n: entry.phraseStart.toLocaleString() })}` : ''}
							{entry.phraseEnd > 0 ? ` · ${tt('freq.meta.phraseEnd', { n: entry.phraseEnd.toLocaleString() })}` : ''}
							{entry.paragraphEnd > 0 ? ` · ${tt('freq.meta.paragraphEnd', { n: entry.paragraphEnd.toLocaleString() })}` : ''}
							{entry.phraseEndPlant > 0 ? ` · ${tt('freq.meta.phraseEndPlant', { n: entry.phraseEndPlant.toLocaleString() })}` : ''}
							{entry.lineEndPlant > 0 ? ` · ${tt('freq.meta.lineEndPlant', { n: entry.lineEndPlant.toLocaleString() })}` : ''}
							{entry.paragraphEndPlant > 0 ? ` · ${tt('freq.meta.paragraphEndPlant', { n: entry.paragraphEndPlant.toLocaleString() })}` : ''}
						{:else}
							{entry.prefix > 0 ? `${tt('freq.meta.asPrefix', { n: entry.prefix.toLocaleString() })}` : ''}
							{entry.suffix > 0 ? `${entry.prefix > 0 ? ' · ' : ''}${tt('freq.meta.asSuffix', { n: entry.suffix.toLocaleString() })}` : ''}
							{entry.word > 0 ? `${(entry.prefix > 0 || entry.suffix > 0) ? ' · ' : ''}${tt('freq.meta.asWord', { n: entry.word.toLocaleString() })}` : ''}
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
			font-size: var(--text-xs);
			color: var(--ink-f);
		}

		& input {
			width: 5rem;
			margin-left: .5rem;
			padding: .2rem .4rem;
			font-family: var(--font-mono);
			font-size: var(--text-sm);
			border: 1px solid var(--border);
			border-radius: var(--radius-sm);
			background: var(--glass-lg);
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
		font-size: var(--text-xs);
		color: var(--ink-f);
		margin-right: .15rem;
	}

	.loading, .error {
		font-style: italic;
		color: var(--ink-f);
		font-size: var(--text-xs);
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
		border-top: 2px solid var(--copper);
	}

	.freq-rank {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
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
		color: var(--copper);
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
		font-size: var(--text-mono);
		color: var(--ink-f);
		background: var(--parch-l);
		padding: .05rem .45rem;
		border-radius: var(--radius-sm);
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
			background: var(--tint-xs);
		}

		&:focus-visible {
			outline: 2px solid var(--red);
			outline-offset: 2px;
			border-radius: var(--radius-sm);
		}
	}

	.ngram {
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		color: var(--ink-eva);
		background: var(--tint-xs);
		padding: .05rem .4rem;
	}

	@media print {
		.filter-row { display: none; }
	}
</style>

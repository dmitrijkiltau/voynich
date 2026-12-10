<script>
	import { link, tt } from '$lib/i18n/locale.svelte.js';
	import { SvelteURLSearchParams } from 'svelte/reactivity';
	import { RECORD_BY_EVA } from './lexicon-browser.utils.js';

	/** @type {{ type: 'words' | 'letters' }} */
	let { type } = $props();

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
		'phraseEndPlant', 'lineEndPlant', 'paragraphEndPlant', 'nonParagraphCount', 'folioCount', 'item',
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

<div class="fq-controls">
	<label class="fq-field">
		{tt('freq.minCount')}
		<input type="number" bind:value={minCount} min="1" max="10000" />
	</label>

	<label class="fq-field">
		{lengthLabel()}
		<input
			type="number"
			min="1"
			max={lengthBound ?? undefined}
			value={lengthFilter ?? (type === 'words' ? lengthBound : 1) ?? ''}
			oninput={(e) => { lengthFilter = e.currentTarget.valueAsNumber || null; }}
		/>
	</label>

	<label class="fq-field fq-field--sort">
		{tt('freq.sort')}
		<select value={sortField} onchange={(e) => { sortField = e.currentTarget.value; }}>
			{#each sortFields() as key ('sort-field-' + key)}
				<option value={key}>{tt('freq.col.' + key)}</option>
			{/each}
		</select>
	</label>
	<button class="fq-order" onclick={toggleOrder} aria-label={tt('freq.toggleOrder')} title={tt('freq.toggleOrder')}>
		{sortOrder === 'desc' ? '↓' : '↑'}
	</button>
</div>

{#if loading}
	<p class="fq-status">{tt('freq.loading')}</p>
{:else if error}
	<p class="fq-status fq-status--error">{error}</p>
{:else}
	<ol class="fq-list">
		{#each data as entry, i ('freq-' + entry.item)}
			<li class="fq-item {rankClass(i)}">
				<span class="fq-rank">{i + 1}</span>
				<span class="fq-main">
					{#if type === 'words' && RECORD_BY_EVA.has(entry.item)}
						<a
							class="fq-word fq-word--known"
							href={link('/lexicon/' + encodeURIComponent(entry.item))}
							title={tt('freq.showEntry')}
						>{entry.item}</a>
					{:else}
						<span class="fq-word">{entry.item}</span>
					{/if}
					<span class="fq-count">{entry.count?.toLocaleString() ?? entry.total?.toLocaleString()}</span>
				</span>
				<span class="fq-meta">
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
						{entry.nonParagraphCount > 0 ? ` · ${tt('freq.meta.nonParagraphCount', { n: entry.nonParagraphCount.toLocaleString() })}` : ''}
					{:else}
						{entry.prefix > 0 ? `${tt('freq.meta.asPrefix', { n: entry.prefix.toLocaleString() })}` : ''}
						{entry.suffix > 0 ? `${entry.prefix > 0 ? ' · ' : ''}${tt('freq.meta.asSuffix', { n: entry.suffix.toLocaleString() })}` : ''}
						{entry.word > 0 ? `${(entry.prefix > 0 || entry.suffix > 0) ? ' · ' : ''}${tt('freq.meta.asWord', { n: entry.word.toLocaleString() })}` : ''}
					{/if}
				</span>
			</li>
		{/each}
	</ol>
{/if}

<style>
	/* Rendered inside a FrequencySection panel (flex column): controls on top, the list fills the rest. */
	.fq-controls {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: .5rem 1rem;
		padding: .55rem .75rem;
		border-bottom: 1px solid var(--dark-border);
	}

	.fq-field {
		display: inline-flex;
		align-items: center;
		gap: .4rem;
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .04em;
		color: var(--dark-text-mid);
		white-space: nowrap;

		& input,
		& select {
			padding: 2px 6px;
			border: 1px solid var(--dark-border);
			border-radius: var(--radius-sm);
			background: var(--dark-bg);
			color: var(--dark-text);
			font-family: var(--font-mono);
			font-size: var(--text-mono);
			letter-spacing: 0;

			&:focus { outline: none; border-color: color-mix(in srgb, var(--gold) 55%, transparent); }
		}

		& input { width: 4.5rem; }
		& select { color-scheme: dark; cursor: pointer; }
	}

	.fq-field--sort { margin-left: auto; }

	.fq-order {
		display: grid;
		place-content: center;
		width: 1.7rem;
		height: 1.7rem;
		margin-left: -.6rem;
		padding: 0;
		border: 1px solid var(--dark-border);
		border-radius: var(--radius-sm);
		background: transparent;
		color: var(--dark-text-dim);
		font-size: var(--text-sm);
		cursor: pointer;
		transition: color var(--t-fast), border-color var(--t-fast);

		&:hover,
		&:focus-visible { color: var(--dark-text); border-color: color-mix(in srgb, var(--gold) 55%, transparent); }
	}

	.fq-status {
		margin: 0;
		padding: 1.5rem 1rem;
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		color: var(--dark-text-mid);
		text-align: center;

		&.fq-status--error { color: color-mix(in srgb, var(--red) 45%, var(--dark-text)); }
	}

	.fq-list {
		flex: 1;
		min-height: 0;
		margin: 0;
		padding: 0;
		list-style: none;
		overflow-y: auto;
		overscroll-behavior: contain;
	}

	/* Off-screen rows skip layout and paint — up to 500 rows per list. */
	.fq-item {
		content-visibility: auto;
		contain-intrinsic-size: auto 3rem;
		display: grid;
		grid-template-columns: 2.4rem minmax(0, 1fr);
		column-gap: .5rem;
		row-gap: .1rem;
		padding: .4rem .75rem .45rem 0;
		border-bottom: 1px solid color-mix(in srgb, var(--dark-border) 55%, transparent);

		&.rank-1 .fq-rank { color: var(--gold); font-weight: 700; }
		&.rank-2 .fq-rank { color: var(--dark-text); font-weight: 700; }
		&.rank-3 .fq-rank { color: var(--copper); font-weight: 700; }
	}

	.fq-rank {
		grid-row: span 2;
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		line-height: 1.9;
		color: var(--dark-text-mid);
		text-align: right;
	}

	.fq-main {
		display: inline-flex;
		align-items: baseline;
		gap: .6rem;
		min-width: 0;
	}

	.fq-word {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		font-weight: 600;
		color: var(--dark-text);
		overflow-wrap: anywhere;

		&.fq-word--known {
			color: color-mix(in srgb, var(--gold) 55%, var(--dark-text));
			text-decoration: underline dotted color-mix(in srgb, var(--gold) 45%, transparent);
			text-underline-offset: 3px;
			transition: color var(--t-fast);

			&:hover,
			&:focus-visible { color: var(--dark-text); outline: none; }
		}
	}

	.fq-count {
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		color: var(--dark-text-dim);
	}

	.fq-meta {
		font-size: var(--text-xs);
		line-height: 1.45;
		color: var(--dark-text-mid);
	}

	@media print {
		.fq-controls { display: none; }
		.fq-list { overflow: visible; }
		.fq-item { content-visibility: visible; }
	}
</style>

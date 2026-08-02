<script>
	import { FOLIO_PAGES, LEXICON, RULES } from '$lib';
	import { goto } from '$app/navigation';
	import { tt, link } from '$lib/i18n/locale.svelte.js';

	let { open = $bindable(false) } = $props();

	let query = $state('');
	let selectedIdx = $state(0);
	let inputEl = $state(/** @type {HTMLInputElement | null} */ (null));

	const allFolios = $derived(
		FOLIO_PAGES.flatMap(q => q.pages)
	);

	const isEva = $derived(
		/^[a-z\s·,.]+$/.test(query.trim()) && query.trim().length > 0
	);

	const folioResults = $derived(
		query.trim()
			? allFolios
				.filter(p => p.toLowerCase().includes(query.trim().toLowerCase()))
				.slice(0, 5)
			: []
	);

	const lexResults = $derived(
		query.trim()
			? LEXICON
				.filter(e => {
					const q = query.trim().toLowerCase();
					return e.eva.toLowerCase().includes(q)
						|| (e.de && e.de.toLowerCase().includes(q))
						|| (e.heb && e.heb.toLowerCase().includes(q));
				})
				.slice(0, 5)
			: []
	);

	const ruleResults = $derived(
		query.trim()
			? RULES
				.filter(r => {
					const q = query.trim().toLowerCase();
					return r.id.toLowerCase().includes(q)
						|| (r.title && r.title.toLowerCase().includes(q))
						|| (r.evidence && r.evidence.toLowerCase().includes(q));
				})
				.slice(0, 5)
			: []
	);

	const groups = $derived([
		{ type: 'folio', label: tt('palette.group.folios'), results: folioResults,
			/** @param {string} r */ route: (r) => link('/folio/' + r) },
		{ type: 'lexicon', label: tt('palette.group.lexicon'), results: lexResults,
			/** @param {{ eva: string }} r */ route: (r) => link('/lexikon/' + r.eva) },
		{ type: 'grammar', label: tt('palette.group.grammar'), results: ruleResults,
			/** @param {{ id: string }} r */ route: (r) => link('/grammatik/' + r.id) },
	]);

	const flatResults = $derived(
		groups.flatMap(g => g.results.map(r => ({ type: g.type, route: g.route(r), item: r })))
	);

	const totalResults = $derived(flatResults.length);

	function close() { open = false; query = ''; selectedIdx = 0; }

	function onKeydown(/** @type {KeyboardEvent} */ e) {
		if (e.key === 'Escape') { close(); return; }

		if (e.key === 'ArrowDown') {
			e.preventDefault();
			selectedIdx = Math.min(selectedIdx + 1, totalResults - 1);
			return;
		}
		if (e.key === 'ArrowUp') {
			e.preventDefault();
			selectedIdx = Math.max(selectedIdx - 1, 0);
			return;
		}

		if (e.key === 'Enter') {
			e.preventDefault();
			if (flatResults[selectedIdx]) {
				goto(flatResults[selectedIdx].route);
				close();
			} else if (isEva) {
				goto('/?eva=' + encodeURIComponent(query.trim()));
				close();
			}
		}
	}

	function onInput(/** @type {Event} */ e) {
		query = /** @type {HTMLInputElement} */ (e.target).value;
		selectedIdx = 0;
	}

	$effect(() => {
		if (open && inputEl) {
			inputEl.focus();
		}
	});
</script>

{#if open}
	<div class="backdrop" onclick={close} role="presentation"></div>
	<div class="palette" role="dialog" aria-label={tt('palette.title')}>
		<div class="palette-input-wrap">
			<input
				class="palette-input"
				type="text"
				placeholder={tt('palette.placeholder')}
				onkeydown={onKeydown}
				oninput={onInput}
				bind:this={inputEl}
				aria-label={tt('palette.search')}
				spellcheck="false"
				autocomplete="off"
			/>
			<kbd class="palette-hint">ESC</kbd>
		</div>

		{#if query.trim() && totalResults === 0}
			<div class="palette-empty">
				{tt('palette.noResults')}
				{#if isEva}
					<span class="eva-hint">{tt('palette.enterTranslate')}</span>
				{/if}
			</div>
		{/if}

		{#if flatResults.length > 0}
			<div class="palette-results">
				{#each groups as group, i ('group-' + i)}
					{#if group.results.length > 0}
						<div class="palette-group">
							<div class="palette-group-label">{group.label}</div>
							{#each group.results as result, idx ('result-' + i + '-' + idx)}
								{@const globalIdx = flatResults.findIndex(r => r.item === result && r.type === group.type)}
								<button
									class="palette-item"
									class:palette-item--active={globalIdx === selectedIdx}
									onclick={() => { goto(group.route(result)); close(); }}
									onmouseenter={() => selectedIdx = globalIdx}
								>
									<span class="palette-item-primary">
										{group.type === 'folio' ? result : group.type === 'lexicon' ? result.eva : result.id}
									</span>
									<span class="palette-item-secondary">
										{group.type === 'folio' ? null : group.type === 'lexicon' ? result.de : result.title}
									</span>
								</button>
							{/each}
						</div>
					{/if}
				{/each}
			</div>
		{/if}
	</div>
{/if}

<style>
	.backdrop {
		position: fixed;
		inset: 0;
		background: color-mix(in srgb, var(--ink) 35%, transparent);
		z-index: var(--z-overlay, 200);
		backdrop-filter: blur(2px);
	}

	.palette {
		position: fixed;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		width: min(90vw, 560px);
		max-height: min(70vh, 480px);
		background: var(--parch);
		border: 1px solid var(--border);
		box-shadow: var(--shadow-xl);
		z-index: calc(var(--z-overlay, 200) + 1);
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}

	.palette-input-wrap {
		display: flex;
		align-items: center;
		gap: .5rem;
		padding: .75rem 1rem;
		border-bottom: 1px solid var(--border);
	}

	.palette-input {
		flex: 1;
		min-width: 0;
		font-family: var(--font-mono);
		font-size: var(--text-base);
		color: var(--ink);
		background: transparent;
		border: none;
		outline: none;
		padding: .25rem 0;
	}

	.palette-hint {
		flex-shrink: 0;
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		color: var(--ink-f);
		opacity: .55;
		letter-spacing: .08em;
	}

	.palette-empty {
		padding: 1.5rem 1rem;
		color: var(--ink-f);
		font-size: var(--text-xs);
		text-align: center;

		& .eva-hint {
			display: block;
			margin-top: .4rem;
			font-size: var(--text-xs);
			font-style: italic;
			color: var(--gold);
		}
	}

	.palette-results {
		flex: 1;
		overflow-y: auto;
		padding: .25rem 0;
	}

	.palette-group {
		& + .palette-group { border-top: 1px solid var(--border); }
	}

	.palette-group-label {
		padding: .35rem .75rem .15rem;
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .12em;
		color: var(--ink-f);
		opacity: .6;
	}

	.palette-item {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: .5rem;
		width: 100%;
		padding: .45rem .75rem;
		border: none;
		background: transparent;
		color: var(--ink);
		font-size: var(--text-xs);
		cursor: pointer;
		text-align: left;
		transition: background var(--t-fast);

		&:hover,
		&.palette-item--active {
			background: color-mix(in srgb, var(--gold) 12%, transparent);
		}

		&:focus-visible {
			outline: 2px solid var(--gold);
			outline-offset: -2px;
		}
	}

	.palette-item-primary {
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.palette-item-secondary {
		font-size: var(--text-xs);
		color: var(--ink-f);
		opacity: .7;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		max-width: 40%;
		flex-shrink: 0;
	}
</style>

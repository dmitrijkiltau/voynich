<script>
	import { FOLIO_PAGES } from '$lib';
	import { lazyModule } from '$lib/lazy.svelte.js';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { isArchivedPath } from '$lib/components/nav.data.js';
	import { tt, link } from '$lib/i18n/locale.svelte.js';

	/**
	 * @typedef {{
	 *   open?: boolean,
	 *   variant?: 'modal' | 'inline',
	 *   placeholder?: string,
	 * }}
	 */
	let { open = $bindable(false), variant = 'modal', placeholder = undefined } = $props();

	const inline = $derived(variant === 'inline');
	// Lexicon and rules belong to the archived model: searchable on its pages only.
	const archived = $derived(isArchivedPath(page.url.pathname));
	const model = lazyModule(() => import('$lib/components/sections/archive/model.js'), () => archived);
	const popId = 'cmdk-results-' + Math.random().toString(36).slice(2);

	let query = $state('');
	let selectedIdx = $state(0);
	let inputEl = $state(/** @type {HTMLInputElement | null} */ (null));
	let wrapEl = $state(/** @type {HTMLDivElement | null} */ (null));
	let popEl = $state(/** @type {HTMLDivElement | null} */ (null));

	const allFolios = $derived(
		FOLIO_PAGES.flatMap(q => q.pages)
	);

	const folioResults = $derived(
		query.trim()
			? allFolios
				.filter(p => p.toLowerCase().includes(query.trim().toLowerCase()))
				.slice(0, 5)
			: []
	);

	const lexResults = $derived(
		model.current && query.trim()
			? model.current.LEXICON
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
		model.current && query.trim()
			? model.current.RULES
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

	function close() {
		if (!inline) open = false;
		query = '';
		selectedIdx = 0;
		if (inputEl) inputEl.value = '';
		if (popEl?.matches(':popover-open')) popEl.hidePopover();
	}

	function onKeydown(/** @type {KeyboardEvent} */ e) {
		if (e.key === 'Escape') { close(); inputEl?.blur(); return; }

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
			}
		}
	}

	function onInput(/** @type {Event} */ e) {
		query = /** @type {HTMLInputElement} */ (e.target).value;
		selectedIdx = 0;
	}

	function selectResult(/** @type {{ route: string }} */ result) {
		goto(result.route);
		close();
	}

	function positionPopover() {
		if (!wrapEl || !popEl) return;
		const r = wrapEl.getBoundingClientRect();
		popEl.style.top = `${r.bottom + 10}px`;
		popEl.style.left = `${r.left}px`;
		popEl.style.width = `${r.width}px`;
	}

	$effect(() => {
		if (open && inputEl && !inline) {
			inputEl.focus();
		}
	});

	// Both variants share one results popover, anchored below whichever
	// input is currently mounted — shown purely by query length, native
	// popover handles outside-click / Escape light-dismiss.
	$effect(() => {
		if (!popEl) return;
		if (query.trim().length > 0 && wrapEl) {
			positionPopover();
			if (!popEl.matches(':popover-open')) popEl.showPopover();
		} else if (popEl.matches(':popover-open')) {
			popEl.hidePopover();
		}
	});
</script>

{#snippet searchIcon()}
	<svg class="palette-search-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
		<circle cx="8.5" cy="8.5" r="6" />
		<line x1="13.2" y1="13.2" x2="18" y2="18" stroke-linecap="round" />
	</svg>
{/snippet}

{#snippet inputRow()}
	<div class="palette-input-wrap" bind:this={wrapEl}>
		{@render searchIcon()}
		<input
			class="palette-input"
			type="text"
			placeholder={placeholder ?? tt(archived ? 'palette.placeholder.archive' : 'palette.placeholder')}
			onkeydown={onKeydown}
			oninput={onInput}
			bind:this={inputEl}
			aria-label={tt('palette.search')}
			spellcheck="false"
			autocomplete="off"
		/>
		<kbd class="palette-hint">{inline ? '⌘K' : 'ESC'}</kbd>
	</div>
{/snippet}

{#snippet resultsInner()}
	{#if query.trim() && totalResults === 0}
		<div class="palette-empty">
			{tt('palette.noResults')}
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
								onclick={() => selectResult({ route: group.route(result) })}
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
{/snippet}

{#if inline}
	<div class="palette palette--inline">
		{@render inputRow()}
	</div>
{:else if open}
	<div class="backdrop" onclick={close} role="presentation"></div>
	<div class="palette palette--modal" role="dialog" aria-label={tt('palette.title')}>
		{@render inputRow()}
	</div>
{/if}

<div class="palette-pop" popover="auto" bind:this={popEl} id={popId} role="presentation">
	{@render resultsInner()}
</div>

<style>
	.backdrop {
		position: fixed;
		inset: 0;
		background: color-mix(in srgb, var(--ink) 35%, transparent);
		z-index: var(--z-overlay, 200);
		backdrop-filter: blur(2px);
	}

	.palette--modal {
		position: fixed;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		width: min(90vw, 560px);
		z-index: calc(var(--z-overlay, 200) + 1);
	}

	.palette--inline {
		position: relative;
		width: 100%;
	}

	.palette-input-wrap {
		display: flex;
		align-items: center;
		gap: .75rem;
		padding: .95rem 1.25rem;
		background: var(--parch-l);
		border: 1.5px solid var(--border);
		border-radius: var(--radius-lg);
		box-shadow: var(--shadow-sm) inset;
		color: var(--ink-f);
		transition: all var(--t-norm);

		&:focus-within {
			border-color: var(--gold);
			box-shadow: var(--shadow-md);
		}

		& .palette-search-icon {
			flex-shrink: 0;
			width: 1.1rem;
			height: 1.1rem;
			color: var(--ink-f);
		}

		& .palette-input {
			flex: 1;
			min-width: 0;
			font-family: var(--font-mono);
			font-size: var(--text-sm);
			color: var(--ink);
			background: transparent;
			border: none;
			outline: none;
			padding: .25rem 0;

			&::placeholder { color: var(--ink-f); }
		}

		& .palette-hint {
			flex-shrink: 0;
			font-family: var(--font-smallcaps);
			font-size: var(--text-xs);
			color: var(--ink-f);
			opacity: .55;
			letter-spacing: .08em;

			/* Touch devices have no keyboard shortcut; the hint would only crop the placeholder. */
			@media (pointer: coarse) { display: none; }
		}
	}

	/*
	 * No `display` here on purpose — the UA popover stylesheet supplies
	 * `display: none` while closed; declaring it here for the base state
	 * would win over that rule and leave the (empty, but still laid out
	 * and painted) box visible even when `:popover-open` is false.
	 */
	.palette-pop {
		position: fixed;
		inset: unset;
		top: 0;
		left: 0;
		margin: 0;
		flex-direction: column;
		gap: .3rem;
		max-height: min(60vh, 420px);
		overflow-y: auto;
		background: var(--parch-l);
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		box-shadow: var(--shadow-xl);
		padding: .6rem;
		scrollbar-width: thin;
		scrollbar-color: var(--parch-dk) transparent;

		&:popover-open {
			display: flex;
		}

		&::-webkit-scrollbar { width: 6px; }
		&::-webkit-scrollbar-track { background: transparent; }
		&::-webkit-scrollbar-thumb {
			background: var(--parch-dk);
			border-radius: var(--radius-full);
		}

		&::backdrop {
			background: transparent;
		}

		& .palette-empty {
			padding: 1.25rem 1rem;
			color: var(--ink-f);
			font-size: var(--text-xs);
			text-align: center;
		}

		& .palette-results {
			display: flex;
			flex-direction: column;
			gap: .3rem;
		}

		& .palette-group {
			display: flex;
			flex-direction: column;
			gap: .05rem;

			& + .palette-group {
				margin-top: .2rem;
				padding-top: .5rem;
				border-top: 1px solid var(--border);
			}
		}

		& .palette-group-label {
			padding: .2rem .6rem .35rem;
			font-family: var(--font-smallcaps);
			font-size: var(--text-2xs);
			letter-spacing: .14em;
			color: var(--gold);
			opacity: .85;
		}

		& .palette-item {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: .75rem;
			width: 100%;
			padding: .6rem .75rem;
			border: none;
			border-radius: var(--radius-md);
			background: transparent;
			color: var(--ink);
			font-size: var(--text-xs);
			cursor: pointer;
			text-align: left;
			transition: background var(--t-fast), color var(--t-fast);

			&:hover,
			&.palette-item--active {
				background: color-mix(in srgb, var(--red) 8%, transparent);

				& .palette-item-primary { color: var(--red-dk); }
			}

			&:focus-visible {
				outline: 2px solid var(--gold);
				outline-offset: -2px;
			}
		}

		& .palette-item-primary {
			font-family: var(--font-mono);
			font-size: var(--text-sm);
			color: var(--ink);
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
			transition: color var(--t-fast);
		}

		& .palette-item-secondary {
			font-size: var(--text-xs);
			color: var(--ink-f);
			opacity: .8;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
			max-width: 45%;
			flex-shrink: 0;
		}
	}
</style>

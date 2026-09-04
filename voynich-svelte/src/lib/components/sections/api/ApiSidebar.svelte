<script>
	import { tt } from '$lib/i18n/locale.svelte.js';

	/** @type {{
	 *   categories: import('./api.data.js').ApiCategory[],
	 *   activeEndpoint: string,
	 *   filterText: string,
	 *   onSelect: (id: string) => void,
	 * }} */
	let { categories, activeEndpoint, filterText = $bindable(''), onSelect } = $props();
</script>

<div class="api-sidebar-inner">
	<div class="sidebar-search">
		<svg class="search-icon" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
		<input
			class="search-input"
			type="search"
			placeholder={tt('api.sidebar.search')}
			bind:value={filterText}
			aria-label={tt('api.sidebar.search')}
		/>
	</div>

	<button class="ov-item" class:active={activeEndpoint === ''} onclick={() => onSelect('')} type="button">
		{tt('api.sidebar.overview')}
	</button>

	<nav class="sidebar-nav">
		{#each categories as cat (cat.id)}
			<div class="nav-group">
				<div class="nav-group-label">{cat.label}</div>
				{#each cat.endpoints as ep (ep.id)}
					<button
						class="ep-item ep-item--{cat.color}"
						class:active={activeEndpoint === ep.id}
						onclick={() => onSelect(ep.id)}
						type="button"
					>
						<span class="ep-method">{ep.method}</span>
						<span class="ep-path">{ep.path}</span>
					</button>
				{/each}
			</div>
		{:else}
			<p class="nav-empty">{tt('api.sidebar.empty')}</p>
		{/each}
	</nav>
</div>

<style>
	.api-sidebar-inner {
		display: flex;
		flex-direction: column;
		height: 100%;
		min-height: 0;
		overflow: hidden;
	}

	.sidebar-search {
		position: relative;
		padding: 1.2rem 1rem .8rem;
		flex-shrink: 0;

		& .search-icon {
			position: absolute;
			left: 1.5rem;
			top: 50%;
			transform: translateY(-50%);
			color: var(--ink-f);
			pointer-events: none;
		}
	}

	.search-input {
		width: 100%;
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		color: var(--ink);
		background: var(--parch-l);
		border: 1px solid var(--parch-dk);
		padding: .45rem .6rem .45rem 2rem;
		outline: none;

		&::placeholder { color: var(--ink-f); }

		&:focus {
			border-color: var(--gold);
			background: var(--glass-xl);
		}
	}

	.ov-item {
		display: block;
		width: 100%;
		text-align: left;
		padding: .5rem 1.2rem;
		margin-bottom: .4rem;
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .1em;
		text-transform: uppercase;
		color: var(--ink-l);
		border: none;
		border-left: 2px solid transparent;
		background: transparent;
		cursor: pointer;
		flex-shrink: 0;
		transition: all var(--t-norm);

		&:hover {
			background: var(--tint-xs);
			color: var(--ink);
		}

		&.active {
			background: color-mix(in srgb, var(--red) 7%, transparent);
			color: var(--red);
			border-left-color: var(--red);
		}
	}

	.sidebar-nav {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		overflow-x: hidden;
		padding-bottom: 1rem;

		&::-webkit-scrollbar { width: 4px; }
	}

	.nav-group {
		margin-bottom: .3rem;
	}

	.nav-group-label {
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .12em;
		text-transform: uppercase;
		color: var(--ink-f);
		padding: .8rem 1.2rem .3rem;
	}

	.nav-empty {
		font-size: var(--text-xs);
		color: var(--ink-f);
		font-style: italic;
		padding: .5rem 1.2rem;
	}

	.ep-item {
		display: flex;
		align-items: baseline;
		gap: .5rem;
		width: 100%;
		min-width: 0;
		text-align: left;
		padding: .4rem 1.2rem;
		border: none;
		border-left: 2px solid transparent;
		background: transparent;
		font: inherit;
		cursor: pointer;
		transition: all var(--t-norm);

		&:hover {
			background: var(--tint-xs);
		}

		&.active {
			background: color-mix(in srgb, var(--ink) 6%, transparent);
			border-left-color: var(--gold);
		}

		& .ep-method {
			font-family: var(--font-mono);
			font-size: var(--text-2xs);
			font-weight: 700;
			letter-spacing: .04em;
			flex-shrink: 0;
		}

		&.ep-item--red   .ep-method { color: var(--red); }
		&.ep-item--blue  .ep-method { color: var(--blue); }
		&.ep-item--green .ep-method { color: var(--green); }
		&.ep-item--gold  .ep-method { color: var(--gold); }
		&.ep-item--default .ep-method { color: var(--ink-f); }

		& .ep-path {
			flex: 1 1 auto;
			min-width: 0;
			font-family: var(--font-mono);
			font-size: var(--text-mono);
			color: var(--ink-l);
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}

		&.active .ep-path {
			color: var(--ink);
		}
	}
</style>

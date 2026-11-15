<script>
	import { tt } from '$lib/i18n/locale.svelte.js';

	/** @typedef {{ level: 'pass'|'warn'|'fail'|'neutral'|'pending', label: string }} ValidationStatus */

	/** @type {{
	 *   items: Array<{ id: string, label: string, archived?: boolean, status: ValidationStatus }>,
	 *   activeSection: string,
	 *   filterText: string,
	 *   onSelect: (id: string) => void,
	 * }} */
	let { items, activeSection, filterText = $bindable(''), onSelect } = $props();
</script>

<div class="val-sidebar-inner">
	<div class="sidebar-search">
		<svg class="search-icon" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
		<input
			class="search-input"
			type="search"
			placeholder={tt('val.sidebar.search')}
			bind:value={filterText}
			aria-label={tt('val.sidebar.search')}
		/>
	</div>

	<button class="ov-item" class:active={activeSection === ''} onclick={() => onSelect('')} type="button">
		{tt('val.sidebar.overview')}
	</button>

	<nav class="sidebar-nav">
		{#each items as item (item.id)}
			<button
				class="val-item"
				class:active={activeSection === item.id}
				onclick={() => onSelect(item.id)}
				type="button"
			>
				<span class="val-label">{item.label}</span>
				{#if item.archived}
					<span class="val-tag" title={tt('val.archived.tag')}>{tt('val.archived.short')}</span>
				{/if}
				<span class="val-badge val-badge--{item.status.level}">{item.status.label}</span>
			</button>
		{:else}
			<p class="nav-empty">{tt('val.sidebar.empty')}</p>
		{/each}
	</nav>
</div>

<style>
	.val-sidebar-inner {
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

	.nav-empty {
		font-size: var(--text-xs);
		color: var(--ink-f);
		font-style: italic;
		padding: .5rem 1.2rem;
	}

	.val-item {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: .5rem;
		width: 100%;
		min-width: 0;
		text-align: left;
		padding: .5rem 1.2rem;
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

		& .val-label {
			flex: 1 1 auto;
			min-width: 0;
			font-family: var(--font-smallcaps);
			font-size: var(--text-xs);
			letter-spacing: .06em;
			color: var(--ink-l);
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}

		&.active .val-label {
			color: var(--ink);
		}

		& .val-tag {
			flex-shrink: 0;
			padding: .05rem .4rem;
			border: 1px solid var(--parch-dk);
			border-radius: var(--radius-full);
			font-family: var(--font-smallcaps);
			font-size: var(--text-2xs);
			letter-spacing: .06em;
			color: var(--ink-f);
			white-space: nowrap;
		}

		& .val-badge {
			flex-shrink: 0;
			font-family: var(--font-mono);
			font-size: var(--text-2xs);
			font-weight: 700;
			letter-spacing: .04em;
			white-space: nowrap;
		}

		& .val-badge.val-badge--pass    { color: var(--green); }
		& .val-badge.val-badge--warn    { color: var(--gold); }
		& .val-badge.val-badge--fail    { color: var(--red); }
		& .val-badge.val-badge--neutral { color: var(--ink-f); font-weight: 400; }
		& .val-badge.val-badge--pending { color: var(--ink-f); font-weight: 400; }
	}
</style>

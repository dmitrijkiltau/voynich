<script>
	import { STATS } from '$lib';
	import { page } from '$app/stores';
	import { getNavTree } from '$lib/components/nav.data.js';
	import { getLocale, tt, link } from '$lib/i18n/locale.svelte.js';
	import LanguageSwitcher from '$lib/components/LanguageSwitcher.svelte';

	let menuOpen = $state(false);

	const NAV_ROUTES = $derived(getNavTree(getLocale()).filter((item) => item.href !== link('/')));

	/**
	 * @param {{ label: string, href: string, match?: string }} item
	 */
	function isActive(item) {
		const path = $page.url.pathname;
		if (path === item.href || path.startsWith(item.href + '/')) return true;
		if (item.match && path.startsWith(item.match + '/')) return true;
		return false;
	}

	function openPalette() {
		window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
	}
</script>

<header class="site-header">
	<div class="header-inner">
		<a href={link('/')} class="brand">
			<span class="brand-name">Voynich</span>
			<span class="brand-badge">v{STATS.version}</span>
		</a>

		<nav class="header-nav" class:open={menuOpen} aria-label={tt('header.nav')}>
			{#each NAV_ROUTES as item (item.href)}
				<a
					href={item.href}
					class="nav-link"
					class:nav-link-active={isActive(item)}
					aria-current={isActive(item) ? 'page' : undefined}
					onclick={() => (menuOpen = false)}
				>{item.label}</a>
			{/each}
		</nav>

		<div class="header-actions">
			<button class="search-btn" onclick={openPalette} aria-label={tt('header.search.open')}>
				<span class="search-placeholder">{tt('header.search')}…</span>
				<kbd class="search-kbd">⌘K</kbd>
			</button>
			<LanguageSwitcher />
			<button
				class="menu-toggle"
				onclick={() => (menuOpen = !menuOpen)}
				aria-label={tt('header.nav.toggle')}
				aria-expanded={menuOpen}
			>
				{menuOpen ? '✕' : '☰'}
			</button>
		</div>
	</div>
</header>

{#if menuOpen}
	<div class="menu-overlay" onclick={() => (menuOpen = false)} aria-hidden="true"></div>
{/if}

<style>
	.site-header {
		position: sticky;
		top: 0;
		z-index: var(--z-nav);
		background: var(--parch-d);
		border-bottom: 1px solid var(--border);
		backdrop-filter: blur(8px);
	}

	.header-inner {
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: center;
		justify-content: space-between;
		gap: 1.5rem;
		max-width: var(--site-max);
		margin: 0 auto;
		padding: 0 2.5rem;
		height: var(--nav-h, 52px);

		@media (max-width: 768px)  {
			grid-template-columns: auto auto;
			padding: 0 1rem;
			gap: .8rem;
		}
	}

	.brand {
		display: flex;
		align-items: center;
		gap: .45rem;
		text-decoration: none;
		flex-shrink: 0;
	}

	.brand-name {
		font-family: var(--font-display);
		font-size: var(--text-base);
		color: var(--red);
		line-height: 1;
	}

	.brand-badge {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		color: var(--ink-f);
		background: var(--parch);
		border: 1px solid var(--parch-dk);
		padding: .1rem .35rem;
		letter-spacing: .03em;
	}

	.header-nav {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: .2rem;

		@media (max-width: 768px) {
			display: none;
			position: fixed;
			top: var(--nav-h, 52px);
			left: 0;
			right: 0;
			flex-direction: column;
			align-items: stretch;
			background: var(--parch-d);
			border-bottom: 1px solid var(--border);
			padding: .5rem;
			gap: .2rem;
			z-index: var(--z-nav);

			&.open { display: flex; }
		}
	}

	.nav-link {
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .1em;
		color: var(--ink-l);
		text-decoration: none;
		padding: .35rem .7rem;
		transition: background var(--t-norm), color var(--t-norm);

		&:hover {
			background: var(--parch);
			color: var(--ink);
		}

		@media (max-width: 768px) {
			padding: .6rem 1rem;
		}
	}

	.nav-link-active {
		background: var(--parch);
		color: var(--red);
		font-weight: 600;
	}

	.header-actions {
		display: flex;
		align-items: center;
		gap: .5rem;
		flex-shrink: 0;
	}

	.search-btn {
		display: inline-flex;
		align-items: center;
		gap: .5rem;
		padding: .3rem .65rem;
		background: var(--parch);
		border: 1px solid var(--border);
		cursor: pointer;
		transition: all var(--t-norm);
		font-family: var(--font-serif);

		&:hover {
			border-color: var(--gold);
			background: color-mix(in srgb, var(--parch) 70%, transparent);
		}

		& .search-placeholder {
			font-size: var(--text-xs);
			color: var(--ink-f);

			@media (max-width: 480px) { display: none; }
		}

		& .search-kbd {
			font-family: var(--font-mono);
			font-size: var(--text-mono);
			line-height: 1;
			color: var(--ink-f);
			background: var(--parch-d);
			border: 1px solid var(--parch-dk);
			padding: .65em .5rem 0.5em;
			white-space: nowrap;
		}
	}

	.menu-toggle {
		display: none;
		width: 36px;
		height: 36px;
		align-items: center;
		justify-content: center;
		font-size: var(--text-base);
		color: var(--ink-l);
		border: 1px solid var(--parch-dk);
		background: var(--glass-md);
		cursor: pointer;
		transition: all var(--t-norm);

		&:hover {
			background: var(--glass-xl);
			color: var(--ink);
		}

		@media (max-width: 768px) { display: flex; }
	}

	.menu-overlay {
		display: block;
		position: fixed;
		inset: 0;
		top: var(--nav-h, 52px);
		background: color-mix(in srgb, var(--ink) 25%, transparent);
		z-index: calc(var(--z-nav) - 1);
	}

	@media print {
		.site-header,
		.menu-overlay { display: none !important; }
	}
</style>

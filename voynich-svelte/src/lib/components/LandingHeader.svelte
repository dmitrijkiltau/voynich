<script>
	import { page } from '$app/stores';
	import { getNavTree } from '$lib/components/nav.data.js';
	import { getLocale, tt, link } from '$lib/i18n/locale.svelte.js';
	import { sidebar } from '$lib/sidebar.svelte.js';
	import LanguageSwitcher from '$lib/components/LanguageSwitcher.svelte';
	import ValidationSidebar from '$lib/components/sections/validierung/ValidationSidebar.svelte';
	import ApiSidebar from '$lib/components/sections/api/ApiSidebar.svelte';

	let menuOpen = $state(false);

	const NAV_ROUTES = $derived(getNavTree(getLocale()).filter((item) => item.href !== link('/')));

	const hasSidebar = $derived(sidebar.page === 'validation' || sidebar.page === 'api');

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
			<span class="brand-tagline">{tt('header.brand.tagline')}</span>
		</a>

		<nav class="header-nav" class:open={menuOpen} class:has-sidebar={hasSidebar} aria-label={tt('header.nav')}>
			{#each NAV_ROUTES as item (item.href)}
				<a
					href={item.href}
					class="nav-link"
					class:nav-link-active={isActive(item)}
					aria-current={isActive(item) ? 'page' : undefined}
					onclick={() => (menuOpen = false)}
				>{item.label}</a>
			{/each}

			{#if menuOpen && sidebar.page === 'validation'}
				<div class="mobile-sidebar">
					<div class="mobile-sidebar-heading">{tt('page.validation.title')}</div>
					<ValidationSidebar
						items={sidebar.items}
						activeSection={sidebar.active}
						bind:filterText={sidebar.filter}
						onSelect={(id) => { sidebar.onSelect(id); menuOpen = false; }}
					/>
				</div>
			{:else if menuOpen && sidebar.page === 'api'}
				<div class="mobile-sidebar">
					<div class="mobile-sidebar-heading">{tt('api.page.title')}</div>
					<ApiSidebar
						categories={sidebar.categories}
						activeEndpoint={sidebar.active}
						bind:filterText={sidebar.filter}
						onSelect={(id) => { sidebar.onSelect(id); menuOpen = false; }}
					/>
				</div>
			{/if}
		</nav>

		<div class="header-actions">
			<button class="search-btn" onclick={openPalette} aria-label={tt('header.search.open')}>
				<svg class="search-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
					<circle cx="8.5" cy="8.5" r="6" />
					<line x1="13.2" y1="13.2" x2="18" y2="18" stroke-linecap="round" />
				</svg>
				<span class="search-placeholder">{tt('header.search')}</span>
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
		background: var(--parch-l);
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
		flex-direction: column;
		gap: 0;
		text-decoration: none;
		flex-shrink: 0;
		line-height: 1.15;
	}

	.brand-name {
		font-family: var(--font-serif);
		font-weight: 700;
		font-size: var(--text-md);
		line-height: 28px;
		color: var(--ink);
	}

	.brand-tagline {
		font-family: var(--font-ui);
		font-size: var(--text-2xs);
		font-weight: 500;
		line-height: 17px;
		letter-spacing: .1em;
		text-transform: uppercase;
		color: var(--ink-l);
		margin-top: -.25rem;

		@media (max-width: 768px) { display: none; }
	}

	.header-nav {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 2rem;

		@media (max-width: 768px) {
			display: none;
			position: fixed;
			top: var(--nav-h, 52px);
			left: 0;
			right: 0;
			flex-direction: column;
			align-items: stretch;
			background: var(--parch-l);
			border-bottom: 1px solid var(--border);
			padding: .5rem;
			gap: .2rem;
			z-index: var(--z-nav);

			&.open { display: flex; }

			&.open.has-sidebar {
				height: calc(100dvh - var(--nav-h, 52px));
				overflow: hidden;
			}
		}
	}

	.mobile-sidebar {
		display: flex;
		flex-direction: column;
		flex: 1 1 auto;
		min-height: 0;
		overflow: hidden;
		padding-top: .4rem;

		& :global(.val-sidebar-inner),
		& :global(.api-sidebar-inner) {
			height: 100%;
		}

		@media (min-width: 769px) { display: none; }
	}

	.mobile-sidebar-heading {
		flex-shrink: 0;
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .12em;
		text-transform: uppercase;
		color: var(--ink-f);
		padding: .4rem 1.2rem .2rem;
	}

	.nav-link {
		font-family: var(--font-ui);
		font-size: var(--text-xs);
		font-weight: 500;
		line-height: 20px;
		color: var(--ink);
		text-decoration: none;
		padding: .25rem 0;
		border-bottom: 2px solid transparent;
		transition: color var(--t-norm), border-color var(--t-norm);

		&:hover {
			color: var(--red);
			border-bottom-color: var(--red);
		}

		@media (max-width: 768px) {
			padding: .6rem 1rem;
			border-bottom: none;
			border-radius: var(--radius-md);

			&:hover { background: var(--parch); border-bottom-color: transparent; }
		}
	}

	.nav-link-active {
		background: transparent;
		color: var(--red);
		font-weight: 600;
		border-bottom-color: var(--red);

		@media (max-width: 768px) {
			background: var(--parch);
			border-bottom-color: transparent;
		}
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
		gap: .4rem;
		padding: .35rem .75rem .25rem;
		background: transparent;
		border: 1px solid var(--border);
		border-radius: var(--radius-full);
		cursor: pointer;
		transition: all var(--t-norm);
		font-family: var(--font-ui);

		&:hover {
			border-color: var(--gold);
			background: var(--parch);
		}

		& .search-icon {
			width: 14px;
			height: 14px;
			color: var(--ink-f);
			flex-shrink: 0;
		}

		& .search-placeholder {
			font-size: var(--text-xs);
			letter-spacing: .06em;
			color: var(--ink-f);

			@media (max-width: 480px) { display: none; }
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
		border-radius: var(--radius-full);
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

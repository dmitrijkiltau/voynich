<script>
	import { pageTitle } from '$lib';
	import { getLocale, tt } from '$lib/i18n/locale.svelte.js';
	import { onMount } from 'svelte';
	import PageFooter from '$lib/components/PageFooter.svelte';
	import ApiSidebar from '$lib/components/sections/api/ApiSidebar.svelte';
	import EndpointCard from '$lib/components/sections/api/EndpointCard.svelte';
	import DataTable from '$lib/components/DataTable.svelte';
	import { resolveApiData } from '$lib/components/sections/api/api.data.js';
	import { sidebar } from '$lib/sidebar.svelte.js';

	const categories = $derived(resolveApiData(getLocale()));

	const filteredCategories = $derived.by(() => {
		const q = sidebar.filter.trim().toLowerCase();
		if (!q) return categories;
		return categories.map((cat) => ({
			...cat,
			endpoints: cat.endpoints.filter(
				(ep) => ep.path.toLowerCase().includes(q) || ep.short.toLowerCase().includes(q) || cat.label.toLowerCase().includes(q)
			),
		})).filter((cat) => cat.endpoints.length > 0);
	});

	const totalEndpoints = $derived(categories.reduce((n, cat) => n + cat.endpoints.length, 0));

	/** @param {string} id */
	function scrollToSection(id) {
		sidebar.active = id;
		history.replaceState(null, '', id ? `#${id}` : window.location.pathname);
		document.getElementById(id || 'api-overview')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	}

	$effect(() => {
		sidebar.page = 'api';
		sidebar.onSelect = scrollToSection;
		return () => { sidebar.page = null; };
	});

	$effect(() => {
		sidebar.categories = filteredCategories;
	});

	onMount(() => {
		const hash = window.location.hash.slice(1);
		if (hash) {
			sidebar.active = hash;
			requestAnimationFrame(() => {
				document.getElementById(hash)?.scrollIntoView({ block: 'start' });
			});
		}
	});

	$effect(() => {
		const ids = filteredCategories.flatMap((cat) => cat.endpoints.map((ep) => ep.id));
		const targets = /** @type {HTMLElement[]} */ (
			['api-overview', ...ids].map((id) => document.getElementById(id)).filter(Boolean)
		);
		if (!targets.length) return;

		// Deterministic scrollspy: pick the last section whose top has passed the
		// detection line. Avoids the flicker an IntersectionObserver threshold
		// causes when two short sections are briefly in-band at the same time.
		// Same approach as in ValidationPage.
		function updateActive() {
			const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 0;
			const line = navH + 32;
			let current = targets[0];
			for (const el of targets) {
				if (el.getBoundingClientRect().top - line <= 0) current = el;
				else break;
			}
			sidebar.active = current.id === 'api-overview' ? '' : current.id;
			const hash = current.id === 'api-overview' ? '' : `#${current.id}`;
			if (window.location.hash !== hash) history.replaceState(null, '', hash || window.location.pathname);
		}

		let ticking = false;
		function onScroll() {
			if (ticking) return;
			ticking = true;
			requestAnimationFrame(() => {
				updateActive();
				ticking = false;
			});
		}

		updateActive();
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onScroll);
		return () => {
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onScroll);
		};
	});
</script>

<svelte:head>
	<title>{pageTitle(getLocale(), tt('api.page.title'))}</title>
	<meta name="description" content={tt('api.page.desc')} />
</svelte:head>

<div class="api-shell">
	<aside class="api-sidebar" aria-label={tt('api.endpoints.sub')}>
		<ApiSidebar categories={filteredCategories} activeEndpoint={sidebar.active} bind:filterText={sidebar.filter} onSelect={scrollToSection} />
	</aside>

	<main class="api-main">
		<section class="page-overview" id="api-overview">
			<h1 class="overview-title">API</h1>
			<p class="overview-sub">{totalEndpoints} {tt('api.endpoints.sub')}</p>

			<p class="overview-intro">{@html tt('api.overview.intro')}</p>

			<h2 class="ep-h">{tt('api.general')}</h2>
			<DataTable class="api-table">
				<tbody>
					<tr><td>CORS</td><td>{@html tt('api.generalTable.cors')}</td></tr>
					<tr><td>Caching</td><td>{@html tt('api.generalTable.caching')}</td></tr>
					<tr><td>Content-Type</td><td>{@html tt('api.generalTable.contentType')}</td></tr>
					<tr><td>{tt('api.generalTable.errors.label')}</td><td>{@html tt('api.generalTable.errors')}</td></tr>
				</tbody>
			</DataTable>
		</section>

		{#each filteredCategories as cat (cat.id)}
			<section class="cat-section" id={cat.id}>
				<h2 class="cat-heading">{cat.label}</h2>
				{#each cat.endpoints as ep (ep.id)}
					<EndpointCard endpoint={ep} badgeVariant={cat.color} badgeLabel={cat.badge} />
				{/each}
			</section>
		{:else}
			<p class="no-results">{tt('api.noResults', { q: sidebar.filter })}</p>
		{/each}

		<PageFooter />
	</main>
</div>

<style>
	.api-shell {
		display: grid;
		grid-template-columns: var(--sidebar-w) 1fr;
		min-height: 100dvh;

		@media (max-width: 768px) {
			grid-template-columns: 1fr;
		}
	}

	.api-sidebar {
		position: sticky;
		top: var(--nav-h);
		height: calc(100dvh - var(--nav-h));
		background: var(--parch-l);
		border-right: 1px solid var(--border);
		z-index: var(--z-sidebar);

		@media (max-width: 768px) {
			display: none;
		}
	}

	.api-main {
		min-width: 0;
		padding: 3rem 3.5rem 2rem;
		max-width: calc(var(--content-max) + 36rem);

		@media (max-width: 1100px) { padding: 2rem 2rem 1.5rem; }
		@media (max-width: 768px)  { padding: 1.5rem 1rem 1rem; }
	}

	.cat-section {
		scroll-margin-top: 1.5rem;
		margin-bottom: 3rem;
	}

	.cat-heading {
		font-family: var(--font-display);
		font-size: var(--text-xl);
		font-weight: 700;
		color: var(--ink);
		margin: 0 0 1.4rem;
		padding-bottom: .5rem;
		border-bottom: 1px solid var(--parch-dk);
	}

	.cat-section :global(.endpoint + .endpoint) {
		margin-top: 2.4rem;
		padding-top: 2.4rem;
		border-top: 1px solid var(--parch-dk);
	}
</style>

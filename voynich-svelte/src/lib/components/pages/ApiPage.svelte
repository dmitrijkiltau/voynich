<script>
	import { pageTitle } from '$lib';
	import { getLocale, tt } from '$lib/i18n/locale.svelte.js';
	import { onMount } from 'svelte';
	import PageFooter from '$lib/components/PageFooter.svelte';
	import Section from '$lib/components/Section.svelte';
	import ApiSidebar from '$lib/components/sections/api/ApiSidebar.svelte';
	import EndpointCard from '$lib/components/sections/api/EndpointCard.svelte';
	import DataTable from '$lib/components/DataTable.svelte';
	import InfoCard from '$lib/components/InfoCard.svelte';
	import { resolveApiData } from '$lib/components/sections/api/api.data.js';
	import { sidebar } from '$lib/sidebar.svelte.js';
	import { restoreScrollFromHash, scrollToSection, watchSectionScroll } from '$lib/section-scrollspy.svelte.js';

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
	function selectSection(id) {
		scrollToSection(id, 'api-overview');
	}

	$effect(() => {
		sidebar.page = 'api';
		sidebar.onSelect = selectSection;
		return () => { sidebar.page = null; };
	});

	$effect(() => {
		sidebar.categories = filteredCategories;
	});

	onMount(restoreScrollFromHash);

	watchSectionScroll(() => filteredCategories.flatMap((cat) => cat.endpoints.map((ep) => ep.id)), 'api-overview');
</script>

<svelte:head>
	<title>{pageTitle(getLocale(), tt('api.page.title'))}</title>
	<meta name="description" content={tt('api.page.desc')} />
</svelte:head>

<div class="api-shell">
	<aside class="api-sidebar" aria-label={tt('api.endpoints.sub')}>
		<ApiSidebar categories={filteredCategories} activeEndpoint={sidebar.active} bind:filterText={sidebar.filter} onSelect={selectSection} />
	</aside>

	<main class="api-main">
		<Section id="api-overview" wide>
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
		</Section>

		{#each filteredCategories as cat (cat.id)}
			<Section id={cat.id} class="cat-section" wide>
				<h2 class="cat-heading">{cat.label}</h2>
				{#if cat.archived}
					<InfoCard tone="red" size="sm" class="cat-archived"><p>{cat.archived}</p></InfoCard>
				{/if}
				{#each cat.endpoints as ep (ep.id)}
					<EndpointCard endpoint={ep} badgeVariant={cat.color} badgeLabel={cat.badge} />
				{/each}
			</Section>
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

		/* Anchor-jump breathing room — Section itself doesn't set this. */
		:global(.section-outer) {
			scroll-margin-top: 1.5rem;
		}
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

	:global(.cat-section .cat-archived) {
		margin-bottom: 1.4rem;
	}

	:global(.cat-section .endpoint + .endpoint) {
		margin-top: 2.4rem;
		padding-top: 2.4rem;
		border-top: 1px solid var(--parch-dk);
	}
</style>

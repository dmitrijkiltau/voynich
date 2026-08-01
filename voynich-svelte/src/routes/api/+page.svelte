<script>
	import { pageTitle } from '$lib';
	import { onMount } from 'svelte';
	import PageFooter from '$lib/components/PageFooter.svelte';
	import ApiSidebar from '$lib/components/sections/api/ApiSidebar.svelte';
	import EndpointCard from '$lib/components/sections/api/EndpointCard.svelte';
	import { API_CATEGORIES } from '$lib/components/sections/api/api.data.js';

	/** @type {string} */
	let activeEndpoint = $state('');

	/** @type {string} */
	let filterText = $state('');

	const filteredCategories = $derived.by(() => {
		const q = filterText.trim().toLowerCase();
		if (!q) return API_CATEGORIES;
		return API_CATEGORIES.map((cat) => ({
			...cat,
			endpoints: cat.endpoints.filter(
				(ep) => ep.path.toLowerCase().includes(q) || ep.short.toLowerCase().includes(q) || cat.label.toLowerCase().includes(q)
			),
		})).filter((cat) => cat.endpoints.length > 0);
	});

	const totalEndpoints = API_CATEGORIES.reduce((n, cat) => n + cat.endpoints.length, 0);

	/** @param {string} id */
	function scrollToSection(id) {
		activeEndpoint = id;
		history.replaceState(null, '', id ? `#${id}` : window.location.pathname);
		document.getElementById(id || 'api-overview')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	}

	onMount(() => {
		const hash = window.location.hash.slice(1);
		if (hash) {
			activeEndpoint = hash;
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
		function updateActive() {
			const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 0;
			const line = navH + 32;
			let current = targets[0];
			for (const el of targets) {
				if (el.getBoundingClientRect().top - line <= 0) current = el;
				else break;
			}
			activeEndpoint = current.id === 'api-overview' ? '' : current.id;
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
	<title>{pageTitle('API')}</title>
	<meta name="description" content="JSON-API für das Voynich-Manuskript — alle Endpunkte dokumentiert, mit Live-Test direkt im Browser." />
</svelte:head>

<div class="api-shell">
	<aside class="api-sidebar" aria-label="API-Endpunkte">
		<ApiSidebar categories={filteredCategories} {activeEndpoint} bind:filterText onSelect={scrollToSection} />
	</aside>

	<main class="api-main">
		<section class="api-overview" id="api-overview">
			<h1 class="overview-title">API</h1>
			<p class="overview-sub">{totalEndpoints} JSON-Endpunkte — dokumentiert und live testbar</p>

			<p class="overview-intro">Die Voynich-Entzifferungssystem-Anwendung stellt JSON-API-Endpunkte zur Verfügung. Alle Endpunkte geben <code>Content-Type: application/json</code> zurück und setzen <code>Access-Control-Allow-Origin: *</code>. Jeder Endpunkt kann direkt in dieser Dokumentation ausgeführt werden — ohne externes Tool.</p>

			<h2 class="ep-h">Allgemeine Hinweise</h2>
			<table class="dt api-table">
				<tbody>
					<tr><td>CORS</td><td>Alle Endpunkte setzen <code>Access-Control-Allow-Origin: *</code>.</td></tr>
					<tr><td>Caching</td><td>Deterministische Endpunkte (<code>/api/cut</code>, <code>/api/gibberish/protocol</code>, <code>/api/gibberish/run</code>) cachen Ergebnisse pro <code>(seed, parameter)</code>-Kombination in einem In-Memory-Cache (max. 50 Einträge).</td></tr>
					<tr><td>Content-Type</td><td><code>application/json; charset=utf-8</code></td></tr>
					<tr><td>Fehler</td><td><code>400</code> bei ungültigen Parametern, <code>500</code> bei internen Fehlern. Das Fehlerobjekt enthält ein <code>error</code>-Feld.</td></tr>
				</tbody>
			</table>
		</section>

		{#each filteredCategories as cat (cat.id)}
			<section class="cat-section" id={cat.id}>
				<h2 class="cat-heading">{cat.label}</h2>
				{#each cat.endpoints as ep (ep.id)}
					<EndpointCard endpoint={ep} badgeVariant={cat.color} badgeLabel={cat.badge} />
				{/each}
			</section>
		{:else}
			<p class="no-results">Keine Endpunkte gefunden für „{filterText}“.</p>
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
		background: var(--parch-d);
		border-right: 1px solid var(--border);
		z-index: var(--z-sidebar);

		@media (max-width: 768px) {
			position: static;
			height: auto;
			max-height: 60dvh;
		}
	}

	.api-main {
		min-width: 0;
		padding: 3rem 3.5rem 2rem;
		max-width: calc(var(--content-max) + 7rem);

		@media (max-width: 1100px) { padding: 2rem 2rem 1.5rem; }
		@media (max-width: 768px)  { padding: 1.5rem 1rem 1rem; }
	}

	.api-overview {
		scroll-margin-top: 1.5rem;
		margin-bottom: 2.5rem;

		& .overview-title {
			font-family: var(--font-display);
			font-size: var(--text-2xl);
			font-weight: 400;
			color: var(--red);
			margin: 0 0 .3rem;
		}

		& .overview-sub {
			font-family: var(--font-smallcaps);
			font-size: var(--text-xs);
			letter-spacing: .08em;
			color: var(--ink-f);
			margin-bottom: 1.6rem;
		}
	}

	.overview-intro {
		font-size: var(--text-sm);
		color: var(--ink-l);
		line-height: 1.7;
		margin-bottom: 1.4rem;

		& code {
			font-family: var(--font-mono);
			font-size: var(--text-mono);
			color: var(--ink-eva);
			background: color-mix(in srgb, var(--ink) 7%, transparent);
			border: 1px solid color-mix(in srgb, var(--ink) 12%, transparent);
			border-radius: var(--radius-sm);
			padding: .1em .4em;
		}
	}

	.ep-h {
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .12em;
		text-transform: uppercase;
		color: var(--ink-f);
		margin-bottom: .5rem;
		margin-top: 1.6rem;
	}

	.api-table {
		font-size: var(--text-xs);
		width: 100%;

		& td {
			padding: .35rem .6rem .35rem 0;
			vertical-align: top;
			line-height: 1.6;
			color: var(--ink-l);
		}

		& code {
			font-family: var(--font-mono);
			font-size: var(--text-mono);
			color: var(--ink-eva);
			background: color-mix(in srgb, var(--ink) 7%, transparent);
			border: 1px solid color-mix(in srgb, var(--ink) 12%, transparent);
			border-radius: var(--radius-sm);
			padding: .1em .4em;
		}

		& td:first-child {
			font-family: var(--font-smallcaps);
			font-size: var(--text-xs);
			letter-spacing: .1em;
			color: var(--ink-f);
			white-space: nowrap;
			width: 6rem;
		}
	}

	.cat-section {
		scroll-margin-top: 1.5rem;
		margin-bottom: 3rem;
	}

	.cat-heading {
		font-family: var(--font-display);
		font-size: var(--text-xl);
		font-weight: 400;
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

	.no-results {
		font-size: var(--text-xs);
		color: var(--ink-f);
		font-style: italic;
		padding: 1rem 0;
	}
</style>

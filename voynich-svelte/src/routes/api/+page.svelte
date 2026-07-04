<script>
	import { STATS } from '$lib';
	import { onMount } from 'svelte';
	import PageShell from '$lib/components/PageShell.svelte';
	import Chip from '$lib/components/Chip.svelte';
	import ApiCategorySection from '$lib/components/sections/api/ApiCategorySection.svelte';
	import { API_CATEGORIES } from '$lib/components/sections/api/api.data.js';

	const navItems = API_CATEGORIES.map((cat) => ({ id: cat.id, label: cat.label }));

	let activeSection = $state('core-tests');

	/** @type {string} */
	let activeEndpoint = $state('');

	/** @type {string} */
	let filterText = $state('');

	/**
	 * @param {string} id
	 */
	function toggleEndpoint(id) {
		if (activeEndpoint === id) {
			activeEndpoint = '';
			history.replaceState(null, '', window.location.pathname);
		} else {
			activeEndpoint = id;
			history.replaceState(null, '', `#${id}`);
			requestAnimationFrame(() => {
				document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
			});
		}
	}

	/**
	 * @param {string} id
	 * @param {string} catId
	 */
	function openEndpoint(id, catId) {
		activeEndpoint = id;
		activeSection = catId;
		history.replaceState(null, '', `#${id}`);
		requestAnimationFrame(() => {
			document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
		});
	}

	onMount(() => {
		const hash = window.location.hash.slice(1);
		if (!hash) return;
		for (const cat of API_CATEGORIES) {
			if (cat.endpoints.some((ep) => ep.id === hash)) {
				activeEndpoint = hash;
				activeSection = cat.id;
				return;
			}
		}
	});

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
</script>

<svelte:head>
	<title>API — Voynich Mapping {STATS.version}</title>
	<meta name="description" content="JSON-API für das Voynich-Manuskript — alle Endpunkte dokumentiert, mit Live-Test direkt im Browser." />
</svelte:head>

<PageShell
	bind:activeSection
	{navItems}
	headerKicker="Voynich-Manuskript · Version {STATS.version}"
	headerTitle="API"
	headerSubtitle="{totalEndpoints} JSON-Endpunkte — dokumentiert und live testbar"
>
	<section class="api-intro">
		<p>Die Voynich-Mapping-Anwendung stellt JSON-API-Endpunkte zur Verfügung. Alle Endpunkte geben <code>Content-Type: application/json</code> zurück und setzen <code>Access-Control-Allow-Origin: *</code>. Jeder Endpunkt kann direkt in dieser Dokumentation ausgeführt werden — ohne externes Tool.</p>

		<div class="filter-row">
			<input
				class="filter-input"
				type="search"
				placeholder="Endpunkte durchsuchen (Pfad oder Beschreibung)…"
				bind:value={filterText}
				aria-label="Endpunkte durchsuchen"
			/>
			{#if filterText}
				<button class="filter-clear" onclick={() => (filterText = '')} type="button">Zurücksetzen</button>
			{/if}
		</div>

		<div class="overview">
			{#each filteredCategories as cat (cat.id)}
				<div class="ov-col">
					<div class="ov-head ov-head--{cat.color}">
						{cat.label}
					</div>
					<div class="ov-body">
						{#each cat.endpoints as ep (ep.id)}
							<button class="ov-item" onclick={() => openEndpoint(ep.id, cat.id)}>
								<span class="http-method http-method--sm">{ep.method}</span>
								<span class="ov-path"><code>{ep.path}</code></span>
								<span class="ov-desc">{ep.short}</span>
							</button>
						{/each}
					</div>
				</div>
			{:else}
				<p class="ov-empty">Keine Endpunkte gefunden für „{filterText}“.</p>
			{/each}
		</div>
	</section>

	{#each filteredCategories as cat (cat.id)}
		<ApiCategorySection category={cat} {activeEndpoint} onToggleEndpoint={toggleEndpoint} />
	{/each}

	<div class="api-footer">
		<h3 class="ep-h">Allgemeine Hinweise</h3>
		<table class="dt api-table">
			<tbody>
				<tr><td>CORS</td><td>Alle Endpunkte setzen <code>Access-Control-Allow-Origin: *</code>.</td></tr>
				<tr><td>Caching</td><td>Deterministische Endpunkte (<code>/api/cut</code>, <code>/api/gibberish/protocol</code>, <code>/api/gibberish/run</code>) cachen Ergebnisse pro <code>(seed, parameter)</code>-Kombination in einem In-Memory-Cache (max. 50 Einträge).</td></tr>
				<tr><td>Content-Type</td><td><code>application/json; charset=utf-8</code></td></tr>
				<tr><td>Fehler</td><td><code>400</code> bei ungültigen Parametern, <code>500</code> bei internen Fehlern. Das Fehlerobjekt enthält ein <code>error</code>-Feld.</td></tr>
			</tbody>
		</table>
	</div>
</PageShell>

<style>
	.api-intro {
		margin-bottom: 2.5rem;

		& > p {
			font-size: var(--text-sm);
			color: var(--ink-l);
			line-height: 1.7;
			margin-bottom: 1.4rem;

			& code {
				font-family: var(--font-mono);
				font-size: var(--text-xs);
				color: var(--ink-eva);
			}
		}
	}

	/* ── Filter ─────────────────────────────────────── */

	.filter-row {
		display: flex;
		align-items: center;
		gap: .6rem;
		margin-bottom: 1.2rem;
	}

	.filter-input {
		flex: 1 1 auto;
		max-width: 26rem;
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		color: var(--ink);
		background: rgba(255, 255, 255, .55);
		border: 1px solid var(--border);
		padding: .4rem .6rem;
		outline: none;

		&:focus {
			border-color: var(--gold);
			background: rgba(255, 255, 255, .8);
		}
	}

	.filter-clear {
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .08em;
		color: var(--ink-f);
		background: transparent;
		border: 1px solid var(--parch-dk);
		padding: .35rem .6rem;
		cursor: pointer;

		&:hover {
			background: rgba(255, 255, 255, .6);
			color: var(--ink);
		}
	}

	/* ── Overview grid ─────────────────────────────── */

	.overview {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
		gap: .75rem;
	}

	.ov-empty {
		grid-column: 1 / -1;
		font-size: var(--text-sm);
		color: var(--ink-f);
		font-style: italic;
		padding: 1rem 0;
	}

	.ov-col {
		border: 1px solid var(--border);
		background: var(--parch-d);
	}

	.ov-head {
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .1em;
		padding: .45rem .6rem .35rem;
		color: var(--parch);
	}

	.ov-head--red   { background: var(--red); }
	.ov-head--blue  { background: var(--blue); }
	.ov-head--green { background: var(--green); }
	.ov-head--gold  { background: var(--gold); }
	.ov-head--default { background: var(--ink-f); }

	.ov-body {
		display: flex;
		flex-direction: column;
	}

	.ov-item {
		display: block;
		width: 100%;
		padding: .45rem .6rem;
		text-align: left;
		text-decoration: none;
		border: none;
		border-bottom: 1px solid var(--parch-dk);
		background: transparent;
		font: inherit;
		line-height: 1.5;
		cursor: pointer;
		transition: background var(--t-fast);

		&:hover {
			background: rgba(255, 255, 255, .6);
		}

		&:last-child {
			border-bottom: none;
		}

		&:focus-visible {
			outline: 2px solid var(--red);
			outline-offset: -2px;
		}
	}

	.ov-path {
		display: block;

		& code {
			font-family: var(--font-mono);
			font-size: var(--text-sm);
			color: var(--ink-eva);
		}
	}

	.ov-desc {
		display: block;
		font-size: var(--text-2xs);
		color: var(--ink-f);
		line-height: 1.4;
		margin-top: .1rem;
	}

	/* ── HTTP method badge (overview only; EndpointCard has its own) ─ */

	.http-method--sm {
		font-family: var(--font-mono);
		font-weight: 700;
		color: var(--parch);
		background: var(--green);
		font-size: var(--text-2xs);
		padding: .08rem .35rem;
		letter-spacing: .05em;
		display: inline-block;
	}

	/* ── Footer ─────────────────────────────────────── */

	.api-footer {
		margin-top: 2rem;
		padding-top: 1.2rem;
		border-top: 1px solid var(--border);
	}

	.ep-h {
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .12em;
		color: var(--ink-f);
		margin-bottom: .5rem;
	}

	.api-table {
		font-size: var(--text-sm);
		width: 100%;

		& td {
			padding: .35rem .6rem .35rem 0;
			vertical-align: top;
			line-height: 1.6;
			color: var(--ink-l);
		}

		& code {
			font-family: var(--font-mono);
			font-size: var(--text-xs);
			color: var(--ink-eva);
		}

		& td:first-child {
			font-family: var(--font-smallcaps);
			font-size: var(--text-2xs);
			letter-spacing: .1em;
			color: var(--ink-f);
			white-space: nowrap;
			width: 6rem;
		}
	}
</style>

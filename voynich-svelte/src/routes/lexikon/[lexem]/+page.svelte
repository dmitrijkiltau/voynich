<script>
	import { STATS } from '$lib';
	import { goto } from '$app/navigation';
	import DashboardSidebar from '$lib/components/DashboardSidebar.svelte';
	import Eva from '$lib/components/Eva.svelte';
	import { CONTENT } from '$lib/content.js';
	import { contextPanel } from '$lib/context-panel.svelte.js';
	import { onMount } from 'svelte';
	import { toStars, starRating } from '$lib/star-utils.js';
  import { folioSlug } from '$lib/eva-utils.js';
  import Chip from '$lib/components/Chip.svelte';
  import ChipsSection from '$lib/components/ChipsSection.svelte';
  import PageNav from '$lib/components/PageNav.svelte';

	let { data } = $props();

	const navItems = CONTENT.nav;
	const NAV_ROUTES = Object.fromEntries(navItems.map(n => [n.id, n.route]));

	let activeSection = $state('lexicon');
	let menuOpen = $state(false);

	onMount(() => contextPanel.close());

	const entry = () => data?.entry;
	const entryEvidenceFolios = $derived(
		entry()?.evidence
			? entry().evidence.split(/,(?![^(]*\))/).map((/** @type {string} */ e) => e.trim())
			: []
	);
</script>

<svelte:head>
	<title>{entry()?.eva ?? 'Lexem'} — Lexikon · Voynich Mapping {STATS.version}</title>
	<meta name="description" content="Lexikon-Eintrag {entry()?.eva ?? 'unbekannt'}: {entry()?.de ?? ''} — Hebräisch {entry()?.heb ?? ''}" />
</svelte:head>

<div class="app-shell">
	<DashboardSidebar
		bind:activeId={activeSection}
		bind:menuOpen
		{navItems}
		stats={STATS}
		onNavigate={(/** @type {string} */ id) => {
			const route = NAV_ROUTES[id];
			if (route && route !== '/lexikon/') {
				goto(route);
				menuOpen = false;
				return;
			}
			activeSection = id;
			menuOpen = false;
		}}
	/>

	<main class="main-content">
		{#if entry()}
			<header class="page-header">
				<div class="lbl-xs kicker">Lexikon-Eintrag</div>
				<h1><Eva>{entry().eva}</Eva></h1>
				<div class="subtitle">{entry().heb} · {entry().de}</div>
			</header>

			<div class="detail-grid">
				<section class="detail-section">
					<h2 class="lbl-xs section-title">Basis-Daten</h2>
					<dl class="detail-list">
						<dt>EVA</dt>
						<dd><Eva>{entry().eva}</Eva></dd>

						<dt>Hebräisch</dt>
						<dd class="heb">{entry().heb}</dd>

						<dt>Deutsch</dt>
						<dd>{entry().de}</dd>

						<dt>Sprachschicht</dt>
						<dd>{entry().layer || '—'}</dd>

						{#if entry().register}
							<dt>Register</dt>
							<dd>{entry().register}</dd>
						{/if}

						{#if entry().textFunc}
							<dt>Textfunktion</dt>
							<dd>{entry().textFunc}</dd>
						{/if}
					</dl>
				</section>

				<section class="detail-section">
					<h2 class="lbl-xs section-title">Validierung</h2>
					<dl class="detail-list">
						<dt>Status</dt>
						<dd>
							{#if entry().candidate}
								<span class="badge badge--candidate">Kandidat</span>
							{:else}
								<span class="badge badge--confirmed">Bestätigt</span>
							{/if}
						</dd>

						<dt>Konfidenz</dt>
						<dd>
							<span class="stars" title={starRating(entry().confidenceStars)}>
								{toStars(entry().confidenceStars)}
							</span>
						</dd>

						<dt>R43 (≥2 Folios)</dt>
						<dd>{entry().r43 ? '✓ erfüllt' : '✗ nicht erfüllt'}</dd>

						<dt>Anker-Folio</dt>
						<dd class="folio-link">
							<Chip href={'/folio/' + folioSlug(entry().anchorFolio.replace(/\s.+/, '').trim())}>{entry().anchorFolio}</Chip>
						</dd>

						<dt>Folio-Vorkommen</dt>
						<dd>{entry().folioCount}</dd>
					</dl>
				</section>
			</div>

			{#if entry().rulesApplied?.length}
				<section class="detail-section full-width">
					<h2 class="lbl-xs section-title">Angewandte Regeln</h2>
					<div class="rule-chips">
						{#each entry().rulesApplied as ruleId ('rule-' + ruleId)}
							<Chip variant="red" href="/grammatik#{ruleId}">{ruleId}</Chip>
						{/each}
					</div>
				</section>
			{/if}

			{#if entry().evidence}
				<section class="detail-section full-width">
					<h2 class="lbl-xs section-title">Evidenz</h2>
					<ChipsSection>
						{#each entryEvidenceFolios as evidence (evidence)}
							<Chip href="/folio/{folioSlug(evidence.replace(/\s.+/, '').trim())}">{evidence}</Chip>
						{/each}
					</ChipsSection>
				</section>
			{/if}

			{#if entry().corpusType}
				<section class="detail-section full-width">
					<h2 class="lbl-xs section-title">Korpus-Typ</h2>
					<p>{entry().corpusType}{entry().corpusNote ? ' — ' + entry().corpusNote : ''}</p>
				</section>
			{/if}

			{#if entry().note}
				<section class="detail-section full-width">
					<h2 class="lbl-xs section-title">Anmerkung</h2>
					<p class="note-text">{entry().note}</p>
				</section>
			{/if}

			{#if entry().relatedTo}
				<section class="detail-section full-width">
					<h2 class="lbl-xs section-title">Verwandte Einträge</h2>
					<p>
						<span class="related-label">{entry().relatedTo.type}:</span>
						<a href="/lexikon/{entry().relatedTo.eva}" class="folio-link"><Eva>{entry().relatedTo.eva}</Eva></a>
					</p>
				</section>
			{/if}

			{#if entry().morph}
				<section class="detail-section full-width">
					<h2 class="lbl-xs section-title">Morphologie</h2>
					<p class="mono">{entry().morph}</p>
				</section>
			{/if}

			<PageNav prev={data.prev} next={data.next} />

			<footer class="page-footer">
				<p>Voynich-Manuskript — Formales Mapping-Dokument · Version {STATS.version} · {STATS.date}</p>
				<a href="https://kiltau.com/legal-notice" target="_blank" rel="noopener" class="legal-link">Impressum & Datenschutz</a>
			</footer>
		{:else}
			<header class="page-header">
				<h1>Lexem nicht gefunden</h1>
				<div class="subtitle">Dieser Eintrag existiert nicht im Lexikon.</div>
			</header>
		{/if}
	</main>
</div>

<style>
	.app-shell {
		display: grid;
		grid-template-columns: var(--sidebar-w) 1fr;
		min-height: 100dvh;
		transition: margin-right var(--t-slower) ease;

		@media (min-width: 1024px) {
			margin-right: var(--context-panel-padding, 0px);
		}

		@media (max-width: 768px) {
			grid-template-columns: 1fr;
			padding-top: var(--nav-h);
		}
	}

	.main-content {
		min-width: 0;
		padding: 0 2.5rem 6rem;

		@media (max-width: 1100px) { padding: 0 1.8rem 5rem; }
		@media (max-width: 768px)  { padding: 0 1rem 4rem; }
	}

	.page-header {
		text-align: center;
		padding: 4rem 0 2rem;
		margin-bottom: 2rem;
		border-bottom: 1.5px solid var(--border);

		& .kicker {
			letter-spacing: .22em;
			margin-bottom: .9rem;
		}

		& h1 :global(.eva) {
			font-family: var(--font-display);
			font-size: var(--text-2xl);
			font-weight: 400;
			line-height: 1.2;
			margin-bottom: .45rem;
			color: var(--red);
		}

		& .subtitle {
			font-family: var(--font-display);
			font-style: italic;
			font-size: var(--text-md);
			color: var(--ink-l);
		}
	}

	.detail-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 2rem;

		@media (max-width: 640px) {
			grid-template-columns: 1fr;
		}
	}

	.detail-section {
		margin-bottom: 2rem;

		&.full-width {
			grid-column: 1 / -1;
		}
	}

	.section-title {
		letter-spacing: .2em;
		margin-bottom: .75rem;
		padding-bottom: .35rem;
		border-bottom: 1px solid var(--parch-dk);
	}

	.detail-list {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: .35rem .75rem;
		font-size: var(--text-sm);

		& dt {
			color: var(--ink-f);
			font-family: var(--font-smallcaps);
			letter-spacing: .08em;
			white-space: nowrap;
		}

		& dd {
			margin: 0;
			overflow: hidden;
			text-overflow: ellipsis;

			&.heb {
				font-family: var(--font-hebrew);
				font-size: var(--text-base);
				direction: rtl;
			}
		}
	}

	.badge {
		display: inline-block;
		padding: .1rem .5rem;
		border-radius: var(--radius-md);
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .08em;
	}

	.stars {
		color: var(--red-dk);
		letter-spacing: .08em;
	}

	.folio-link {
		width: min-content;
	}

	.rule-chips {
		display: flex;
		flex-wrap: wrap;
		gap: .35rem;
	}

	.chip--rule {
		display: inline-block;
		padding: .1rem .45rem;
		border-radius: var(--radius-md);
		font-family: var(--font-mono);
		font-size: var(--text-xs);
		background: color-mix(in srgb, var(--blue) 8%, transparent);
		color: var(--blue);
		text-decoration: none;
		border: 1px solid color-mix(in srgb, var(--blue) 15%, transparent);
		transition: all var(--t-fast);

		&:hover {
			background: color-mix(in srgb, var(--blue) 15%, transparent);
		}
	}

	.note-text {
		font-size: var(--text-sm);
		line-height: 1.7;
		color: var(--ink-l);
	}

	.related-label {
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		color: var(--ink-f);
		letter-spacing: .08em;
		margin-right: .3rem;
	}

	.mono {
		font-family: var(--font-mono);
		font-size: var(--text-sm);
	}

	.page-footer {
		margin-top: 4rem;
		padding-top: 2rem;
		border-top: 1px solid var(--parch-dk);
		font-size: var(--text-sm);
		color: var(--ink-f);
		text-align: center;
		line-height: 1.7;

		& p { margin-bottom: .3rem; }
	}

	.legal-link {
		display: inline-block;
		font-size: var(--text-sm);
		color: var(--color-text);
		text-decoration: none;
	}

	@media print {
		.app-shell { display: block; }
		.main-content { padding: 0; }
	}
</style>

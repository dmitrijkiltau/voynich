<script>
	import { STATS } from '$lib';
	import DashboardSidebar from '$lib/components/DashboardSidebar.svelte';
	import Eva from '$lib/components/Eva.svelte';
	import { contextPanel } from '$lib/context-panel.svelte.js';
	import { onMount } from 'svelte';
	import { toStars, starRating } from '$lib/star-utils.js';
	import { folioSlug } from '$lib/eva-utils.js';
	import Chip from '$lib/components/Chip.svelte';
	import ChipsSection from '$lib/components/ChipsSection.svelte';
	import PageNav from '$lib/components/PageNav.svelte';
	import PageFooter from '$lib/components/PageFooter.svelte';

	let { data } = $props();

	let activeSection = $state('lexicon');
	let menuOpen = $state(false);

	onMount(() => contextPanel.close());

	const entry = () => data?.entry;

	const entryEvidenceFolios = $derived(
		entry()?.evidence
			? entry().evidence.split(/,(?![^(]*\))/).map((/** @type {string} */ e) => e.trim())
			: []
	);

	const hasNetwork = $derived(
		!!(data?.outgoing?.length || data?.incoming?.length || data?.secondDegree?.length)
	);

	const hasLangData = $derived(
		!!(entry()?.layer || entry()?.register || entry()?.textFunc || entry()?.morph || entry()?.corpusType)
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
		stats={STATS}
	/>

	<main class="main-content">
		{#if entry()}
			<header class="page-header">
				<div class="header-top">
					<span class="lbl-xs kicker">Lexikon-Eintrag</span>
					{#if entry().candidate}
						<span class="badge badge--candidate">Kandidat</span>
					{/if}
				</div>

				<h1><Eva>{entry().eva}</Eva></h1>
				<div class="header-heb">{entry().heb}</div>
				<div class="header-de">{entry().de}</div>

				<div class="header-footer">
					{#if entry().layer}
						<span class="header-tag">{entry().layer}</span>
					{/if}
					{#if entry().register}
						<span class="header-tag">{entry().register}</span>
					{/if}
				</div>
			</header>

			<div class="card-row">
				{#if hasLangData}
					<div class="card">
						<h2 class="lbl-xs card-title">Sprache &amp; Morphologie</h2>
						<dl class="detail-list">
							{#if entry().layer}
								<dt>Schicht</dt>
								<dd>{entry().layer}</dd>
							{/if}
							{#if entry().register}
								<dt>Register</dt>
								<dd>{entry().register}</dd>
							{/if}
							{#if entry().textFunc}
								<dt>Textfunktion</dt>
								<dd>{entry().textFunc}</dd>
							{/if}
							{#if entry().morph}
								<dt>Morphologie</dt>
								<dd class="mono">{entry().morph}</dd>
							{/if}
							{#if entry().corpusType}
								<dt>Korpus</dt>
								<dd>{entry().corpusType}{entry().corpusNote ? ' — ' + entry().corpusNote : ''}</dd>
							{/if}
						</dl>
					</div>
				{/if}

				<div class="card">
					<h2 class="lbl-xs card-title">Validierung</h2>
					<dl class="detail-list">
						<dt>Konfidenz</dt>
						<dd>
							<span class="stars" title={starRating(entry().confidenceStars)}>
								{toStars(entry().confidenceStars)}
							</span>
						</dd>

						<dt>R43</dt>
						<dd class={entry().r43 ? 'val-ok' : 'val-no'}>
							{entry().r43 ? '✓ erfüllt' : '✗ nicht erfüllt'}
						</dd>

						<dt>Anker-Folio</dt>
						<dd>
							<Chip href={'/folio/' + folioSlug(entry().anchorFolio.replace(/\s.+/, '').trim())}>
								{entry().anchorFolio}
							</Chip>
						</dd>

						<dt>Vorkommen</dt>
						<dd>{entry().folioCount} Folio{entry().folioCount === 1 ? '' : 's'}</dd>
					</dl>
				</div>
			</div>

			{#if entry().rulesApplied?.length}
				<section class="content-section">
					<h2 class="lbl-xs section-title">Grammatik</h2>
					<div class="chip-row">
						{#each entry().rulesApplied as ruleId ('rule-' + ruleId)}
							<Chip variant="red" href="/grammatik#{ruleId}">{ruleId}</Chip>
						{/each}
					</div>
				</section>
			{/if}

			{#if entry().evidence}
				<section class="content-section">
					<h2 class="lbl-xs section-title">Evidenz</h2>
					<ChipsSection>
						{#each entryEvidenceFolios as evidence (evidence)}
							<Chip href="/folio/{folioSlug(evidence.replace(/\s.+/, '').trim())}">{evidence}</Chip>
						{/each}
					</ChipsSection>
				</section>
			{/if}

			{#if entry().note}
				<section class="content-section">
					<h2 class="lbl-xs section-title">Anmerkung</h2>
					<p class="note-text">{entry().note}</p>
				</section>
			{/if}

			{#if hasNetwork}
				<section class="content-section">
					<h2 class="lbl-xs section-title">Wortnetz</h2>

					<div class="net-graph">
						<div class="net-col net-col--in">
							{#if data.incoming?.length}
								{#each data.incoming as rel (rel.eva)}
									<div class="net-conn">
										<a href="/lexikon/{rel.eva}" class="net-card net-card--in">
											<Eva>{rel.eva}</Eva>
											{#if rel.morph}<span class="net-card-morph">{rel.morph}</span>{/if}
											{#if rel.de}<span class="net-card-de">{rel.de}</span>{/if}
										</a>
										<span class="net-type">{rel.type}</span>
										<span class="net-arr" aria-hidden="true">→</span>
									</div>
								{/each}
							{/if}
						</div>

						<div class="net-focus">
							<Eva>{entry().eva}</Eva>
							{#if entry().morph}
								<div class="net-focus-morph">{entry().morph}</div>
							{/if}
							<div class="net-focus-heb">{entry().heb}</div>
							<div class="net-focus-de">{entry().de}</div>
						</div>

						<div class="net-col net-col--out">
							{#each data.outgoing as rel (rel.eva)}
								<div class="net-conn">
									<span class="net-arr" aria-hidden="true">→</span>
									<span class="net-type">{rel.type}</span>
									<a href="/lexikon/{rel.eva}" class="net-card net-card--out">
										<Eva>{rel.eva}</Eva>
										{#if rel.morph}<span class="net-card-morph">{rel.morph}</span>{/if}
										{#if rel.de}<span class="net-card-de">{rel.de}</span>{/if}
									</a>
								</div>
							{/each}
						</div>
					</div>

					{#if data.secondDegree?.length}
						<div class="net-second">
							<span class="lbl-xs net-second-label">Weitere</span>
							<div class="net-second-chips">
								{#each data.secondDegree as rel (rel.eva)}
									<a href="/lexikon/{rel.eva}" class="net-chip" title={rel.de}>
										<Eva>{rel.eva}</Eva>
									</a>
								{/each}
							</div>
						</div>
					{/if}
				</section>
			{/if}

			<PageNav prev={data.prev} next={data.next} />
			<PageFooter/>
		{:else}
			<header class="page-header">
				<div class="header-top">
					<span class="lbl-xs kicker">Lexikon-Eintrag</span>
				</div>
				<h1>Lexem nicht gefunden</h1>
				<div class="header-de">Dieser Eintrag existiert nicht im Lexikon.</div>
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
		}
	}

	.main-content {
		min-width: 0;
		padding: 0 2.5rem 6rem;

		@media (max-width: 1100px) { padding: 0 1.8rem 5rem; }
		@media (max-width: 768px)  { padding: 0 1rem 4rem; }
	}

	/* ── Header ──────────────────────────────────────────── */

	.page-header {
		text-align: center;
		padding: 3.5rem 0 2.5rem;
		margin-bottom: 2rem;
		border-bottom: 1.5px solid var(--border);
	}

	.header-top {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: .75rem;
		margin-bottom: 1.5rem;

		& .kicker {
			letter-spacing: .22em;
		}
	}

	.page-header h1 {
		margin: 0 0 .55rem;

		& :global(.eva) {
			font-family: var(--font-display);
			font-size: var(--text-2xl);
			font-weight: 400;
			color: var(--red);
			background: none;
			padding: 0;
			border-radius: 0;
			letter-spacing: .04em;
		}
	}

	.header-heb {
		font-family: var(--font-hebrew);
		font-size: 1.45rem;
		direction: rtl;
		color: var(--ink);
		line-height: 1.4;
		margin-bottom: .4rem;
	}

	.header-de {
		font-family: var(--font-display);
		font-style: italic;
		font-size: var(--text-md);
		color: var(--ink-l);
		margin-bottom: 1rem;
	}

	.header-footer {
		display: flex;
		align-items: center;
		justify-content: center;
		flex-wrap: wrap;
		gap: .5rem;
	}

	.header-tag {
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		color: var(--ink-f);
		letter-spacing: .1em;
		padding: .15rem .6rem;
		border: 1px solid var(--parch-dk);
		border-radius: var(--radius-lg);
		background: var(--parch-d);
	}

	/* ── Badges ──────────────────────────────────────────── */

	.badge {
		display: inline-flex;
		align-items: center;
		padding: .15rem .6rem;
		border-radius: var(--radius-md);
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .08em;
	}

	.badge--confirmed {
		color: var(--green);
		border: 1px solid var(--green);
	}

	.badge--candidate {
		color: var(--gold);
		border: 1px solid var(--gold);
	}

	/* ── Stars ───────────────────────────────────────────── */

	.stars {
		color: var(--red-dk);
		letter-spacing: .04em;
		font-size: var(--text-sm);
	}

	/* ── Cards ───────────────────────────────────────────── */

	.card-row {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1.25rem;
		margin-bottom: 2rem;

		@media (max-width: 640px) {
			grid-template-columns: 1fr;
		}
	}

	.card {
		padding: 1.25rem 1.5rem;
		border: 1px solid var(--parch-dk);
		border-radius: var(--radius-md);
		background: var(--parch-d);
	}

	.card-title {
		letter-spacing: .18em;
		margin-bottom: .8rem;
		padding-bottom: .4rem;
		border-bottom: 1px solid var(--parch-dk);
	}

	/* ── Detail list ─────────────────────────────────────── */

	.detail-list {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: .4rem .8rem;
		font-size: var(--text-sm);

		& dt {
			color: var(--ink-f);
			font-family: var(--font-smallcaps);
			letter-spacing: .08em;
			white-space: nowrap;
			padding-top: .05rem;
		}

		& dd {
			margin: 0;
			display: flex;

			&.mono {
				font-family: var(--font-mono);
			}
		}
	}

	.val-ok { color: var(--green); }
	.val-no { color: var(--ink-f); }

	/* ── Content sections ────────────────────────────────── */

	.content-section {
		margin-bottom: 2rem;
	}

	.section-title {
		letter-spacing: .2em;
		margin-bottom: .75rem;
		padding-bottom: .35rem;
		border-bottom: 1px solid var(--parch-dk);
	}

	.chip-row {
		display: flex;
		flex-wrap: wrap;
		gap: .35rem;
	}

	.note-text {
		font-size: var(--text-sm);
		line-height: 1.75;
		color: var(--ink-l);
		max-width: 68ch;
	}

	.mono {
		font-family: var(--font-mono);
		font-size: var(--text-sm);
	}

	/* ── Wortnetz ────────────────────────────────────────── */

	.net-graph {
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		gap: .6rem 1rem;
		align-items: center;
		padding: 1.75rem 1rem;
		border: 1px solid var(--parch-dk);
		border-radius: var(--radius-md);
		background: var(--parch);
		margin-bottom: 1rem;

		@media (max-width: 600px) {
			grid-template-columns: 1fr;
			padding: 1.25rem .75rem;
		}
	}

	.net-col {
		display: flex;
		flex-direction: column;
		gap: .55rem;
	}

	.net-col--in {
		align-items: flex-end;

		@media (max-width: 600px) {
			align-items: flex-start;
		}
	}

	.net-col--out {
		align-items: flex-start;
	}

	.net-conn {
		display: flex;
		align-items: center;
		gap: .4rem;
	}

	.net-card {
		display: inline-flex;
		flex-direction: column;
		text-decoration: none;
		color: inherit;
		padding: .45rem .7rem;
		border: 1px solid var(--parch-dk);
		border-radius: var(--radius);
		background: var(--parch-d);
		transition: border-color var(--t-fast) ease, box-shadow var(--t-fast) ease;
		min-width: 0;

		&:hover {
			border-color: var(--border);
			box-shadow: 0 1px 6px rgba(0, 0, 0, .07);
		}

		&:hover :global(.eva) {
			text-decoration: underline;
		}
	}

	.net-card--in {
		align-items: flex-end;

		@media (max-width: 600px) {
			align-items: flex-start;
		}
	}

	.net-card--out {
		align-items: flex-start;
	}

	.net-card-morph {
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		color: var(--ink-f);
		max-width: 18ch;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.net-card-de {
		font-size: var(--text-xs);
		color: var(--ink-l);
		font-style: italic;
		max-width: 18ch;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.net-type {
		font-family: var(--font-smallcaps);
		font-size: var(--text-2xs);
		color: var(--ink-f);
		letter-spacing: .06em;
		white-space: nowrap;
	}

	.net-arr {
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		color: var(--border);
		flex-shrink: 0;
		line-height: 1;
	}

	.net-focus {
		text-align: center;
		padding: 1rem 1.5rem;
		border: 2px solid var(--border);
		border-radius: var(--radius-md);
		background: var(--parch-d);
		box-shadow: 0 2px 10px rgba(0, 0, 0, .07);

		& :global(.eva) {
			font-family: var(--font-display);
			font-size: var(--text-xl);
			color: var(--red);
			background: none;
			padding: 0;
			letter-spacing: .04em;
		}
	}

	.net-focus-morph {
		font-family: var(--font-mono);
		font-size: var(--text-xs);
		color: var(--ink-f);
		margin-top: .3rem;
	}

	.net-focus-heb {
		font-family: var(--font-hebrew);
		font-size: var(--text-sm);
		color: var(--ink-l);
		direction: rtl;
		margin-top: .3rem;
	}

	.net-focus-de {
		font-family: var(--font-display);
		font-style: italic;
		font-size: var(--text-xs);
		color: var(--ink-f);
		margin-top: .2rem;
	}

	/* ── Second-degree connections ───────────────────────── */

	.net-second {
		display: flex;
		align-items: baseline;
		gap: .75rem;
		flex-wrap: wrap;
		padding: .5rem 0 0;
	}

	.net-second-label {
		color: var(--ink-f);
		letter-spacing: .12em;
		white-space: nowrap;
		flex-shrink: 0;
	}

	.net-second-chips {
		display: flex;
		flex-wrap: wrap;
		gap: .3rem;
	}

	.net-chip {
		text-decoration: none;
		color: inherit;
		opacity: .6;
		transition: opacity var(--t-fast) ease;

		& :global(.eva) {
			font-size: var(--text-xs);
		}

		&:hover {
			opacity: 1;
			text-decoration: underline;
		}
	}

	/* ── Print ───────────────────────────────────────────── */

	@media print {
		.app-shell { display: block; }
		.main-content { padding: 0; }
	}
</style>

<script>
	import { STATS, toStars } from '$lib';
	import PageShell from '$lib/components/PageShell.svelte';
	import Chip from '$lib/components/Chip.svelte';
	import CardAccent from '$lib/components/CardAccent.svelte';
	import FolioButton from '$lib/components/FolioButton.svelte';
	import EvidenceGrid from '$lib/components/EvidenceGrid.svelte';
	import StatGrid from '$lib/components/StatGrid.svelte';
	import LexiconButton from '$lib/components/LexiconButton.svelte';
	import LexemPopover from '$lib/components/LexemPopover.svelte';
	import PageNav from '$lib/components/PageNav.svelte';
	import { GRAMMAR_RULES_CONTENT as C } from '$lib/components/sections/grammar/grammar-rules.content.js';
	import { parseSyntax } from '$lib/components/sections/grammar/grammar.meta.js';

	let { data } = $props();

	let activeSection = $state('grammar');

	const rule = () => data?.rule;
	const hasEvidence = $derived((data?.evidenceRows?.length ?? 0) > 0);
</script>

<svelte:head>
	<title>{rule()?.id ?? 'Regel'} — Grammatik · Voynich Entzifferungssystem {STATS.version}</title>
	<meta name="description" content="Grammatikregel {rule()?.id ?? 'unbekannt'}: {rule() ? rule().focus.replace(/<[^>]+>/g, '') : ''}" />
</svelte:head>

<PageShell bind:activeSection>
	{#snippet hero()}
		{#if rule()}
			<header class="page-header">
				<div class="header-top">
					<span class="kicker">Regel</span>
					{#if rule().corpus}<Chip corpus={rule().corpus}>{rule().corpus}</Chip>{/if}
					{#if rule().status === 'kandidat'}<span class="badge badge--candidate">Kandidat</span>{/if}
				</div>

				<h1 class="rule-id">{rule().id}</h1>
				<div class="rule-focus">{@html rule().focus}</div>

				<div class="header-footer">
					<span class="stars {rule().confidenceStars === 5 ? 'conf5' : ''}" title="Konfidenz">{toStars(rule().confidenceStars ?? 0)}</span>
				</div>
			</header>
		{:else}
			<header class="page-header">
				<div class="header-top">
					<span class="kicker">Regel</span>
				</div>
				<h1 class="rule-id">Regel nicht gefunden</h1>
			</header>
		{/if}
	{/snippet}

	{#if rule()}
		<section class="content-section">
			<StatGrid variant="card" items={[
				{ value: rule().folioCount, label: rule().folioCount === 1 ? 'Folio' : 'Folios' },
				{ value: data.evidenceRowCount, label: 'Belege' },
				{ value: rule().r43 ? '✓' : '✗', label: 'R43', valueClass: rule().r43 ? 'val-ok' : 'val-no', title: 'Mehrfachbeleg (≥2 Folios)' },
				{ value: rule().status === 'kandidat' ? 'Kandidat' : 'Validiert', label: 'Status', small: true },
			]} />

			{#if rule().tokens?.length}
				<div class="token-row">
					<span class="token-row-label">Diagnostische Tokens</span>
					<div class="chip-row">
						{#each rule().tokens as token (token)}
							<LexiconButton eva={token} mono>{token}</LexiconButton>
						{/each}
					</div>
				</div>
			{/if}
		</section>

		<section class="content-section">
			<h2 class="section-title">{C.columns.syntax}</h2>
			<CardAccent variant="gold">
				<p>{@html parseSyntax(rule().syntax)}</p>
			</CardAccent>
		</section>

		{#if hasEvidence || data.manualEvidenceNote}
			<section class="content-section">
				<h2 class="section-title">
					{C.columns.evidence}
					{#if hasEvidence}({data.evidenceRowCount} {data.evidenceRowCount === 1 ? 'Beleg' : 'Belege'} · {data.evidenceRows.length} {data.evidenceRows.length === 1 ? 'Folio' : 'Folios'}){/if}
				</h2>

				{#if hasEvidence}
					<EvidenceGrid groups={data.evidenceRows}>
						{#snippet card(group)}
							<div class="evidence-card-head">
								<FolioButton folio={group.folio} mono>{group.folio}</FolioButton>
								{#if group.rows.length > 1}<span class="evidence-count">{group.rows.length}×</span>{/if}
							</div>
							{#if group.rows.length}
								<ul class="evidence-rows">
									{#each group.rows as row, ri (ri)}
										<li>
											{#if row.label}<span class="ev-pos">{row.label}</span>{/if}
											<span class="ev-text">{@html row.text}</span>
											{#if row.agreed !== undefined}
												<span class="ev-ratio" class:val-ok={row.agreed === row.total} class:val-partial={row.agreed !== row.total}>{row.agreed}/{row.total}</span>
											{/if}
										</li>
									{/each}
								</ul>
							{:else}
								<p class="evidence-membership">nur Vorkommen</p>
							{/if}
						{/snippet}
					</EvidenceGrid>
				{/if}

				{#if data.manualEvidenceNote}
					<p class="evidence-note">{@html data.manualEvidenceNote}</p>
				{/if}
			</section>
		{/if}

		{#if data.citingLexicon?.length}
			<section class="content-section">
				<h2 class="section-title">Zitiert im Lexikon</h2>
				<div class="chip-row">
					{#each data.citingLexicon as entry (entry.eva)}
						<LexemPopover {entry} />
					{/each}
				</div>
			</section>
		{/if}

		<PageNav prev={data.prev} next={data.next} />
	{/if}
</PageShell>

<style>
	.header-top {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: .5rem;
		margin-bottom: 1.5rem;
	}

	.page-header {
		display: grid;
		place-items: center;
		margin: 6rem 0;
		text-align: center;
	}

	.rule-id {
		font-family: var(--font-mono);
		font-size: var(--text-2xl);
		font-weight: bold;
		color: var(--red);
		margin: 0 0 .55rem;
	}

	.rule-focus {
		font-family: var(--font-display);
		font-style: italic;
		font-size: var(--text-base);
		color: var(--ink-l);
		max-width: 42rem;
		margin-bottom: 1rem;
	}

	.header-footer {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: .5rem;
	}

	.badge {
		display: inline-flex;
		align-items: center;
		padding: .15rem .6rem;
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .08em;
	}

	.badge--candidate {
		color: var(--gold);
		border: 1px solid var(--gold);
	}

	.stars {
		color: var(--ink-f);
		letter-spacing: .04em;
		font-size: var(--text-xs);

		&.conf5 { color: var(--red-dk); }
	}

	.content-section {
		margin-bottom: 2rem;
	}

	.section-title {
		margin-bottom: .75rem;
		padding-bottom: .35rem;
		border-bottom: 1px solid var(--parch-dk);
	}

	.chip-row {
		display: flex;
		flex-wrap: wrap;
		gap: .3rem;
	}

	.val-ok { color: var(--green); }
	.val-partial { color: var(--gold); }

	.token-row {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: .6rem;
		margin-top: 1rem;
	}

	.token-row-label {
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .08em;
		color: var(--ink-f);
		white-space: nowrap;
	}

	.evidence-card-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: .4rem;
		margin-bottom: .4rem;
		padding-bottom: .3rem;
		border-bottom: 1px dashed var(--parch-dk);
	}

	.evidence-count {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		color: var(--ink-f);
		white-space: nowrap;
	}

	.evidence-rows {
		max-height: 8rem;
		display: flex;
		flex-direction: column;
		gap: .3rem;
		overflow-y: auto;

		& li {
			display: flex;
			align-items: baseline;
			flex-wrap: wrap;
			gap: .35rem;
			font-size: var(--text-xs);
			line-height: 1.4;
		}
	}

	.ev-pos {
		font-family: var(--font-mono);
		color: var(--ink-f);
		flex-shrink: 0;
	}

	.ev-text {
		margin-top: .15rem;
		flex: 1;
		min-width: 0;
		font-family: var(--font-serif);
		color: var(--ink);
	}

	.ev-ratio {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		flex-shrink: 0;
	}

	.evidence-membership {
		margin: 0;
		font-size: var(--text-xs);
		color: var(--ink-f);
		font-style: italic;
	}

	.evidence-note {
		margin-top: .8rem;
		padding-top: .6rem;
		border-top: 1px dashed var(--parch-dk);
		font-family: var(--font-serif);
		font-size: var(--text-xs);
		line-height: 1.55;
		color: var(--ink);
	}
</style>

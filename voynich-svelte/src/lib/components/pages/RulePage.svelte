<script>
	import { STATS, toStars } from '$lib';
	import PageShell from '$lib/components/PageShell.svelte';
	import Section from '$lib/components/Section.svelte';
	import DetailHeader from '$lib/components/DetailHeader.svelte';
	import Chip from '$lib/components/Chip.svelte';
	import FolioButton from '$lib/components/FolioButton.svelte';
	import EvidenceGrid from '$lib/components/EvidenceGrid.svelte';
	import StatGrid from '$lib/components/StatGrid.svelte';
	import LexiconButton from '$lib/components/LexiconButton.svelte';
	import LexemPopover from '$lib/components/LexemPopover.svelte';
	import PageNav from '$lib/components/PageNav.svelte';
	import { grammarRulesContent } from '$lib/components/sections/grammar/grammar-rules.content.js';
	import { parseSyntax } from '$lib/components/sections/grammar/grammar.meta.js';
	import { getLocale, tt } from '$lib/i18n/locale.svelte.js';
	import { SvelteMap } from 'svelte/reactivity';

	/**
	 * Grammar rule page, shared by /grammar/[rule] and /de/grammatik/[rule].
	 * @type {{ data: Awaited<ReturnType<typeof import('$lib/server/rule-page.load.js').load>> }}
	 */
	let { data } = $props();

	const C = $derived(grammarRulesContent(getLocale()));

	let activeSection = $state('grammar');

	const rule = () => data?.rule;
	const hasEvidence = $derived((data?.evidenceRows?.length ?? 0) > 0);

	const evidenceTitle = $derived(
		hasEvidence
			? `${C.columns.evidence} (${data.evidenceRowCount} ${tt(data.evidenceRowCount === 1 ? 'rulePage.citation' : 'rulePage.citations')} · ${data.evidenceRows.length} ${tt(data.evidenceRows.length === 1 ? 'common.folio' : 'common.folios')})`
			: C.columns.evidence
	);

	/**
	 * Zebra tint across the rendered detail sections: every second section,
	 * beginning with the stats band, is tinted.
	 * @returns {Map<string, boolean>}
	 */
	const sectionTint = $derived(() => {
		/** @type {string[]} */
		const visible = [];
		if (rule()) visible.push('stats', 'syntax');
		if (rule() && (hasEvidence || data?.manualEvidenceNote)) visible.push('evidence');
		if (rule() && data?.citingLexicon?.length) visible.push('citing');
		/** @type {Map<string, boolean>} */
		const tint = new SvelteMap();
		visible.forEach((id, i) => tint.set(id, i % 2 === 0));
		return tint;
	});
</script>

<svelte:head>
	<title>{tt('rulePage.meta.title', { id: rule()?.id ?? '—', brand: tt('brand.system'), version: STATS.version })}</title>
	<meta name="description" content={tt('rulePage.meta.desc', { id: rule()?.id ?? '—', focus: rule() ? rule().focus.replace(/<[^>]+>/g, '') : '' })} />
</svelte:head>

<PageShell bind:activeSection>
	{#snippet hero()}
		{#if rule()}
			<DetailHeader kicker={tt('rulePage.kicker')}>
				{#snippet badges()}
					{#if rule().corpus}<Chip corpus={rule().corpus}>{rule().corpus}</Chip>{/if}
				{/snippet}

				<h1 class="rule-id">{rule().id}</h1>
				<div class="rule-focus">{@html rule().focus}</div>

				{#snippet footer()}
					<span class="stars {rule().confidenceStars === 5 ? 'conf5' : ''}" title={tt('lexPage.confidence')}>{toStars(rule().confidenceStars ?? 0)}</span>
				{/snippet}
			</DetailHeader>
		{:else}
			<DetailHeader kicker={tt('rulePage.kicker')}>
				<h1 class="rule-id">{tt('rulePage.notFound')}</h1>
			</DetailHeader>
		{/if}
	{/snippet}

	{#if rule()}
	<Section tint={sectionTint().get('stats')}>
		<StatGrid items={[
			{ value: rule().folioCount, label: tt(rule().folioCount === 1 ? 'common.folio' : 'common.folios') },
			{ value: data.evidenceRowCount, label: tt('rulePage.citationsLabel') },
			{ value: rule().r43 ? '✓' : '✗', label: 'R43', valueClass: rule().r43 ? 'val-ok' : 'val-no', title: tt('rulePage.r43Title') },
			{ value: tt(rule().status === 'kandidat' ? 'rulePage.candidate' : 'rulePage.validated'), label: tt('lexPage.status'), small: true },
		]} />

		{#if rule().tokens?.length}
			<div class="token-row">
				<span class="token-row-label">{tt('rulePage.tokens')}</span>
				<div class="chip-row">
					{#each rule().tokens as token (token)}
						<LexiconButton eva={token} mono>{token}</LexiconButton>
					{/each}
				</div>
			</div>
		{/if}
	</Section>

	<Section title={C.columns.syntax} position="left" tint={sectionTint().get('syntax')}>
		<p>{@html parseSyntax(rule().syntax)}</p>
	</Section>

	{#if hasEvidence || data.manualEvidenceNote}
		<Section title={evidenceTitle} position="left" tint={sectionTint().get('evidence')}>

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
							<p class="evidence-membership">{tt('rulePage.membershipOnly')}</p>
						{/if}
					{/snippet}
				</EvidenceGrid>
			{/if}

			{#if data.manualEvidenceNote}
				<p class="evidence-note">{@html data.manualEvidenceNote}</p>
			{/if}
		</Section>
	{/if}

	{#if data.citingLexicon?.length}
		<Section title={tt('rulePage.citingLexicon')} position="left" tint={sectionTint().get('citing')}>
			<div class="chip-row">
				{#each data.citingLexicon as entry (entry.eva)}
					<LexemPopover {entry} />
				{/each}
			</div>
		</Section>
	{/if}

	<div class="content-width">
		<PageNav prev={data.prev} next={data.next} />
	</div>

	{/if}
</PageShell>

<style>
	.rule-id {
		font-family: var(--font-display);
		font-size: var(--text-2xl);
		font-weight: 700;
		letter-spacing: .04em;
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

	.stars {
		color: var(--ink-f);
		letter-spacing: .04em;
		font-size: var(--text-xs);

		&.conf5 { color: var(--red-dk); }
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

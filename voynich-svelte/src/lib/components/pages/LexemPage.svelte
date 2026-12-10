<script>
	import { onMount } from 'svelte';
	import { STATS } from '$lib';
	import ToolShell from '$lib/components/ToolShell.svelte';
	import ToolPager from '$lib/components/ToolPager.svelte';
	import ToolPanel from '$lib/components/ToolPanel.svelte';
	import ToolDossier from '$lib/components/ToolDossier.svelte';
	import StatGrid from '$lib/components/StatGrid.svelte';
	import EvidenceGrid from '$lib/components/EvidenceGrid.svelte';
	import Chip from '$lib/components/Chip.svelte';
	import LexiconEntrySummary from '$lib/components/sections/lexicon/LexiconEntrySummary.svelte';
	import MorphologyBuilderSection from '$lib/components/sections/lexicon/MorphologyBuilderSection.svelte';
	import { morphologyBuilderContent } from '$lib/components/sections/lexicon/morphology-builder.content.js';
	import { queryLexicon, RECORD_BY_EVA } from '$lib/components/sections/lexicon/lexicon-browser.utils.js';
	import { lexiconFilter as F } from '$lib/components/sections/lexicon/lexicon-filter.svelte.js';
	import { contextPanel } from '$lib/context-panel.svelte.js';
	import { archivedFolioPath } from '$lib/eva-utils.js';
	import { getLocale, link, tt } from '$lib/i18n/locale.svelte.js';

	/**
	 * Lexicon entry page, shared by /lexicon/[lexem] and /de/lexikon/[lexem]: a
	 * dossier with the entry summary in a sticky sidebar and compact panels for
	 * concordance, evidence, corpus statistics, neighbours, word family,
	 * segmentation, backtest and the morphology builder.
	 * @type {{ data: Awaited<ReturnType<typeof import('$lib/server/lexem-page.load.js').load>> }}
	 */
	let { data } = $props();

	const CONCORDANCE_PAGE = 50;

	const entry = $derived(data.entry);
	const record = $derived(RECORD_BY_EVA.get(data.entry.eva));
	const MB = $derived(morphologyBuilderContent(getLocale()));

	onMount(() => contextPanel.close());

	// Returning to the lexicon browser shows this entry selected.
	$effect(() => {
		F.selected = data.entry.eva;
	});

	// ── Pager: step through the browser's current results when the entry is among them ──
	// Client-only (module state differs between server and browser), so the server's
	// alphabetical prev/next renders first and the filtered order takes over after mount.
	let mounted = $state(false);
	onMount(() => { mounted = true; });

	const browserRows = $derived(mounted ? queryLexicon(F.currentFilters(), F.sort).rows : null);
	const browserIndex = $derived(browserRows ? browserRows.findIndex((r) => r.eva === data.entry.eva) : -1);

	/** @param {import('$lib/components/sections/lexicon/lexicon-browser.utils.js').BrowserRecord | undefined} r */
	const recordLink = (r) => (r ? { href: link('/lexicon/' + encodeURIComponent(r.eva)), label: r.eva, title: r.entry.de } : null);
	/** @param {{ href: string, label: string, subtitle: string } | null} p */
	const serverLink = (p) => (p ? { href: p.href, label: p.label, title: p.subtitle } : null);

	const pagerState = $derived(
		browserRows && browserIndex >= 0
			? {
				prev: recordLink(browserRows[browserIndex - 1]),
				next: recordLink(browserRows[browserIndex + 1]),
				position: `${browserIndex + 1} / ${browserRows.length}`,
				filtered: F.activeCount() > 0 || F.sort.col !== '',
			}
			: {
				prev: serverLink(data.prev),
				next: serverLink(data.next),
				position: `${data.position.index + 1} / ${data.position.total}`,
				filtered: false,
			}
	);

	// ── Overview figures ──
	const overview = $derived([
		...(data.frequency ? [{ value: data.frequency.count.toLocaleString(), label: tt('lexPage.occurrence') }] : []),
		...(data.frequency?.nonParagraphCount ? [{ value: data.frequency.nonParagraphCount.toLocaleString(), label: tt('freq.col.nonParagraphCount') }] : []),
		{ value: entry.folioCount, label: tt(entry.folioCount === 1 ? 'common.folio' : 'common.folios') },
		...(data.anchorFolio ? [{ value: data.anchorFolio.id, label: tt('lexPage.anchorFolio'), href: data.anchorFolio.href, title: entry.anchorFolio }] : []),
		{ value: entry.rulesApplied.includes('R43') ? '✓' : '✗', label: 'R43', valueClass: entry.rulesApplied.includes('R43') ? 'val-ok' : 'val-no' },
	]);

	// ── Corpus position (boundary statistics) ──
	const freqGroups = $derived.by(() => {
		const f = data.frequency;
		if (!f) return [];
		/** @type {{ title: string, rows: { label: string, value: number }[] }[]} */
		const groups = [
			{ title: tt('lexPage.lines'), rows: [
				{ label: tt('lexPage.req.lineStart'), value: f.lineStart },
				{ label: tt('lexPage.req.lineEnd'), value: f.lineEnd },
				{ label: tt('lexPage.beforePlant'), value: f.lineEndPlant },
			] },
			{ title: tt('lexPage.phrases'), rows: [
				{ label: tt('freq.col.phraseStart'), value: f.phraseStart },
				{ label: tt('freq.col.phraseEnd'), value: f.phraseEnd },
				{ label: tt('lexPage.beforePlant'), value: f.phraseEndPlant },
			] },
			{ title: tt('lexPage.paragraphs'), rows: [
				{ label: tt('freq.col.paragraphEnd'), value: f.paragraphEnd },
				{ label: tt('lexPage.beforePlant'), value: f.paragraphEndPlant },
			] },
		];
		return groups
			.map((g) => ({ ...g, rows: g.rows.filter((r) => r.value) }))
			.filter((g) => g.rows.length);
	});

	// ── Neighbours ──
	const maxNeighborCount = $derived(
		data.neighbors
			? Math.max(1, ...data.neighbors.left.map((n) => n.count), ...data.neighbors.right.map((n) => n.count))
			: 1
	);

	// ── Concordance: render in pages, the list can run to hundreds of lines ──
	let concordanceShown = $state(CONCORDANCE_PAGE);
	$effect(() => {
		void data.entry.eva;
		concordanceShown = CONCORDANCE_PAGE;
	});
	const concordanceRows = $derived(data.concordance ? data.concordance.rows.slice(0, concordanceShown) : []);
	const concordanceMeta = $derived(
		!data.concordance
			? ''
			: data.concordance.rows.length < data.concordance.total
				? tt('lexPage.concordanceCapped', { shown: data.concordance.rows.length, n: data.concordance.total })
				: tt('lexPage.concordanceCount', { n: data.concordance.total })
	);

	/** @param {string} folio */
	const folioHref = (folio) => link(archivedFolioPath(folio));

	/**
	 * Folio page with the consensus transcription open, scrolled to the line
	 * (#locus-…) and the word marked in it (see FolioTextLayer).
	 * @param {{ folio: string, locus: string }} row
	 */
	const lineHref = (row) =>
		`${folioHref(row.folio)}&consensus=1&word=${encodeURIComponent(data.entry.eva)}#locus-${encodeURIComponent(row.locus)}`;
</script>

<svelte:head>
	<title>{tt('lexPage.meta.title', { eva: entry.eva, brand: tt('brand.system'), version: STATS.version })}</title>
	<meta name="description" content={tt('lexPage.meta.desc', { eva: entry.eva, de: entry.de ?? '', heb: entry.heb ?? '' })} />
</svelte:head>

{#snippet pager()}
	<ToolPager
		backHref={link('/lexicon')}
		backLabel={tt('common.lexicon')}
		prev={pagerState.prev}
		next={pagerState.next}
		position={pagerState.position}
		positionTitle={tt(pagerState.filtered ? 'pager.positionTitle' : 'pager.positionTitlePlain')}
	/>
{/snippet}

{#snippet familyGroup(/** @type {string} */ label, /** @type {{ eva: string, de: string, type?: string }[]} */ members, /** @type {number} */ total)}
	{#if members.length}
		<div class="family-group">
			<h3 class="sub-title">{label}<span class="sub-count">{total}</span></h3>
			<ul class="family-list">
				{#each members as m (m.eva)}
					<li>
						<a class="family-chip" href={link('/lexicon/' + encodeURIComponent(m.eva))} title={m.de}>
							<span class="family-eva">{m.eva}</span>
							{#if m.type}<span class="family-type">{m.type}</span>{/if}
						</a>
					</li>
				{/each}
			</ul>
		</div>
	{/if}
{/snippet}

<ToolShell title={tt('lexPage.title')} actions={pager}>
	<ToolDossier>
		{#snippet side()}
			{#if record}
				<LexiconEntrySummary
					{record}
					heading="h1"
					openHref={link('/lexicon')}
					openLabel={tt('lexPage.showInLexicon')}
					showEvidence={false}
				/>
			{/if}
		{/snippet}

		<StatGrid items={overview} dark />

		{#if data.concordance}
			<ToolPanel id="concordance" title={tt('lexPage.concordance')} meta={concordanceMeta} intro={tt('lexPage.concordanceIntro')}>
				<ol class="kwic">
					{#each concordanceRows as row, i (i)}
						<li class="kwic-row">
							<a class="kwic-locus" href={lineHref(row)}>{row.folio} <span>{row.locus}</span></a>
							<span class="kwic-left">{row.left}</span>
							<span class="kwic-key">{entry.eva}</span>
							<span class="kwic-right">{row.right}</span>
						</li>
					{/each}
				</ol>
				{#if concordanceShown < data.concordance.rows.length}
					<button class="more-btn" onclick={() => { concordanceShown += CONCORDANCE_PAGE * 2; }}>
						{tt('lexPage.showMore', { n: Math.min(CONCORDANCE_PAGE * 2, data.concordance.rows.length - concordanceShown) })}
					</button>
				{/if}
			</ToolPanel>
		{/if}

		{#if data.evidenceFolios?.length}
			<ToolPanel
				id="evidence"
				title={tt('lexPage.evidence', { n: data.evidenceFolios.length, folio: tt(data.evidenceFolios.length === 1 ? 'common.folio' : 'common.folios') })}
			>
				<EvidenceGrid groups={data.evidenceFolios} dark>
					{#snippet card(group)}
						<div class="ev-head">
							<a class="ev-folio" href={folioHref(group.folio)}>{group.folio}</a>
							{#if group.firstAttestation}<Chip variant="gold" dark title={tt('lexPage.firstAttestation')}>{tt('lexPage.firstAttested')}</Chip>{/if}
						</div>
						<ul class="ev-rows">
							{#each group.occurrences as occ, oi (oi)}
								<li>
									<span class="ev-pos">{occ.para}</span>
									<span class="ev-text">{occ.majority.join('/')}</span>
									<span class="ev-ratio" class:ev-ratio--ok={occ.agreedCount === occ.totalCount}>{occ.agreedCount}/{occ.totalCount}</span>
								</li>
							{/each}
						</ul>
					{/snippet}
				</EvidenceGrid>
			</ToolPanel>
		{/if}

		{#if freqGroups.length}
			<ToolPanel id="corpus-position" title={tt('lexPage.corpusStats')}>
				<div class="stat-groups">
					{#each freqGroups as group (group.title)}
						<div>
							<h3 class="sub-title">{group.title}</h3>
							<StatGrid compact dark items={group.rows.map((row) => ({ value: row.value.toLocaleString(), label: row.label }))} />
						</div>
					{/each}
				</div>
			</ToolPanel>
		{/if}

		{#if data.neighbors}
			<ToolPanel id="neighbors" title={tt('lexPage.neighbors')} intro={tt('lexPage.neighborsIntro')}>
				<div class="neighbor-cols">
					{#each [{ title: tt('lexPage.leftNeighbors'), list: data.neighbors.left }, { title: tt('lexPage.rightNeighbors'), list: data.neighbors.right }] as side (side.title)}
						<div>
							<h3 class="sub-title">{side.title}</h3>
							<div class="neighbor-list">
								{#each side.list as n (n.word)}
									<svelte:element
										this={n.href ? 'a' : 'div'}
										href={n.href ?? undefined}
										class="neighbor-bar"
										class:neighbor-bar--static={!n.href}
										style:--pct="{(n.count / maxNeighborCount) * 100}%"
									>
										<span class="neighbor-word">{n.word}</span>
										<span class="neighbor-track"><span class="neighbor-fill"></span></span>
										<span class="neighbor-count">{n.count}</span>
									</svelte:element>
								{/each}
							</div>
						</div>
					{/each}
				</div>
			</ToolPanel>
		{/if}

		{#if data.family}
			<ToolPanel id="family" title={tt('lexPage.family')} intro={tt('lexPage.familyIntro')}>
				<div class="family">
					{@render familyGroup(tt('lexPage.family.bases'), data.family.bases, data.family.bases.length)}
					{@render familyGroup(tt('lexPage.family.derived'), data.family.derived, data.family.derived.length)}
					{@render familyGroup(tt('lexPage.family.siblings'), data.family.siblings, data.family.siblingTotal)}
					{@render familyGroup(tt('lexPage.family.variants'), data.family.variants, data.family.variants.length)}
				</div>
			</ToolPanel>
		{/if}

		{#if data.segmentation}
			<ToolPanel id="segmentation" title={tt('lexPage.segmentation')}>
				<div class="stat-groups">
					{#each [{ title: tt('lexPage.asPrefix'), seg: data.segmentation.asPrefix }, { title: tt('lexPage.asSuffix'), seg: data.segmentation.asSuffix }] as part (part.title)}
						{#if part.seg}
							<div>
								<h3 class="sub-title">{part.title}</h3>
								<StatGrid compact dark items={[
									{ value: part.seg.confirmed ? tt('lexPage.confirmed') : tt('lexPage.candidate'), label: tt('lexPage.status'), small: true, valueClass: part.seg.confirmed ? 'val-ok' : 'val-partial' },
									{ value: part.seg.support, label: tt('lexPage.support') },
									{ value: part.seg.branchingFactor, label: tt('lexPage.branchingFactor') },
								]} />
							</div>
						{/if}
					{/each}
				</div>

				{#if data.segmentation.stemCluster}
					<h3 class="sub-title sub-title--spaced">{tt('lexPage.stemCluster')}</h3>
					<dl class="facts">
						<dt>{tt('lexPage.stems')}</dt>
						<dd class="mono">
							{#each data.segmentation.stemCluster.stems as stem, si (stem)}
								<a class="eva-link" href={link('/lexicon/' + encodeURIComponent(stem))}>{stem}</a>{#if si < data.segmentation.stemCluster.stems.length - 1}, {/if}
							{/each}
						</dd>
						{#if data.segmentation.stemCluster.sharedPrefixes.length}
							<dt>{tt('lexPage.sharedPrefixes')}</dt>
							<dd class="mono">{data.segmentation.stemCluster.sharedPrefixes.join(', ')}</dd>
						{/if}
						{#if data.segmentation.stemCluster.sharedSuffixes.length}
							<dt>{tt('lexPage.sharedSuffixes')}</dt>
							<dd class="mono">{data.segmentation.stemCluster.sharedSuffixes.join(', ')}</dd>
						{/if}
						<dt>{tt('lexPage.totalSupport')}</dt>
						<dd>{data.segmentation.stemCluster.totalSupport}</dd>
					</dl>
				{/if}
			</ToolPanel>
		{/if}

		{#if data.backtest}
			<ToolPanel id="backtest" title={tt('lexPage.backtestPrediction')}>
				<div class="backtest-tags">
					<Chip variant={data.backtest.type === 'I' ? 'red' : 'blue'} dark>{tt('lexPage.type')} {data.backtest.type}</Chip>
					{#if data.backtest.pass !== null}
						<Chip variant={data.backtest.pass ? 'green' : 'gold'} dark>
							{data.backtest.pass ? '✓ ' + tt('lexPage.passed') : '✗ ' + tt('lexPage.failed')}
						</Chip>
					{/if}
				</div>

				<dl class="facts">
					<dt>{tt('lexPage.prediction')}</dt>
					<dd class="mono">{data.backtest.heb}</dd>
					{#if data.backtest.context}
						<dt>{tt('lexPage.context')}</dt>
						<dd>{data.backtest.context}</dd>
					{/if}
					{#if data.backtest.result}
						<dt>{tt('lexPage.result')}</dt>
						<dd>{data.backtest.result}</dd>
					{/if}
				</dl>

				{#if data.backtest.checks?.length}
					<h3 class="sub-title sub-title--spaced">{tt('lexPage.checks')}</h3>
					<ul class="checks">
						{#each data.backtest.checks as check, ci (ci)}
							<li class="check" class:check--pass={check.pass}>
								<span class="check-icon">{check.pass ? '✓' : '✗'}</span>
								<a class="ev-folio" href={folioHref(check.folio)}>{check.folio}</a>
								<span class="mono">{check.word}</span>
								<span>{tt('lexPage.req.' + check.require)}</span>
								{#if check.match && check.match !== 'exact'}<span class="check-dim">({tt('lexPage.match.' + check.match)})</span>{/if}
								{#if check.min}<span class="check-dim">min {check.min}</span>{/if}
								{#if check.para}<span class="check-dim">{check.para}</span>{/if}
							</li>
						{/each}
					</ul>
				{/if}
			</ToolPanel>
		{/if}

		{#if !entry.morph}
			<ToolPanel id="morphology" title={MB.title} intro={MB.intro}>
				<MorphologyBuilderSection {entry} hidePresets bare />
			</ToolPanel>
		{/if}
	</ToolDossier>
</ToolShell>

<style>
	/* ── Shared bits inside panels ────────────────────── */

	.sub-title {
		display: flex;
		align-items: baseline;
		gap: .5rem;
		margin: 0 0 .45rem;
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		font-weight: 400;
		letter-spacing: .08em;
		color: var(--dark-text-mid);

		&.sub-title--spaced { margin-top: 1rem; }
	}

	.sub-count {
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		letter-spacing: 0;
	}

	.mono {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
	}

	.stat-groups {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
		gap: 1rem 1.5rem;
	}

	.facts {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: .35rem 1rem;
		margin: 0;
		font-size: var(--text-sm);

		& dt {
			font-family: var(--font-smallcaps);
			font-size: var(--text-xs);
			letter-spacing: .06em;
			color: var(--dark-text-mid);
		}

		& dd {
			margin: 0;
			min-width: 0;
			color: var(--dark-text);
			overflow-wrap: anywhere;
		}
	}

	.eva-link {
		color: color-mix(in srgb, var(--gold) 60%, var(--dark-text));
		text-decoration: none;

		&:hover { color: var(--dark-text); text-decoration: underline dotted; }
	}

	.more-btn {
		margin-top: .6rem;
		padding: 3px 12px;
		border: 1px solid var(--dark-border);
		border-radius: var(--radius-sm);
		background: transparent;
		color: var(--dark-text-dim);
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		cursor: pointer;
		transition: color var(--t-fast), border-color var(--t-fast);

		&:hover { color: var(--dark-text); border-color: color-mix(in srgb, var(--gold) 55%, transparent); }
	}

	/* ── Concordance (keyword in context) ─────────────── */

	.kwic {
		max-height: 32rem;
		margin: 0;
		padding: 0;
		list-style: none;
		overflow-y: auto;
		overscroll-behavior: contain;
		container-type: inline-size;
	}

	.kwic-row {
		display: grid;
		grid-template-columns: 7.5rem minmax(0, 1fr) auto minmax(0, 1fr);
		align-items: baseline;
		gap: .6rem;
		padding: .25rem .25rem;
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		color: var(--dark-text-dim);

		& + .kwic-row { border-top: 1px solid color-mix(in srgb, var(--dark-border) 55%, transparent); }

		@container (max-width: 520px) {
			grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);

			& .kwic-locus { grid-column: 1 / -1; }
		}
	}

	.kwic-locus {
		font-size: var(--text-2xs);
		color: color-mix(in srgb, var(--gold) 60%, var(--dark-text));
		text-decoration: none;
		white-space: nowrap;

		& span { color: var(--dark-text-mid); }
		&:hover, &:hover span { color: var(--dark-text); }
	}

	/* Left context is clipped from its start, so the words next to the keyword stay visible. */
	.kwic-left {
		direction: rtl;
		text-align: right;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.kwic-key {
		padding: 0 .3rem;
		border-radius: var(--radius-sm);
		background: color-mix(in srgb, var(--gold) 22%, transparent);
		color: var(--dark-text);
		font-weight: 600;
	}

	.kwic-right {
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	/* ── Evidence cards ───────────────────────────────── */

	.ev-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: .4rem;
		margin-bottom: .4rem;
		padding-bottom: .3rem;
		border-bottom: 1px dashed var(--dark-border);
	}

	.ev-folio {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		font-weight: 600;
		color: color-mix(in srgb, var(--gold) 60%, var(--dark-text));
		text-decoration: none;

		&:hover { color: var(--dark-text); }
	}

	.ev-rows {
		display: flex;
		flex-direction: column;
		gap: .3rem;
		max-height: 8rem;
		margin: 0;
		padding: 0;
		list-style: none;
		overflow-y: auto;

		& li {
			display: flex;
			align-items: baseline;
			gap: .4rem;
			font-size: var(--text-xs);
		}
	}

	.ev-pos {
		flex-shrink: 0;
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		color: var(--dark-text-mid);
	}

	.ev-text {
		flex: 1;
		min-width: 0;
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		color: var(--dark-text-dim);
	}

	.ev-ratio {
		flex-shrink: 0;
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		color: color-mix(in srgb, var(--gold) 70%, var(--dark-text));

		&.ev-ratio--ok { color: color-mix(in srgb, var(--green) 55%, var(--dark-text)); }
	}

	/* ── Neighbours ───────────────────────────────────── */

	.neighbor-cols {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
		gap: 1rem 1.5rem;
	}

	.neighbor-list {
		display: flex;
		flex-direction: column;
		gap: .2rem;
	}

	.neighbor-bar {
		display: grid;
		grid-template-columns: minmax(5rem, 8rem) 1fr 2.5rem;
		align-items: center;
		gap: .6rem;
		padding: .15rem .3rem;
		border-radius: var(--radius-sm);
		text-decoration: none;
		transition: background var(--t-fast);

		&:hover:not(.neighbor-bar--static) { background: color-mix(in srgb, var(--dark-text) 6%, transparent); }
	}

	.neighbor-word {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		color: color-mix(in srgb, var(--gold) 60%, var(--dark-text));
		overflow: hidden;
		text-overflow: ellipsis;

		.neighbor-bar--static & { color: var(--dark-text-dim); }
	}

	.neighbor-track {
		height: 6px;
		border-radius: var(--radius-full);
		background: color-mix(in srgb, var(--dark-text) 8%, transparent);
		overflow: hidden;
	}

	.neighbor-fill {
		display: block;
		width: var(--pct);
		height: 100%;
		background: color-mix(in srgb, var(--gold) 65%, var(--dark-surface));
	}

	.neighbor-count {
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		color: var(--dark-text-mid);
		text-align: right;
	}

	/* ── Word family ──────────────────────────────────── */

	.family {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
		gap: 1rem 1.5rem;
	}

	.family-list {
		display: flex;
		flex-wrap: wrap;
		gap: .3rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.family-chip {
		display: inline-flex;
		align-items: baseline;
		gap: .35rem;
		padding: 1px 8px;
		border: 1px solid var(--dark-border);
		border-radius: var(--radius-sm);
		text-decoration: none;
		transition: border-color var(--t-fast);

		&:hover,
		&:focus-visible { border-color: color-mix(in srgb, var(--gold) 55%, transparent); }
	}

	.family-eva {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		color: color-mix(in srgb, var(--gold) 60%, var(--dark-text));
	}

	.family-type {
		font-size: var(--text-2xs);
		color: var(--dark-text-mid);
	}

	/* ── Backtest ─────────────────────────────────────── */

	.backtest-tags {
		display: flex;
		flex-wrap: wrap;
		gap: .3rem;
		margin-bottom: .8rem;
	}

	.checks {
		display: flex;
		flex-direction: column;
		gap: .25rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.check {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: .5rem;
		font-size: var(--text-xs);
		color: var(--dark-text);
	}

	.check-icon {
		font-family: var(--font-mono);
		color: color-mix(in srgb, var(--red) 55%, var(--dark-text));

		.check--pass & { color: color-mix(in srgb, var(--green) 55%, var(--dark-text)); }
	}

	.check-dim { color: var(--dark-text-mid); }
</style>

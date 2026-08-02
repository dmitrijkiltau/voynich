<script>
	import { STATS } from '$lib';
	import PageShell from '$lib/components/PageShell.svelte';
	import Eva from '$lib/components/Eva.svelte';
	import Chip from '$lib/components/Chip.svelte';
	import { contextPanel } from '$lib/context-panel.svelte.js';
	import { onMount } from 'svelte';
	import { toStars, starRating } from '$lib';
	import EvidenceGrid from '$lib/components/EvidenceGrid.svelte';
	import StatGrid from '$lib/components/StatGrid.svelte';
	import FolioButton from '$lib/components/FolioButton.svelte';
	import RuleButton from '$lib/components/RuleButton.svelte';
	import PageNav from '$lib/components/PageNav.svelte';
	import MorphologyBuilderSection from '$lib/components/sections/lexicon/MorphologyBuilderSection.svelte';
	import { tt, link } from '$lib/i18n/locale.svelte.js';

	let { data } = $props();

	let activeSection = $state('lexicon');

	onMount(() => contextPanel.close());

	const entry = () => data?.entry;

	const hasNetwork = $derived(
		!!(data?.outgoing?.length || data?.incoming?.length || data?.secondDegree?.length)
	);

	const hasLangData = $derived(
		!!(entry()?.layer || entry()?.register || entry()?.textFunc || entry()?.morph || entry()?.corpusType || entry()?.rulesApplied?.length)
	);

	const hasFrequency = $derived(!!data?.frequency);
	const neighbors = $derived(data?.neighbors);
	const maxNeighborCount = $derived(
		neighbors ? Math.max(1, ...neighbors.left.map((/** @type {{count:number}} */ n) => n.count), ...neighbors.right.map((/** @type {{count:number}} */ n) => n.count)) : 1
	);

	const freqGroups = $derived(() => {
		if (!data?.frequency) return [];
		const f = data.frequency;
		/** @type {{ title: string, rows: { label: string, value: number }[]}[]} */
		const groups = [];

		const stats = [];
		if (f.count) stats.push({ label: tt('lexPage.occurrence'), value: f.count });
		if (f.folioCount) stats.push({ label: 'Folios', value: f.folioCount });
		if (stats.length) groups.push({ title: tt('lexPage.statistics'), rows: stats });

		const lines = [];
		if (f.lineStart) lines.push({ label: tt('lexPage.req.lineStart'), value: f.lineStart });
		if (f.lineEnd) lines.push({ label: tt('lexPage.req.lineEnd'), value: f.lineEnd });
		if (f.lineEndPlant) lines.push({ label: tt('lexPage.beforePlant'), value: f.lineEndPlant });
		if (lines.length) groups.push({ title: tt('lexPage.lines'), rows: lines });

		const phrases = [];
		if (f.phraseStart) phrases.push({ label: tt('freq.col.phraseStart'), value: f.phraseStart });
		if (f.phraseEnd) phrases.push({ label: tt('freq.col.phraseEnd'), value: f.phraseEnd });
		if (f.phraseEndPlant) phrases.push({ label: tt('lexPage.beforePlant'), value: f.phraseEndPlant });
		if (phrases.length) groups.push({ title: tt('lexPage.phrases'), rows: phrases });

		const paras = [];
		if (f.paragraphEnd) paras.push({ label: tt('freq.col.paragraphEnd'), value: f.paragraphEnd });
		if (f.paragraphEndPlant) paras.push({ label: tt('lexPage.beforePlant'), value: f.paragraphEndPlant });
		if (paras.length) groups.push({ title: tt('lexPage.paragraphs'), rows: paras });

		return groups;
	});

	/**
	 * @param {string} require
	 */
	function checkLabel(require) {
		return tt('lexPage.req.' + require);
	}

	/**
	 * @param {string} match
	 */
	function matchLabel(match) {
		return tt('lexPage.match.' + match);
	}
</script>

<svelte:head>
	<title>{tt('lexPage.meta.title', { eva: entry()?.eva ?? '—', brand: tt('brand.system'), version: STATS.version })}</title>
	<meta name="description" content={tt('lexPage.meta.desc', { eva: entry()?.eva ?? '—', de: entry()?.de ?? '', heb: entry()?.heb ?? '' })} />
</svelte:head>

<PageShell
	bind:activeSection
>
	{#snippet hero()}
		{#if entry()}
			<header class="page-header">
				<div class="header-top">
					<span class="kicker">{tt('lexPage.title')}</span>
					{#if entry().candidate}
						<span class="badge badge--candidate">{tt('lexPage.candidate')}</span>
					{/if}
					{#if entry().uncertain}
						<span class="badge badge--uncertain" title={tt('lexPage.uncertain')}>?</span>
					{/if}
					{#if entry().opACandidate}
						<Chip variant="gold" title={tt('lexPage.opACandidateTitle')}>OP-A</Chip>
					{/if}
					{#if entry().isAnchor}
						<Chip variant="red">Anker I</Chip>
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
		{:else}
			<header class="page-header">
				<div class="header-top">
					<span class="kicker">{tt('lexPage.title')}</span>
				</div>
				<h1>{tt('lexPage.notFound')}</h1>
				<div class="header-de">{tt('lexPage.notFoundBody')}</div>
			</header>
		{/if}
	{/snippet}

	{#if entry()}
		<section class="content-section">
			<StatGrid variant="card" items={[
				{ value: toStars(entry().confidenceStars), label: tt('lexPage.confidence'), small: true, title: starRating(entry().confidenceStars) },
				{ value: entry().folioCount, label: entry().folioCount === 1 ? 'Folio' : 'Folios' },
				{ value: entry().rulesApplied.includes('R43') ? '✓' : '✗', label: 'R43', valueClass: entry().rulesApplied.includes('R43') ? 'val-ok' : 'val-no' },
				{ value: entry().anchorFolio.replace(/\s.+/, '').trim(), label: tt('lexPage.anchorFolio'), href: link('/folio/' + entry().anchorFolio.replace(/\s.+/, '').trim()), title: entry().anchorFolio },
			]} />

			{#if entry().isAnchor || entry().uncertain || entry().opACandidate}
				<div class="token-row">
					<div class="chip-row">
						{#if entry().isAnchor}<Chip variant="red">{tt('lexPage.typeI')}</Chip>{/if}
						{#if entry().uncertain}<Chip>{tt('lexPage.uncertain')}</Chip>{/if}
						{#if entry().opACandidate}<Chip variant="gold">{tt('lexPage.opACandidate')}</Chip>{/if}
					</div>
				</div>
			{/if}
		</section>

		{#if hasLangData}
			<section class="content-section">
				<h2 class="section-title">{tt('lexPage.langMorphGrammar')}</h2>
				<dl class="detail-list">
					{#if entry().layer}
						<dt>{tt('lexPage.layer')}</dt>
						<dd>{entry().layer}</dd>
					{/if}
					{#if entry().register}
						<dt>{tt('lexPage.register')}</dt>
						<dd>{entry().register}</dd>
					{/if}
					{#if entry().textFunc}
						<dt>{tt('lexPage.textFunc')}</dt>
						<dd>{entry().textFunc}</dd>
					{/if}
					{#if entry().morph}
						<dt>{tt('lexPage.morphology')}</dt>
						<dd class="mono">{entry().morph}</dd>
					{/if}
					{#if entry().corpusType}
						<dt>{tt('lexPage.corpus')}</dt>
						<dd>{entry().corpusType}{entry().corpusNote ? ' — ' + entry().corpusNote : ''}</dd>
					{/if}
				</dl>
				{#if entry().rulesApplied?.length}
					<div class="card-rules">
						<h3 class="lbl-xs card-subtitle">{tt('lexPage.rules')}</h3>
						<div class="chip-row">
							{#each entry().rulesApplied as ruleId ('rule-' + ruleId)}
								<RuleButton id={ruleId}>{ruleId}</RuleButton>
							{/each}
						</div>
					</div>
				{/if}
			</section>
		{/if}

		{#if data.evidenceFolios?.length}
			<section class="content-section">
				<h2 class="section-title">{tt('lexPage.evidence', { n: data.evidenceFolios.length, folio: data.evidenceFolios.length === 1 ? 'folio' : 'folios' })}</h2>
				<EvidenceGrid groups={data.evidenceFolios}>
					{#snippet card(group)}
						<div class="evidence-card-head">
							<FolioButton folio={group.folio} mono>{group.folio}</FolioButton>
							{#if group.firstAttestation}<Chip variant="gold" title={tt('lexPage.firstAttestation')}>{tt('lexPage.firstAttested')}</Chip>{/if}
						</div>
						<ul class="evidence-rows">
							{#each group.occurrences as occ, oi (oi)}
								<li>
									<span class="ev-pos">{occ.para}</span>
									<span class="ev-text">{occ.majority.join('/')}</span>
									<span class="ev-ratio" class:val-ok={occ.agreedCount === occ.totalCount} class:val-partial={occ.agreedCount !== occ.totalCount}>{occ.agreedCount}/{occ.totalCount}</span>
								</li>
							{/each}
						</ul>
					{/snippet}
				</EvidenceGrid>
			</section>
		{/if}

		{#if hasFrequency}
			<section class="content-section">
				<h2 class="section-title">{tt('lexPage.corpusStats')}</h2>
				<div class="card-row">
					{#each freqGroups() as group (group.title)}
						<div class="stat-group">
							<h3 class="stat-group-title">{group.title}</h3>
							<StatGrid compact items={group.rows.map((row) => ({ value: row.value.toLocaleString(), label: row.label }))} />
						</div>
					{/each}
				</div>
			</section>
		{/if}

		{#if data.backtest}
			<section class="content-section">
				<h2 class="section-title">{tt('lexPage.backtestPrediction')}</h2>
				<div class="card">
					<div class="backtest-header">
						<Chip variant={data.backtest.type === 'I' ? 'red' : 'blue'}>
							{tt('lexPage.type')} {data.backtest.type}
						</Chip>
						{#if data.backtest.pass !== null}
							<Chip variant={data.backtest.pass ? 'green' : 'gold'}>
								{data.backtest.pass ? '✓ ' + tt('lexPage.passed') : '✗ ' + tt('lexPage.failed')}
							</Chip>
						{/if}
					</div>

					<dl class="detail-list">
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
						<div class="bt-checks">
							<h3 class="bt-checks-title">{tt('lexPage.checks')}</h3>
							{#each data.backtest.checks as check, ci ('check-' + ci)}
								<div class="bt-check" class:bt-check--pass={check.pass} class:bt-check--fail={!check.pass}>
									<span class="bt-check-icon">{check.pass ? '✓' : '✗'}</span>
									<span class="bt-check-folio">
										<FolioButton folio={check.folio}>{check.folio}</FolioButton>
									</span>
									<span class="bt-check-word mono">{check.word}</span>
									<span class="bt-check-req">{checkLabel(check.require)}</span>
									{#if check.match && check.match !== 'exact'}
										<span class="bt-check-match">({matchLabel(check.match)})</span>
									{/if}
									{#if check.min}
										<span class="bt-check-min">min {check.min}</span>
									{/if}
									{#if check.para}
										<span class="bt-check-para">{check.para}</span>
									{/if}
								</div>
							{/each}
						</div>
					{/if}
				</div>
			</section>
		{/if}

		{#if neighbors}
			<section class="content-section">
				<h2 class="section-title">{tt('lexPage.neighbors')}</h2>
				<p class="section-intro">{tt('lexPage.neighborsIntro')}</p>
				<div class="card-row">
					<div class="card">
						<h3 class="card-title">{tt('lexPage.leftNeighbors')}</h3>
						<div class="neighbor-list">
							{#each neighbors.left as n (n.word)}
								<svelte:element this={n.href ? 'a' : 'div'} href={n.href ?? undefined} class="neighbor-bar" class:neighbor-bar--static={!n.href} style="--pct: {(n.count / maxNeighborCount) * 100}%">
									<span class="neighbor-word"><Eva>{n.word}</Eva></span>
									<span class="neighbor-track"><span class="neighbor-fill"></span></span>
									<span class="neighbor-count">{n.count}</span>
								</svelte:element>
							{/each}
						</div>
					</div>
					<div class="card">
						<h3 class="card-title">{tt('lexPage.rightNeighbors')}</h3>
						<div class="neighbor-list">
							{#each neighbors.right as n (n.word)}
								<svelte:element this={n.href ? 'a' : 'div'} href={n.href ?? undefined} class="neighbor-bar" class:neighbor-bar--static={!n.href} style="--pct: {(n.count / maxNeighborCount) * 100}%">
									<span class="neighbor-word"><Eva>{n.word}</Eva></span>
									<span class="neighbor-track"><span class="neighbor-fill"></span></span>
									<span class="neighbor-count">{n.count}</span>
								</svelte:element>
							{/each}
						</div>
					</div>
				</div>
			</section>
		{/if}

		{#if data.segmentation}
			<section class="content-section">
				<h2 class="section-title">{tt('lexPage.segmentation')}</h2>
				<div class="card-row">
					{#if data.segmentation.asPrefix}
						<div class="stat-group">
							<h3 class="stat-group-title">{tt('lexPage.asPrefix')}</h3>
							<StatGrid items={[
								{ value: data.segmentation.asPrefix.confirmed ? tt('lexPage.confirmed') : tt('lexPage.candidate'), label: tt('lexPage.status'), small: true, valueClass: data.segmentation.asPrefix.confirmed ? 'val-ok' : 'val-partial' },
								{ value: data.segmentation.asPrefix.support, label: tt('lexPage.support') },
								{ value: data.segmentation.asPrefix.branchingFactor, label: 'Branching Factor' },
							]} />
						</div>
					{/if}

					{#if data.segmentation.asSuffix}
						<div class="stat-group">
							<h3 class="stat-group-title">{tt('lexPage.asSuffix')}</h3>
							<StatGrid items={[
								{ value: data.segmentation.asSuffix.confirmed ? tt('lexPage.confirmed') : tt('lexPage.candidate'), label: tt('lexPage.status'), small: true, valueClass: data.segmentation.asSuffix.confirmed ? 'val-ok' : 'val-partial' },
								{ value: data.segmentation.asSuffix.support, label: tt('lexPage.support') },
								{ value: data.segmentation.asSuffix.branchingFactor, label: 'Branching Factor' },
							]} />
						</div>
					{/if}
				</div>

				{#if data.segmentation.stemCluster}
					<div class="card-row card-row--single">
						<div class="card">
							<h3 class="card-title">{tt('lexPage.stemCluster')}</h3>
							<dl class="detail-list">
								<dt>{tt('lexPage.stems')}</dt>
								<dd class="seg-stems">
									{#each data.segmentation.stemCluster.stems as stem, si ('stem-' + stem)}
										<a href={link('/lexikon/' + stem)} class="seg-stem-link"><Eva>{stem}</Eva></a>
										{#if si < data.segmentation.stemCluster.stems.length - 1}<span class="seg-sep">, </span>{/if}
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
						</div>
					</div>
				{/if}
			</section>
		{/if}

		{#if entry().note}
			<section class="content-section">
				<h2 class="section-title">{tt('lexPage.note')}</h2>
				<p class="note-text">{entry().note}</p>
			</section>
		{/if}

		{#if data.alias}
			<section class="content-section">
				<h2 class="section-title">{tt('lexPage.alias')}</h2>
				<div class="card">
					<dl class="detail-list">
						{#if data.alias.aliasFor}
							<dt>{tt('lexPage.aliasOf')}</dt>
							<dd><a href={link('/lexikon/' + data.alias.aliasFor)} class="alias-link"><Eva>{data.alias.aliasFor}</Eva></a></dd>
						{/if}
						{#if data.alias.aliases.length}
							<dt>{tt('lexPage.aliases')}</dt>
							<dd class="alias-list">
								{#each data.alias.aliases as alias, ai ('alias-' + alias)}
									<a href={link('/lexikon/' + alias)} class="alias-link"><Eva>{alias}</Eva></a>
									{#if ai < data.alias.aliases.length - 1}<span class="seg-sep">, </span>{/if}
								{/each}
							</dd>
						{/if}
					</dl>
				</div>
			</section>
		{/if}

		{#if hasNetwork}
			<section class="content-section">
				<h2 class="section-title">{tt('lexPage.wordNetwork')}</h2>

				<div class="net-graph">
					<div class="net-col net-col--in">
						{#if data.incoming?.length}
							{#each data.incoming as rel (rel.eva)}
								<div class="net-conn">
									<a href={link('/lexikon/' + rel.eva)} class="net-card net-card--in">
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
								<a href={link('/lexikon/' + rel.eva)} class="net-card net-card--out">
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
						<span class="net-second-label">{tt('lexPage.more')}</span>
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

		{#if !entry().morph}
			<MorphologyBuilderSection entry={entry()} hidePresets />
		{/if}

		<PageNav prev={data.prev} next={data.next} />
	{/if}
</PageShell>

<style>
	/* ── Header ──────────────────────────────────────────── */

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

	.page-header {
		display: grid;
    place-items: center;
		margin: 6rem 0;

		& h1 {
			margin: 0 0 .55rem;

			& :global(.eva) {
				font-family: var(--font-display);
				font-size: var(--text-2xl);
				font-weight: 400;
				color: var(--red);
				background: none;
				padding: 0;
				letter-spacing: .04em;
			}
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
		font-size: var(--text-base);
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
		background: var(--parch-d);
	}

	/* ── Badges ──────────────────────────────────────────── */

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

	.badge--uncertain {
		color: var(--ink-f);
		border: 1px solid var(--parch-dk);
		font-family: var(--font-mono);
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

	.card-row--single {
		grid-template-columns: 1fr;

		@media (min-width: 641px) {
			grid-template-columns: repeat(auto-fit, minmax(20rem, 1fr));
		}
	}

	.card {
		padding: 1.25rem 1.5rem;
		border: 1px solid var(--parch-dk);
		background: var(--parch-d);
	}

	.card-title {
		letter-spacing: .18em;
		margin-top: 0;
		margin-bottom: .8rem;
		padding-bottom: .4rem;
		border-bottom: 1px solid var(--parch-dk);
	}

	.card-subtitle {
		margin-top: .6rem;
	}

	.stat-group-title {
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .18em;
		color: var(--ink-f);
		margin: 0 0 .6rem;
	}

	.card-rules {
		margin-top: .8rem;
		padding-top: .6rem;
		border-top: 1px solid var(--parch-dk);
	}

	/* ── Detail list ─────────────────────────────────────── */

	.detail-list {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: .4rem .8rem;
		font-size: var(--text-xs);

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
	.val-partial { color: var(--gold); }

	.token-row {
		margin-top: 1rem;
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

	.evidence-rows {
		display: flex;
		flex-direction: column;
		gap: .3rem;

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

	/* ── Content sections ────────────────────────────────── */

	.content-section {
		margin-bottom: 2rem;
	}

	.section-title {
		margin-bottom: .75rem;
		padding-bottom: .35rem;
		border-bottom: 1px solid var(--parch-dk);
	}

	.section-intro {
		font-size: var(--text-xs);
		color: var(--ink-f);
		margin-bottom: .75rem;
		max-width: 68ch;
	}

	.chip-row {
		display: flex;
		flex-wrap: wrap;
		gap: .35rem;
	}

	.note-text {
		font-size: var(--text-xs);
		line-height: 1.75;
		color: var(--ink-l);
		max-width: 68ch;
	}

	.mono {
		font-family: var(--font-mono);
		font-size: var(--text-sm);
	}

	/* ── Backtest ────────────────────────────────────────── */

	.backtest-header {
		display: flex;
		align-items: center;
		gap: .5rem;
		margin-bottom: .8rem;
	}

	.bt-checks {
		margin-top: .8rem;
		border-top: 1px solid var(--parch-dk);
		padding-top: .6rem;
	}

	.bt-checks-title {
		letter-spacing: .12em;
		margin-bottom: .5rem;
	}

	.bt-check {
		display: flex;
		align-items: center;
		gap: .5rem;
		padding: .3rem .5rem;
		font-size: var(--text-xs);
		border-bottom: 1px solid var(--border);

		&:last-child {
			border-bottom: none;
		}
	}

	.bt-check-icon {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		width: 1.2rem;
		text-align: center;
		flex-shrink: 0;
	}

	.bt-check--pass .bt-check-icon { color: var(--green); }
	.bt-check--fail .bt-check-icon { color: var(--red-dk); }

	.bt-check-folio {
		flex-shrink: 0;
	}

	.bt-check-word {
		color: var(--red-dk);
	}

	.bt-check-req {
		color: var(--ink-f);
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .06em;
	}

	.bt-check-match {
		color: var(--ink-f);
		font-size: var(--text-xs);
		font-style: italic;
	}

	.bt-check-min {
		color: var(--ink-f);
		font-size: var(--text-mono);
		font-family: var(--font-mono);
	}

	.bt-check-para {
		color: var(--ink-f);
		font-size: var(--text-mono);
		font-family: var(--font-mono);
	}

	/* ── Neighbors ────────────────────────────────────────── */

	.neighbor-list {
		display: flex;
		flex-direction: column;
		gap: .15rem;
	}

	.neighbor-bar {
		display: grid;
		grid-template-columns: 5rem 1fr 2rem;
		align-items: center;
		gap: .5rem;
		padding: .25rem .35rem;
		text-decoration: none;
		color: inherit;
		border-radius: var(--radius-sm);
		transition: background var(--t-fast);

		&:hover {
			background: color-mix(in srgb, var(--gold) 12%, transparent);
		}

		& :global(.eva) {
			font-family: var(--font-mono);
			font-size: var(--text-sm);
			color: var(--red-dk);
			background: none;
			padding: 0;
		}
	}

	.neighbor-bar--static {
		cursor: default;

		&:hover {
			background: none;
		}

		& :global(.eva) {
			color: var(--ink);
		}
	}

	.neighbor-track {
		height: .45rem;
		background: var(--parch);
		border-radius: var(--radius-sm);
		overflow: hidden;
	}

	.neighbor-fill {
		display: block;
		height: 100%;
		width: var(--pct);
		background: color-mix(in srgb, var(--red-dk) 70%, var(--gold) 30%);
		border-radius: var(--radius-sm);
		transition: width var(--t-norm);
	}

	.neighbor-count {
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		color: var(--ink-f);
		text-align: right;
	}

	/* ── Segmentation ────────────────────────────────────── */

	.seg-stems {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
	}

	.seg-stem-link {
		text-decoration: none;
		color: var(--red-dk);

		&:hover {
			text-decoration: underline;
		}

		& :global(.eva) {
			font-family: var(--font-mono);
			font-size: var(--text-sm);
			color: inherit;
			background: none;
			padding: 0;
		}
	}

	.seg-sep {
		color: var(--ink-f);
		font-size: var(--text-xs);
	}

	/* ── Alias ───────────────────────────────────────────── */

	.alias-link {
		text-decoration: none;
		color: var(--red-dk);

		&:hover {
			text-decoration: underline;
		}

		& :global(.eva) {
			font-family: var(--font-mono);
			font-size: var(--text-sm);
			color: inherit;
			background: none;
			padding: 0;
		}
	}

	.alias-list {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
	}

	/* ── Wortnetz ────────────────────────────────────────── */

	.net-graph {
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		gap: .6rem 1rem;
		align-items: center;
		padding: 1.75rem 1rem;
		border: 1px solid var(--parch-dk);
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
		background: var(--parch-d);
		transition: border-color var(--t-fast) ease, box-shadow var(--t-fast) ease;
		min-width: 0;

		&:hover {
			border-color: var(--border);
			box-shadow: var(--shadow-sm);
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
		font-size: var(--text-mono);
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
		font-size: var(--text-xs);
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
		background: var(--parch-d);
		box-shadow: var(--shadow-sm);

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
		font-size: var(--text-mono);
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

</style>

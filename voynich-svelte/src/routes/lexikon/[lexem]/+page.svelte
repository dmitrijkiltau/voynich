<script>
	import { STATS } from '$lib';
	import PageShell from '$lib/components/PageShell.svelte';
	import Eva from '$lib/components/Eva.svelte';
	import Chip from '$lib/components/Chip.svelte';
	import { contextPanel } from '$lib/context-panel.svelte.js';
	import { onMount } from 'svelte';
	import { toStars, starRating } from '$lib';
	import ChipsSection from '$lib/components/ChipsSection.svelte';
	import FolioButton from '$lib/components/FolioButton.svelte';
	import RuleButton from '$lib/components/RuleButton.svelte';
	import PageNav from '$lib/components/PageNav.svelte';
	import MorphologyBuilderSection from '$lib/components/sections/lexicon/MorphologyBuilderSection.svelte';

	let { data } = $props();

	let activeSection = $state('lexicon');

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
		!!(entry()?.layer || entry()?.register || entry()?.textFunc || entry()?.morph || entry()?.corpusType || entry()?.rulesApplied?.length)
	);

	const hasFrequency = $derived(!!data?.frequency);
	const hasCitingRules = $derived(!!data?.citingRules?.length);
	const neighbors = $derived(data?.neighbors);

	const freqGroups = $derived(() => {
		if (!data?.frequency) return [];
		const f = data.frequency;
		/** @type {{ title: string, rows: { label: string, value: number }[]}[]} */
		const groups = [];

		const stats = [];
		if (f.count) stats.push({ label: 'Vorkommen', value: f.count });
		if (f.folioCount) stats.push({ label: 'Folios', value: f.folioCount });
		if (stats.length) groups.push({ title: 'Statistiken', rows: stats });

		const lines = [];
		if (f.lineStart) lines.push({ label: 'Zeilenstart', value: f.lineStart });
		if (f.lineEnd) lines.push({ label: 'Zeilenende', value: f.lineEnd });
		if (f.lineEndPlant) lines.push({ label: 'davon vor Pflanze', value: f.lineEndPlant });
		if (lines.length) groups.push({ title: 'Zeilen', rows: lines });

		const phrases = [];
		if (f.phraseStart) phrases.push({ label: 'Phrasenanfang', value: f.phraseStart });
		if (f.phraseEnd) phrases.push({ label: 'Phrasenende', value: f.phraseEnd });
		if (f.phraseEndPlant) phrases.push({ label: 'davon vor Pflanze', value: f.phraseEndPlant });
		if (phrases.length) groups.push({ title: 'Phrasen', rows: phrases });

		const paras = [];
		if (f.paragraphEnd) paras.push({ label: 'Paragraphenende', value: f.paragraphEnd });
		if (f.paragraphEndPlant) paras.push({ label: 'davon vor Pflanze', value: f.paragraphEndPlant });
		if (paras.length) groups.push({ title: 'Paragraphen', rows: paras });

		return groups;
	});

	/**
	 * @param {string} require
	 */
	function checkLabel(require) {
		/** @type {Record<string, string>} */
		const map = {
			exists: 'Vorkommen',
			lineEnd: 'Zeilenende',
			lineStart: 'Zeilenstart',
			colophon: 'Kolophon',
			plant: 'Pflanzen-Annotation',
			terminal: 'Abschluss',
			consecutive: 'Aufeinanderfolgend',
			count: 'Mindestanzahl',
			paragraph: 'Absatz',
		};
		return map[require] ?? require;
	}

	/**
	 * @param {string} match
	 */
	function matchLabel(match) {
		/** @type {Record<string, string>} */
		const map = { exact: 'exakt', suffix: 'Suffix', prefix: 'Präfix', contains: 'Enthält' };
		return map[match] ?? match;
	}
</script>

<svelte:head>
	<title>{entry()?.eva ?? 'Lexem'} — Lexikon · Voynich Entzifferungssystem {STATS.version}</title>
	<meta name="description" content="Lexikon-Eintrag {entry()?.eva ?? 'unbekannt'}: {entry()?.de ?? ''} — Hebräisch {entry()?.heb ?? ''}" />
</svelte:head>

<PageShell
	bind:activeSection
>
	{#snippet hero()}
		{#if entry()}
			<header class="page-header">
				<div class="header-top">
					<span class="kicker">Lexikon-Eintrag</span>
					{#if entry().candidate}
						<span class="badge badge--candidate">Kandidat</span>
					{/if}
					{#if entry().uncertain}
						<span class="badge badge--uncertain" title="Semantik unsicher">?</span>
					{/if}
					{#if entry().opACandidate}
						<Chip variant="gold" title="Randartefakt-Kandidat — siehe OP-A">OP-A</Chip>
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
					<span class="kicker">Lexikon-Eintrag</span>
				</div>
				<h1>Lexem nicht gefunden</h1>
				<div class="header-de">Dieser Eintrag existiert nicht im Lexikon.</div>
			</header>
		{/if}
	{/snippet}

	{#if entry()}
		<div class="card-row">
			{#if hasLangData}
				<section>
					<h2 class="section-title">Sprache, Morphologie &amp; Grammatik</h2>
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
					{#if entry().rulesApplied?.length}
						<div class="card-rules">
							<h3 class="lbl-xs card-subtitle">Regeln</h3>
							<div class="chip-row">
								{#each entry().rulesApplied as ruleId ('rule-' + ruleId)}
									<RuleButton id={ruleId}>{ruleId}</RuleButton>
								{/each}
							</div>
						</div>
					{/if}
				</section>
			{/if}

			<section>
				<h2 class="section-title">Validierung</h2>
				<dl class="detail-list">
					<dt>Konfidenz</dt>
					<dd>
						<span class="stars" title={starRating(entry().confidenceStars)}>
							{toStars(entry().confidenceStars)}
						</span>
					</dd>

					<dt>R43</dt>
					<dd class={entry().rulesApplied.includes('R43') ? 'val-ok' : 'val-no'}>
						{entry().rulesApplied.includes('R43') ? '✓ erfüllt' : '✗ nicht erfüllt'}
					</dd>

					<dt>Anker-Folio</dt>
					<dd>
						<FolioButton folio={entry().anchorFolio.replace(/\s.+/, '').trim()}>
							{entry().anchorFolio}
						</FolioButton>
					</dd>

					<dt>Vorkommen</dt>
					<dd>{entry().folioCount} Folio{entry().folioCount === 1 ? '' : 's'}</dd>

					{#if entry().isAnchor}
						<dt>Anker</dt>
						<dd><Chip variant="red">Typ-I-Backtest</Chip></dd>
					{/if}

					{#if entry().uncertain}
						<dt>Sicherheit</dt>
						<dd><Chip>unsicher</Chip></dd>
					{/if}

					{#if entry().opACandidate}
						<dt>Status</dt>
						<dd><Chip variant="gold">OP-A-Kandidat</Chip></dd>
					{/if}
				</dl>
			</section>
		</div>

		{#if hasCitingRules}
			<section class="content-section">
				<h2 class="section-title">Zitierende Regeln</h2>
				<p class="section-intro">Grammatikregeln, die dieses Lexem als diagnostisches Beispiel verwenden.</p>
				<div class="chip-row">
					{#each data.citingRules as ruleId ('cite-' + ruleId)}
						<RuleButton id={ruleId}>{ruleId}</RuleButton>
					{/each}
				</div>
			</section>
		{/if}

		{#if entry().evidence}
			<section class="content-section">
				<h2 class="section-title">Evidenz</h2>
				<ChipsSection>
					{#each entryEvidenceFolios as evidence (evidence)}
						<FolioButton folio={evidence.replace(/\s.+/, '').trim()}>{evidence}</FolioButton>
					{/each}
				</ChipsSection>
			</section>
		{/if}

		{#if hasFrequency}
			<section class="content-section">
				<h2 class="section-title">Korpusstatistik</h2>
				<div class="card-row">
					{#each freqGroups() as group (group.title)}
						<div class="card">
							<h3 class="card-title">{group.title}</h3>
							<dl class="detail-list">
								{#each group.rows as row (row.label)}
									<dt>{row.label}</dt>
									<dd>{row.value.toLocaleString()}</dd>
								{/each}
							</dl>
						</div>
					{/each}
				</div>
			</section>
		{/if}

		{#if data.backtest}
			<section class="content-section">
				<h2 class="section-title">Backtest-Vorhersage</h2>
				<div class="card">
					<div class="backtest-header">
						<Chip variant={data.backtest.type === 'I' ? 'red' : 'blue'}>
							Typ {data.backtest.type}
						</Chip>
						{#if data.backtest.pass !== null}
							<Chip variant={data.backtest.pass ? 'green' : 'gold'}>
								{data.backtest.pass ? '✓ bestanden' : '✗ nicht bestanden'}
							</Chip>
						{/if}
					</div>

					<dl class="detail-list">
						<dt>Vorhersage</dt>
						<dd class="mono">{data.backtest.heb}</dd>

						{#if data.backtest.context}
							<dt>Kontext</dt>
							<dd>{data.backtest.context}</dd>
						{/if}

						{#if data.backtest.result}
							<dt>Ergebnis</dt>
							<dd>{data.backtest.result}</dd>
						{/if}
					</dl>

					{#if data.backtest.checks?.length}
						<div class="bt-checks">
							<h3 class="bt-checks-title">Prüfungen</h3>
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
				<h2 class="section-title">Nächste Nachbarn</h2>
				<p class="section-intro">Häufigste unmittelbare Nachbarn des Lexems im Korpus.</p>
				<div class="card-row">
					<div class="card">
						<h3 class="card-title">Linke Nachbarn</h3>
						<dl class="detail-list">
							{#each neighbors.left as n (n.word)}
								<dt><a href="/lexikon/{n.word}" class="neighbor-link"><Eva>{n.word}</Eva></a></dt>
								<dd>{n.count}</dd>
							{/each}
						</dl>
					</div>
					<div class="card">
						<h3 class="card-title">Rechte Nachbarn</h3>
						<dl class="detail-list">
							{#each neighbors.right as n (n.word)}
								<dt><a href="/lexikon/{n.word}" class="neighbor-link"><Eva>{n.word}</Eva></a></dt>
								<dd>{n.count}</dd>
							{/each}
						</dl>
					</div>
				</div>
			</section>
		{/if}

		{#if data.segmentation}
			<section class="content-section">
				<h2 class="section-title">Segmentierung</h2>
				<div class="card-row card-row--single">
					{#if data.segmentation.asPrefix}
						<div class="card">
							<h3 class="card-title">Als Präfix</h3>
							<dl class="detail-list">
								<dt>Status</dt>
								<dd><Chip variant={data.segmentation.asPrefix.confirmed ? 'green' : 'default'}>
									{data.segmentation.asPrefix.confirmed ? 'bestätigt' : 'Kandidat'}
								</Chip></dd>
								<dt>Support</dt>
								<dd>{data.segmentation.asPrefix.support}</dd>
								<dt>Branching Factor</dt>
								<dd>{data.segmentation.asPrefix.branchingFactor}</dd>
							</dl>
						</div>
					{/if}

					{#if data.segmentation.asSuffix}
						<div class="card">
							<h3 class="card-title">Als Suffix</h3>
							<dl class="detail-list">
								<dt>Status</dt>
								<dd><Chip variant={data.segmentation.asSuffix.confirmed ? 'green' : 'default'}>
									{data.segmentation.asSuffix.confirmed ? 'bestätigt' : 'Kandidat'}
								</Chip></dd>
								<dt>Support</dt>
								<dd>{data.segmentation.asSuffix.support}</dd>
								<dt>Branching Factor</dt>
								<dd>{data.segmentation.asSuffix.branchingFactor}</dd>
							</dl>
						</div>
					{/if}

					{#if data.segmentation.stemCluster}
						<div class="card">
							<h3 class="card-title">Stem-Cluster</h3>
							<dl class="detail-list">
								<dt>Stems</dt>
								<dd class="seg-stems">
									{#each data.segmentation.stemCluster.stems as stem, si ('stem-' + stem)}
										<a href="/lexikon/{stem}" class="seg-stem-link"><Eva>{stem}</Eva></a>
										{#if si < data.segmentation.stemCluster.stems.length - 1}<span class="seg-sep">, </span>{/if}
									{/each}
								</dd>
								{#if data.segmentation.stemCluster.sharedPrefixes.length}
									<dt>Gemeinsame Präfixe</dt>
									<dd class="mono">{data.segmentation.stemCluster.sharedPrefixes.join(', ')}</dd>
								{/if}
								{#if data.segmentation.stemCluster.sharedSuffixes.length}
									<dt>Gemeinsame Suffixe</dt>
									<dd class="mono">{data.segmentation.stemCluster.sharedSuffixes.join(', ')}</dd>
								{/if}
								<dt>Gesamt-Support</dt>
								<dd>{data.segmentation.stemCluster.totalSupport}</dd>
							</dl>
						</div>
					{/if}
				</div>
			</section>
		{/if}

		{#if entry().note}
			<section class="content-section">
				<h2 class="section-title">Anmerkung</h2>
				<p class="note-text">{entry().note}</p>
			</section>
		{/if}

		{#if data.alias}
			<section class="content-section">
				<h2 class="section-title">Alias</h2>
				<div class="card">
					<dl class="detail-list">
						{#if data.alias.aliasFor}
							<dt>Alias von</dt>
							<dd><a href="/lexikon/{data.alias.aliasFor}" class="alias-link"><Eva>{data.alias.aliasFor}</Eva></a></dd>
						{/if}
						{#if data.alias.aliases.length}
							<dt>Aliase</dt>
							<dd class="alias-list">
								{#each data.alias.aliases as alias, ai ('alias-' + alias)}
									<a href="/lexikon/{alias}" class="alias-link"><Eva>{alias}</Eva></a>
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
				<h2 class="section-title">Wortnetz</h2>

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
						<span class="net-second-label">Weitere</span>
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

		<MorphologyBuilderSection entry={entry()} hidePresets />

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

		& > section {
			margin-top: 0;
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
		margin-bottom: .75rem;
		padding-bottom: .35rem;
		border-bottom: 1px solid var(--parch-dk);
	}

	.section-intro {
		font-size: var(--text-sm);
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
		font-size: var(--text-sm);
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
		font-size: var(--text-sm);
		border-bottom: 1px solid var(--border);

		&:last-child {
			border-bottom: none;
		}
	}

	.bt-check-icon {
		font-family: var(--font-mono);
		font-size: var(--text-xs);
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
		font-size: var(--text-xs);
		font-family: var(--font-mono);
	}

	.bt-check-para {
		color: var(--ink-f);
		font-size: var(--text-xs);
		font-family: var(--font-mono);
	}

	/* ── Neighbors ────────────────────────────────────────── */

	.neighbor-link {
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

</style>

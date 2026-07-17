<script>
	import { onMount } from 'svelte';
	import { LEXICON, STATS, toStars } from '$lib';
	import { TOKEN_INDEX } from '../lexicon/lexicon.meta.js';
	import { createRng } from '../home/gibberish.utils.js';
	import { buildSamplePool, seededSample, scoreSampledTokens, op5Verdict } from './cut.utils.js';
	import { runGenerativeCutProtocol, computeRuleCoverage } from './cut-generative.utils.js';
	import { RULES } from '../grammar/grammar-rules.data.js';
	import { CUT_CONTENT as C } from './cut.content.js';

	let sampleSize   = $state(300);
	let seed         = $state(Date.now());
	let seedLocked   = $state(false);

	let protocolResult = $state(/** @type {ReturnType<typeof scoreSampledTokens> | null} */ (null));
	let generativeResult = $state(/** @type {ReturnType<typeof runGenerativeCutProtocol> | null} */ (null));
	let protocolDone    = $state(false);
	let protocolDate    = $state('');
	let baseline = $state(/** @type {null|{ topGapMedian: number, top1Quote: number, ambiguityIndex: number, sampleSize: number, date: string }} */ (null));
	let expandedRow = $state(-1);
	let expandedGenRow = $state(-1);

	const coverage = computeRuleCoverage(RULES);

	function runProtocol() {
		const effectiveSeed = seedLocked ? seed : Date.now();
		if (!seedLocked) seed = effectiveSeed;
		const rng = createRng(effectiveSeed);
		const pool = buildSamplePool(TOKEN_INDEX);
		const sampled = seededSample(pool, sampleSize, rng);

		protocolResult = scoreSampledTokens(sampled, LEXICON);
		generativeResult = runGenerativeCutProtocol(sampled, RULES);
		protocolDate = new Date().toLocaleDateString('de-DE', { day: '2-digit', month: 'long', year: 'numeric' });
		protocolDone = true;

		try {
			const stored = sessionStorage.getItem('cut_baseline');
			if (stored) baseline = JSON.parse(stored);
		} catch (_e) { baseline = null; }

		try {
			sessionStorage.setItem('cut_baseline', JSON.stringify({
				topGapMedian: protocolResult.topGapMedian,
				top1Quote: protocolResult.top1Quote,
				ambiguityIndex: protocolResult.ambiguityIndex,
				sampleSize: protocolResult.sampleSize,
				date: protocolDate,
			}));
		} catch (_e) { /* sessionStorage may be unavailable */ }
	}

	onMount(() => runProtocol());

	const verdict = $derived(protocolResult ? op5Verdict(protocolResult.topGapMedian, protocolResult.sampleSize) : null);

	/** @param {{prefix: string, root: string, suffix: string, connective?: boolean}} c */
	function formatCandidate(c) {
		if (c.connective) {
			const pre = c.prefix ? `[${c.prefix}-]` : '';
			return `${pre}Ø[-${c.suffix}]`;
		}
		const pre = c.prefix ? `[${c.prefix}-]` : '';
		const suf = c.suffix ? `[-${c.suffix}]` : '';
		return `${pre}${c.root}${suf}`;
	}

	function toggleRow(/** @type {number} */ i) {
		expandedRow = expandedRow === i ? -1 : i;
	}

	function toggleGenRow(/** @type {number} */ i) {
		expandedGenRow = expandedGenRow === i ? -1 : i;
	}
</script>

<section class="section" id="cut">
	<h2>{C.title}</h2>
	<p>{@html C.intro}</p>
	<div class="coverage-badge">{C.phase2.coverageLabel(coverage.rulesFormalized, coverage.rulesTotal)}</div>
	<div class="cut-phase-note">
		<p>{@html C.phaseNoteHtml(`${coverage.rulesFormalized.length}/${coverage.rulesTotal}`)}</p>
	</div>
	<div class="threshold-bar">
		<span class="thr thr-fail">{C.thresholds.fail}</span>
		<span class="thr-sep">·</span>
		<span class="thr thr-warn">{C.thresholds.warn}</span>
		<span class="thr-sep">·</span>
		<span class="thr thr-ok">{C.thresholds.target}</span>
	</div>

	<!-- ── Controls ──────────────────────────────────────────────────────────── -->
	<div class="cut-controls">
		<label class="lbl-2xs ctrl-label" for="cut-sample-input">{C.controls.sampleLabel}</label>
		<input
			id="cut-sample-input"
			class="wc-input"
			type="number"
			min="50" max="1000" step="50"
			bind:value={sampleSize}
		/>
		<label class="lbl-2xs ctrl-label" for="cut-seed-input">{C.controls.seedLabel}</label>
		<div class="seed-group">
			<input
				id="cut-seed-input"
				class="wc-input seed-input"
				type="number"
				bind:value={seed}
				disabled={!seedLocked}
			/>
			<button class="seed-toggle" onclick={() => seedLocked = !seedLocked}
				title={seedLocked ? C.controls.seedLock : C.controls.seedAuto}>
				{seedLocked ? '🔒' : '🔮'}
			</button>
		</div>
		<button class="run-btn run-btn--proto" onclick={runProtocol}>
			{protocolDone ? C.controls.protocolRepeat : C.controls.protocol}
		</button>
	</div>

	<!-- ── Aggregate protocol ────────────────────────────────────────────────── -->
	{#if protocolDone && protocolResult && verdict}
		<div class="protocol-section">
			<div class="protocol-head">
				<span class="lbl-xs protocol-title no-print">{C.protocol.title(protocolResult.sampleSize, protocolDate)}</span>
				<span class="lbl-xs protocol-title print-only">{C.protocol.titlePrint(STATS.version, protocolResult.sampleSize, protocolDate)}</span>
			</div>

			<div class="protocol-body">
				<div class="stats-grid">
					<div class="box hl stat-main"
						class:stat-fail={verdict === 'fail'}
						class:stat-warn={verdict === 'warn'}
					>
						<div class="box-title">{C.protocol.statLabels.topGapMedian}</div>
						<div class="stat-rate"
							class:rate-fail={verdict === 'fail'}
							class:rate-warn={verdict === 'warn'}
						>{protocolResult.topGapMedian}</div>
					</div>

					<div class="stat-cells">
						<div class="stat-cell">
							<span class="sc-n">{protocolResult.top1Quote} %</span>
							<span class="lbl-2xs sc-l">{C.protocol.statLabels.top1Quote}</span>
						</div>
						<div class="stat-cell">
							<span class="sc-n">{protocolResult.ambiguityIndex}</span>
							<span class="lbl-2xs sc-l">{C.protocol.statLabels.ambiguityIndex}</span>
						</div>
						<div class="stat-cell">
							<span class="sc-n">{protocolResult.sampleSize}</span>
							<span class="lbl-2xs sc-l">{C.protocol.statLabels.sampleSize}</span>
						</div>
						<div class="stat-cell">
							<span class="sc-n">{protocolResult.distinctTypeCount}</span>
							<span class="lbl-2xs sc-l">{C.protocol.statLabels.distinctTypes}</span>
						</div>
					</div>
				</div>

				{#if protocolResult.hotspotRules.length}
					<div class="hotspot-row">
						<span class="lbl-2xs">{C.protocol.hotspotLabel}</span>
						<span class="hotspot-badges">
							{#each protocolResult.hotspotRules as r (r.id)}
								<span class="hotspot-badge">{r.id} ({r.count})</span>
							{/each}
						</span>
					</div>
				{/if}
			</div>

			<div class="proto-verdict"
				class:verdict-fail={verdict === 'fail'}
				class:verdict-warn={verdict === 'warn'}
			>
				{#if verdict === 'fail'}
					{C.protocol.verdicts.fail(protocolResult.topGapMedian)}
				{:else if verdict === 'warn'}
					{C.protocol.verdicts.warn(protocolResult.topGapMedian)}
				{:else}
					{C.protocol.verdicts.ok(protocolResult.topGapMedian, protocolResult.sampleSize)}
				{/if}
			</div>

			{#if baseline}
				<div class="baseline-section">
					<span class="lbl-2xs">{C.baseline.label}</span>
					<span class="baseline-date">{C.baseline.prevRun} ({baseline.date})</span>
					<table class="dt baseline-table">
						<tbody>
							<tr><td>{C.protocol.statLabels.topGapMedian}</td><td class="ds-val">{baseline.topGapMedian}</td></tr>
							<tr><td>{C.protocol.statLabels.top1Quote}</td><td class="ds-val">{baseline.top1Quote} %</td></tr>
							<tr><td>{C.protocol.statLabels.ambiguityIndex}</td><td class="ds-val">{baseline.ambiguityIndex}</td></tr>
						</tbody>
					</table>
				</div>
			{/if}

			<div class="results-wrap table-wrap">
				<table class="dt gib-table">
					<thead>
						<tr>
							<th>{C.resultsColumns.num}</th>
							<th>{C.resultsColumns.token}</th>
							<th>{C.resultsColumns.candidates}</th>
							<th>{C.resultsColumns.topGap}</th>
							<th>{C.resultsColumns.best}</th>
							<th>{C.resultsColumns.score}</th>
							<th>{C.resultsColumns.stars}</th>
							<th>{C.resultsColumns.topRule}</th>
						</tr>
					</thead>
					<tbody>
						{#each protocolResult.perToken as r, i (i)}
							{@const winner = r.candidates[0]}
							<tr class="row-clickable" onclick={() => toggleRow(i)} role="button" tabindex="0">
								<td class="td-n">{i + 1}</td>
								<td class="td-eva">{r.token}</td>
								<td class="td-n">{r.metrics.candidateCount}</td>
								<td class="td-n">{r.metrics.topGap}</td>
								<td class="td-eva">{winner ? formatCandidate(winner) : '—'}</td>
								<td class="td-n">{winner ? winner.score : '—'}</td>
								<td class="td-stars">{winner?.entry ? toStars(winner.entry.confidenceStars) : '—'}</td>
								<td class="td-rule">{winner?.connective ? 'R41' : winner?.entry?.rulesApplied?.[0] ?? '—'}</td>
							</tr>
							{#if expandedRow === i}
								<tr class="detail-row">
									<td colspan="8">
										<div class="word-detail">
											<strong>{C.detail.heading}</strong>
											{#each r.candidates.slice(0, 10) as c, ci (ci)}
												<div class="candidate-row">
													<span class="cand-rank">#{ci + 1}</span>
													<span class="cand-lex">{c.connective ? 'R41' : c.entry ? '★' : ' '}</span>
													<span class="td-eva">{formatCandidate(c)}</span>
													<span class="cand-score">{c.score}</span>
													{#if c.connective}
														<span class="cand-gloss">{c.heb} ({c.de})</span>
													{:else if c.entry}
														<span class="cand-gloss">{c.entry.heb} ({c.entry.de})</span>
														{#if c.viaAlias}
															<span class="cand-alias">[Alias: {c.root} → {c.viaAlias}]</span>
														{/if}
													{:else}
														<span class="cand-gloss cand-nolex">{C.detail.noLexicon}</span>
													{/if}
												</div>
											{/each}
										</div>
									</td>
								</tr>
							{/if}
						{/each}
					</tbody>
				</table>
			</div>
		</div>
	{/if}

	<!-- ── Phase 2: Generativer CUT ──────────────────────────────────────────── -->
	{#if protocolDone && generativeResult}
		<div class="protocol-section">
			<div class="protocol-head">
				<span class="lbl-xs protocol-title">{C.phase2.title}</span>
			</div>

			<div class="protocol-body">
				<div class="stat-cells stat-cells--phase2">
					<div class="stat-cell">
						<span class="sc-n">{generativeResult.r41RejectRate} %</span>
						<span class="lbl-2xs sc-l">{C.phase2.statLabels.r41RejectRate}</span>
					</div>
					<div class="stat-cell">
						<span class="sc-n">{generativeResult.meanBranchCount}</span>
						<span class="lbl-2xs sc-l">{C.phase2.statLabels.meanBranchCount}</span>
					</div>
					<div class="stat-cell">
						<span class="sc-n">{generativeResult.tokensWithBranching}</span>
						<span class="lbl-2xs sc-l">{C.phase2.statLabels.tokensWithBranching}</span>
					</div>
					<div class="stat-cell">
						<span class="sc-n">{generativeResult.truncatedCount}</span>
						<span class="lbl-2xs sc-l">{C.phase2.statLabels.truncatedCount}</span>
					</div>
				</div>
			</div>

			<div class="results-wrap table-wrap">
				<table class="dt gib-table">
					<thead>
						<tr>
							<th>{C.phase2.resultsColumns.num}</th>
							<th>{C.phase2.resultsColumns.token}</th>
							<th>{C.phase2.resultsColumns.prefixes}</th>
							<th>{C.phase2.resultsColumns.root}</th>
							<th>{C.phase2.resultsColumns.r40}</th>
							<th>{C.phase2.resultsColumns.d1d2}</th>
							<th>{C.phase2.resultsColumns.readings}</th>
							<th>{C.phase2.resultsColumns.branchCount}</th>
						</tr>
					</thead>
					<tbody>
						{#each generativeResult.perToken as r, i (i)}
							<tr
								class="row-clickable"
								class:row-rejected={!r.candidate}
								onclick={() => r.candidate && toggleGenRow(i)}
								role="button" tabindex="0"
							>
								<td class="td-n">{i + 1}</td>
								<td class="td-eva">{r.token}</td>
								{#if r.candidate}
									<td class="td-eva">{r.candidate.prefixes.join('+') || '—'}</td>
									<td class="td-eva">{r.candidate.root}</td>
									<td class="td-rule">{r.candidate.r40}</td>
									<td class="td-rule">{r.candidate.d1 ? 'D1 ' : ''}{r.candidate.d2 ? 'D2' : ''}{!r.candidate.d1 && !r.candidate.d2 ? '—' : ''}</td>
									<td class="td-eva">{r.candidate.readings[0]}{r.candidate.readings.length > 1 ? ` (+${r.candidate.readings.length - 1})` : ''}</td>
									<td class="td-n">{r.candidate.branchCount}</td>
								{:else}
									<td colspan="6" class="td-rejected">{C.phase2.rejectedLabel}</td>
								{/if}
							</tr>
							{#if expandedGenRow === i && r.candidate}
								<tr class="detail-row">
									<td colspan="8">
										<div class="word-detail">
											<strong>{C.phase2.detailHeading}</strong>
											{#each r.candidate.readings as reading, ri (ri)}
												<div class="candidate-row">
													<span class="cand-rank">#{ri + 1}</span>
													<span class="td-eva">{reading}</span>
												</div>
											{/each}
										</div>
									</td>
								</tr>
							{/if}
						{/each}
					</tbody>
				</table>
			</div>
		</div>
	{/if}
</section>

<style>
	.coverage-badge {
		display: inline-block;
		font-family: var(--font-mono);
		font-size: var(--text-xs);
		color: color-mix(in srgb, var(--gold) 80%, var(--ink));
		background: color-mix(in srgb, var(--gold) 8%, transparent);
		border: 1px solid color-mix(in srgb, var(--gold) 25%, transparent);
		padding: .18rem .55rem;
		margin-bottom: .6rem;
	}

	.cut-phase-note {
		margin-bottom: .8rem;

		& p {
			font-size: var(--text-sm);
			line-height: 1.6;
			color: var(--ink-l);
			font-style: italic;
		}
	}

	.threshold-bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: .3rem .5rem;
		font-size: var(--text-xs);
		margin-bottom: 1.2rem;
	}

	.thr {
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .08em;
		padding: .18rem .55rem;
		white-space: nowrap;
	}

	.thr-fail { background: color-mix(in srgb, var(--red) 10%, transparent); color: var(--red); border: 1px solid color-mix(in srgb, var(--red) 25%, transparent); }
	.thr-warn { background: color-mix(in srgb, var(--gold) 10%, transparent); color: var(--gold); border: 1px solid color-mix(in srgb, var(--gold) 30%, transparent); }
	.thr-ok   { background: color-mix(in srgb, var(--green) 8%, transparent);  color: var(--green);  border: 1px solid color-mix(in srgb, var(--green) 20%, transparent);  }
	.thr-sep  { color: var(--ink-f); opacity: .5; }

	/* ── Controls ───────────────────────────────────────── */

	.cut-controls {
		display: flex;
		align-items: center;
		gap: .7rem;
		margin-bottom: .8rem;
		flex-wrap: wrap;
	}

	.ctrl-label {
		letter-spacing: .15em;
	}

	.wc-input {
		width: 5rem;
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		color: var(--ink);
		background: rgba(255,255,255,.55);
		border: 1px solid var(--border);
		padding: .28rem .5rem;
		outline: none;

		&:focus {
			border-color: var(--gold);
			background: rgba(255,255,255,.8);
		}
	}

	.run-btn {
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .12em;
		text-transform: uppercase;
		color: var(--parch);
		background: var(--red);
		border: 1px solid var(--red);
		padding: .32rem 1rem;
		cursor: pointer;
		transition: all var(--t-norm);

		&:hover, &:focus-visible {
			background: color-mix(in srgb, var(--red) 85%, black);
			outline: none;
		}
	}

	.run-btn--proto {
		color: var(--red);
		background: transparent;
		border-color: var(--red);

		&:hover, &:focus-visible {
			background: color-mix(in srgb, var(--red) 8%, transparent);
		}
	}

	.seed-group {
		display: flex;
		align-items: center;
		gap: .3rem;
	}

	.seed-input {
		width: 6rem;

		&:disabled {
			opacity: .6;
			cursor: not-allowed;
		}
	}

	.seed-toggle {
		font-size: var(--text-sm);
		line-height: 1;
		padding: .45em .5rem .4em;
		background: transparent;
		border: 1px solid var(--border);
		cursor: pointer;

		&:hover {
			background: var(--parch-d);
		}
	}

	/* ── Protocol section ───────────────────────────────── */

	.protocol-section {
		margin-bottom: 2rem;
		border: 1px solid var(--border);
		overflow: hidden;
	}

	.protocol-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: .55rem .9rem;
		background: var(--parch-d);
		border-bottom: 1px solid var(--border);
	}

	.protocol-title {
		letter-spacing: .12em;
		color: var(--ink-l);
	}

	.protocol-body {
		padding: .9rem;
	}

	/* ── Stats grid ─────────────────────────────────────── */

	.stats-grid {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
		margin-bottom: 1rem;
		align-items: stretch;
	}

	.stat-main {
		flex: 0 1 220px;
		text-align: center;
		margin: 0;

		&.stat-fail { border-color: var(--red); }
		&.stat-warn { border-color: var(--gold); }
	}

	.stat-rate {
		font-family: var(--font-display);
		font-size: var(--text-2xl);
		color: var(--green);
		line-height: 1.1;
		margin: .4rem 0 .2rem;

		&.rate-fail { color: var(--red); }
		&.rate-warn { color: var(--gold); }
	}

	.stat-cells {
		flex: 1 1 320px;
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: .4rem;
	}

	.stat-cells--phase2 {
		flex: 1 1 100%;
	}

	.stat-cell {
		display: grid;
		place-content: center;
		text-align: center;
		padding: .4rem .3rem;
		background: rgba(255,255,255,.3);
		border: 1px solid var(--parch-dk);

		& .sc-n {
			display: block;
			font-family: var(--font-display);
			font-size: var(--text-xl);
			color: var(--red);
			line-height: 1.1;
		}

		& .sc-l {
			display: block;
			letter-spacing: .07em;
			margin-top: .1rem;
		}
	}

	/* ── Hotspot badges ─────────────────────────────────── */

	.hotspot-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: .5rem;
		font-size: var(--text-sm);
	}

	.hotspot-badges {
		display: flex;
		flex-wrap: wrap;
		gap: .35rem;
	}

	.hotspot-badge {
		font-family: var(--font-mono);
		font-size: var(--text-xs);
		background: color-mix(in srgb, var(--gold) 10%, transparent);
		color: color-mix(in srgb, var(--gold) 80%, var(--ink));
		padding: .15rem .5rem;
		white-space: nowrap;
	}

	/* ── Verdict banner ─────────────────────────────────── */

	.proto-verdict {
		padding: .65rem .9rem;
		font-size: var(--text-sm);
		line-height: 1.5;
		border-top: 1px solid var(--parch-dk);
		background: color-mix(in srgb, var(--green) 5%, transparent);
		color: var(--green);
	}

	.proto-verdict.verdict-fail {
		background: color-mix(in srgb, var(--red) 6%, transparent);
		color: var(--red);
	}

	.proto-verdict.verdict-warn {
		background: color-mix(in srgb, var(--gold) 6%, transparent);
		color: var(--gold);
	}

	/* ── Baseline comparison ────────────────────────────── */

	.baseline-section {
		padding: .55rem .9rem;
		border-top: 1px solid var(--parch-dk);
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: .4rem .8rem;
		font-size: var(--text-sm);
		background: color-mix(in srgb, var(--blue) 4%, transparent);
	}

	.baseline-date {
		color: var(--ink-f);
		font-size: var(--text-xs);
	}

	.baseline-table {
		flex: 1 1 100%;
		font-size: var(--text-sm);

		& td:first-child {
			color: var(--ink-l);
		}
	}

	.ds-val {
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		text-align: right;
		white-space: nowrap;
		padding-right: .8rem;
	}

	/* ── Results table ──────────────────────────────────── */

	.results-wrap {
		max-height: 560px;
		overflow-y: auto;
		border-top: 1px solid var(--parch-dk);
	}

	.gib-table {
		font-size: var(--text-sm);
		width: 100%;

		& thead th {
			position: sticky;
			top: 0;
			background: var(--parch-d);
			z-index: 1;
		}
	}

	.td-n {
		font-family: var(--font-mono);
		font-size: var(--text-xs);
		color: var(--ink-f);
		width: 2rem;
		text-align: center;
	}

	.td-eva {
		font-family: var(--font-mono);
		color: var(--ink-eva);
		white-space: nowrap;
	}

	.td-rule { white-space: nowrap; font-size: var(--text-xs); }
	.td-stars { white-space: nowrap; }

	.row-clickable {
		cursor: pointer;

		&:hover td {
			filter: brightness(.97);
		}
	}

	.row-rejected {
		cursor: default;
		background: color-mix(in srgb, var(--red) 4%, transparent);

		&:hover td { filter: none; }
	}

	.td-rejected {
		color: var(--red);
		font-size: var(--text-xs);
		font-style: italic;
	}

	/* ── Detail row (expandable candidate list) ─────────── */

	.detail-row td {
		background: var(--parch-d);
		padding: .6rem .9rem;
		border-top: 1px solid var(--border);
	}

	.word-detail {
		font-size: var(--text-sm);
		line-height: 1.6;
	}

	.candidate-row {
		display: flex;
		align-items: baseline;
		gap: .6rem;
		padding: .15rem 0;
		font-size: var(--text-xs);
	}

	.cand-rank { color: var(--ink-f); width: 2rem; }
	.cand-lex  { color: var(--red-dk); width: 2.5rem; }
	.cand-score { font-family: var(--font-mono); color: var(--ink-l); }
	.cand-gloss { color: var(--ink-l); }
	.cand-alias { color: var(--ink-f); font-style: italic; font-size: var(--text-2xs); }
	.cand-nolex { font-style: italic; color: var(--ink-f); }

	/* ── Print ──────────────────────────────────────────── */

	.print-only { display: none; }

	@media print {
		#cut .cut-controls,
		#cut .cut-phase-note,
		#cut .baseline-section,
		#cut .detail-row,
		#cut .no-print { display: none !important; }

		.print-only { display: flex !important; }

		.protocol-section {
			border: none;
			margin: 0;
		}

		.protocol-head {
			background: none;
			border-bottom: 1.5px solid #000;
			padding: 0 0 .4rem;
			margin-bottom: .6rem;
		}
	}
</style>

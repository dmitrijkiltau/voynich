<script>
	import { onMount } from 'svelte';
	import { LEXICON, STATS, toStars } from '$lib';
	import { TOKEN_INDEX, PARAGRAPH_POOL } from '../lexicon/lexicon.meta.js';
	import { createRng } from '../home/gibberish.utils.js';
	import { buildSamplePool, seededSample, scoreSampledTokens, op5Verdict } from './cut.utils.js';
	import { runGenerativeCutProtocol, computeRuleCoverage } from './cut-generative.utils.js';
	import { runSequentialCutProtocol, SEQUENTIAL_FORMALIZED_RULES } from './cut-sequential.utils.js';
	import { RULES } from '../grammar/grammar-rules.data.js';
	import { CUT_CONTENT as C } from './cut.content.js';

	let sampleSize   = $state(300);
	let seed         = $state(Date.now());
	let seedLocked   = $state(false);

	let protocolResult = $state(/** @type {ReturnType<typeof scoreSampledTokens> | null} */ (null));
	let generativeResult = $state(/** @type {ReturnType<typeof runGenerativeCutProtocol> | null} */ (null));
	let sequentialResult = $state(/** @type {ReturnType<typeof runSequentialCutProtocol> | null} */ (null));
	let protocolDone    = $state(false);
	let protocolDate    = $state('');
	let baseline = $state(/** @type {null|{ topGapMedian: number, top1Quote: number, ambiguityIndex: number, sampleSize: number, date: string }} */ (null));
	let expandedRow = $state(-1);
	let expandedGenRow = $state(-1);
	let expandedSeqRow = $state(-1);

	const coverage = computeRuleCoverage(RULES);

	function runProtocol() {
		const effectiveSeed = seedLocked ? seed : Date.now();
		if (!seedLocked) seed = effectiveSeed;
		const rng = createRng(effectiveSeed);
		const pool = buildSamplePool(TOKEN_INDEX);
		const sampled = seededSample(pool, sampleSize, rng);

		protocolResult = scoreSampledTokens(sampled, LEXICON);
		generativeResult = runGenerativeCutProtocol(sampled, RULES);
		sequentialResult = runSequentialCutProtocol(PARAGRAPH_POOL, sampleSize, rng);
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

	function toggleSeqRow(/** @type {number} */ i) {
		expandedSeqRow = expandedSeqRow === i ? -1 : i;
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
						<span class="sc-n">{generativeResult.rejectRate} %</span>
						<span class="lbl-2xs sc-l">{C.phase2.statLabels.rejectRate}</span>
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

				{#if generativeResult.r41RejectCount || generativeResult.r65RejectCount}
					<div class="hotspot-row">
						<span class="lbl-2xs">{C.phase2.rejectBreakdownLabel}</span>
						<span class="hotspot-badges">
							<span class="hotspot-badge">R41 ({generativeResult.r41RejectCount})</span>
							<span class="hotspot-badge">R65 ({generativeResult.r65RejectCount})</span>
						</span>
					</div>
				{/if}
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
									<td colspan="6" class="td-rejected">{r.reject ? C.phase2.rejectedLabel(r.reject) : '—'}</td>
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

	<!-- ── Phase 2b: Sequenzbasierter CUT (R19/R44) ──────────────────────────── -->
	{#if protocolDone && sequentialResult}
		<div class="protocol-section">
			<div class="protocol-head">
				<span class="lbl-xs protocol-title">{C.phase2b.title}</span>
			</div>

			<div class="cut-phase-note">
				<div class="coverage-badge">{C.phase2b.coverageLabel(SEQUENTIAL_FORMALIZED_RULES, RULES.length)}</div>
				<p>{@html C.phase2b.noteHtml}</p>
			</div>

			<div class="protocol-body">
				<div class="stat-cells stat-cells--phase2">
					<div class="stat-cell">
						<span class="sc-n">{sequentialResult.paragraphCount}</span>
						<span class="lbl-2xs sc-l">{C.phase2b.statLabels.paragraphCount}</span>
					</div>
					<div class="stat-cell">
						<span class="sc-n">{sequentialResult.tokenCount}</span>
						<span class="lbl-2xs sc-l">{C.phase2b.statLabels.tokenCount}</span>
					</div>
					<div class="stat-cell">
						<span class="sc-n">{sequentialResult.intensificationCount}</span>
						<span class="lbl-2xs sc-l">{C.phase2b.statLabels.intensificationCount}</span>
					</div>
				</div>
			</div>

			<div class="results-wrap table-wrap">
				<table class="dt gib-table">
					<thead>
						<tr>
							<th>{C.phase2b.resultsColumns.num}</th>
							<th>{C.phase2b.resultsColumns.folio}</th>
							<th>{C.phase2b.resultsColumns.para}</th>
							<th>{C.phase2b.resultsColumns.words}</th>
							<th>{C.phase2b.resultsColumns.r19}</th>
						</tr>
					</thead>
					<tbody>
						{#each sequentialResult.perParagraph as p, i (i)}
							{@const hasDetail = p.intensification.length > 0}
							<tr
								class="row-clickable"
								class:row-rejected={!hasDetail}
								onclick={() => hasDetail && toggleSeqRow(i)}
								role="button" tabindex="0"
							>
								<td class="td-n">{i + 1}</td>
								<td class="td-eva">{p.folio}</td>
								<td class="td-eva">{p.para}</td>
								<td class="td-eva">{p.words.slice(0, 12).join('·')}{p.words.length > 12 ? ` (+${p.words.length - 12})` : ''}</td>
								<td class="td-n">{p.intensification.length}</td>
							</tr>
							{#if expandedSeqRow === i && hasDetail}
								<tr class="detail-row">
									<td colspan="5">
										<div class="word-detail">
											<strong>{C.phase2b.detail.r19Heading}</strong>
											{#each p.intensification as hit, hi (hi)}
												<div class="candidate-row">
													<span class="cand-rank">{hit.type}</span>
													<span class="td-eva">{hit.words}</span>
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
		padding: .9rem;
		padding-bottom: 0;

		& p {
			font-size: var(--text-sm);
			line-height: 1.6;
			color: var(--ink-l);
			font-style: italic;
		}
	}

	/* ── Controls ───────────────────────────────────────── */

	.cut-controls {
		display: flex;
		align-items: center;
		gap: .7rem;
		margin-bottom: .8rem;
		flex-wrap: wrap;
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

	.protocol-body {
		padding: .9rem;
	}

	/* ── Stats grid ─────────────────────────────────────── */

	.stats-grid {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
		align-items: stretch;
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

	/* ── Hotspot badges ─────────────────────────────────── */

	.hotspot-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: .5rem;
		font-size: var(--text-sm);
		margin-top: 1rem;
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

	@media print {
		#cut .cut-controls,
		#cut .cut-phase-note,
		#cut .baseline-section,
		#cut .detail-row,
		#cut .no-print { display: none !important; }
	}
</style>

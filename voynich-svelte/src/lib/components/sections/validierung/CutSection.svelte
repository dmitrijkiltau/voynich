<script>
	import { onMount } from 'svelte';
	import { LEXICON, STATS, toStars } from '$lib';
	import { TOKEN_INDEX, PARAGRAPH_POOL, WORD_INDEX } from '../lexicon/lexicon.meta.js';
	import { createRng, trainMarkov2, generateMarkov2Word } from '../home/gibberish.utils.js';
	import { NAIBBE_SAMPLE } from './naibbe-sample.data.js';
	import { buildSamplePool, seededSample, scoreSampledTokens, op5Verdict, op5VerdictCollapsed, op5CollapsedCitable } from './cut.utils.js';
	import { runGenerativeCutProtocol, computeRuleCoverage } from './cut-generative.utils.js';
	import { runSequentialCutProtocol, SEQUENTIAL_FORMALIZED_RULES } from './cut-sequential.utils.js';
	import { RULES } from '../grammar/grammar-rules.data.js';
	import Section from '$lib/components/Section.svelte';
	import StatGrid from '$lib/components/StatGrid.svelte';
	import StatCard from '$lib/components/StatCard.svelte';
	import Button from '$lib/components/Button.svelte';
	import Tabs from '$lib/components/Tabs.svelte';
	import TabPanel from '$lib/components/TabPanel.svelte';
	import CutPhaseCard from './CutPhaseCard.svelte';
	import HotspotChart from './HotspotChart.svelte';
	import ThresholdScale from './ThresholdScale.svelte';
	import RunControls from './RunControls.svelte';
	import ProtocolVerdict from './ProtocolVerdict.svelte';
	import { THRESHOLDS, zoneLabels } from './validation.data.js';
	import { CUT_CONTENT as C } from './cut.content.js';
	import { getLocale, tt } from '$lib/i18n/locale.svelte.js';
	import { fmtDate } from '$lib/i18n/messages.js';

	/** @type {{ onStatus?: (status: import('./validation.data.js').ValidationStatus) => void }} */
	let { onStatus } = $props();

	const TABS = [
		{ id: 'phase1', label: C.tabs.phase1 },
		{ id: 'phase2', label: C.tabs.phase2 },
		{ id: 'phase2b', label: C.tabs.phase2b },
	];
	let activeTab = $state('phase1');

	let sampleSize   = $state(300);
	let seed         = $state(Date.now());
	let seedLocked   = $state(false);

	/** @type {import('./validation.data.js').RunField[]} */
	const RUN_FIELDS = [
		{ id: 'cut-sample-input', label: C.controls.sampleLabel, min: 50, max: 1000, step: 50, get: () => sampleSize, set: (v) => { sampleSize = v; } },
	];

	const SCALE_LABELS = zoneLabels(THRESHOLDS.cut, C.thresholds, {
		notes: { pass: C.thresholds.passNote(THRESHOLDS.cut.minSampleSize) },
	});
	const COLLAPSED_SCALE_LABELS = zoneLabels(THRESHOLDS.cutExclusivity, C.collapsed.thresholds, {
		notes: { pass: C.collapsed.thresholds.passNote(THRESHOLDS.cut.target, THRESHOLDS.cutExclusivity.minSampleSize) },
	});

	let protocolResult = $state(/** @type {ReturnType<typeof scoreSampledTokens> | null} */ (null));
	let generativeResult = $state(/** @type {ReturnType<typeof runGenerativeCutProtocol> | null} */ (null));
	let sequentialResult = $state(/** @type {ReturnType<typeof runSequentialCutProtocol> | null} */ (null));
	let protocolDone    = $state(false);
	/** Timestamp of the last protocol run; formatted per locale on render. */
	let protocolTime    = $state(0);
	const protocolDate  = $derived(protocolTime ? fmtDate(protocolTime, getLocale()) : '');
	let baseline = $state(/** @type {null|{ topGapMedian: number, top1Quote: number, ambiguityIndex: number, sampleSize: number, time: number, coverage: number, exclusivityRate: number, topGapMedianCollapsed: number }} */ (null));
	let expandedRow = $state(-1);
	let expandedGenRow = $state(-1);
	let expandedSeqRow = $state(-1);

	const coverage = computeRuleCoverage(RULES);

	/** Order-2 glyph chain over the corpus — meaningless Voynich-like control text. */
	const MARKOV = trainMarkov2(WORD_INDEX);

	/** Phase 1 on Voynich-like texts without a message, same sample size. */
	let controlResults = $state(/** @type {null | { markov: ReturnType<typeof scoreSampledTokens>, naibbe: ReturnType<typeof scoreSampledTokens> }} */ (null));

	function runProtocol() {
		const effectiveSeed = seedLocked ? seed : Date.now();
		if (!seedLocked) seed = effectiveSeed;
		const rng = createRng(effectiveSeed);
		const pool = buildSamplePool(TOKEN_INDEX);
		const sampled = seededSample(pool, sampleSize, rng);

		protocolResult = scoreSampledTokens(sampled, LEXICON);
		// Own RNG stream, so the Voynich sample and Phase 2b stay identical for a given seed.
		const controlRng = createRng(effectiveSeed + 1);
		controlResults = {
			markov: scoreSampledTokens(Array.from({ length: sampled.length }, () => generateMarkov2Word(MARKOV, controlRng)), LEXICON),
			naibbe: scoreSampledTokens(seededSample(NAIBBE_SAMPLE, sampled.length, controlRng), LEXICON),
		};
		generativeResult = runGenerativeCutProtocol(sampled, RULES);
		sequentialResult = runSequentialCutProtocol(PARAGRAPH_POOL, sampleSize, rng);
		protocolTime = Date.now();
		protocolDone = true;

		try {
			const stored = sessionStorage.getItem('cut_baseline');
			// Entries from before the switch to timestamps carry a preformatted date instead.
			if (stored) baseline = JSON.parse(stored);
			if (typeof baseline?.time !== 'number') baseline = null;
		} catch (_e) { baseline = null; }

		try {
			sessionStorage.setItem('cut_baseline', JSON.stringify({
				topGapMedian: protocolResult.topGapMedian,
				top1Quote: protocolResult.top1Quote,
				ambiguityIndex: protocolResult.ambiguityIndex,
				sampleSize: protocolResult.sampleSize,
				time: protocolTime,
				coverage: protocolResult.coverage,
				exclusivityRate: protocolResult.exclusivityRate,
				topGapMedianCollapsed: protocolResult.topGapMedianCollapsed,
			}));
		} catch (_e) { /* sessionStorage may be unavailable */ }
	}

	onMount(() => runProtocol());

	const verdict = $derived(protocolResult ? op5Verdict(protocolResult.topGapMedian, protocolResult.sampleSize) : null);
	const verdictCollapsed = $derived(protocolResult
		? op5VerdictCollapsed(protocolResult.exclusivityRate, protocolResult.topGapMedianCollapsed)
		: null);
	const collapsedCitable = $derived(protocolResult ? op5CollapsedCitable(protocolResult.readableSampleSize) : true);

	$effect(() => {
		if (!verdict || !protocolResult) return;
		const level = verdict === 'ok' ? 'pass' : verdict;
		onStatus?.({ level, label: tt(`val.status.${level}`), value: protocolResult.topGapMedian, display: String(protocolResult.topGapMedian) });
	});

	/** @param {'ok'|'warn'|'fail'|null} v */
	function verdictTone(v) {
		return v === 'fail' ? 'red' : v === 'warn' ? 'gold' : 'green';
	}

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

	/** @param {KeyboardEvent} event @param {boolean} canToggle @param {() => void} onToggle */
	function onRowKeydown(event, canToggle, onToggle) {
		if (!canToggle) return;
		if (event.key !== 'Enter' && event.key !== ' ') return;
		event.preventDefault();
		onToggle();
	}
</script>

<Section id="cut">
	<h2>{C.title}</h2>
	<p>{@html C.intro}</p>
	<div class="cut-scale">
		<ThresholdScale
			tone="light"
			scale={THRESHOLDS.cut}
			value={protocolResult?.topGapMedian}
			valueLabel={protocolResult ? `${C.protocol.statLabels.topGapMedian} ${protocolResult.topGapMedian}` : ''}
			labels={SCALE_LABELS}
		/>
	</div>

	<!-- ── Controls ──────────────────────────────────────────────────────────── -->
	<RunControls
		fields={RUN_FIELDS}
		seedId="cut-seed-input"
		bind:seed
		bind:seedLocked
		seedLabels={{ label: C.controls.seedLabel, locked: C.controls.seedLock, auto: C.controls.seedAuto }}
	>
		<Button variant="outline" tone="danger" onclick={runProtocol}>
			{protocolDone ? C.controls.protocolRepeat : C.controls.protocol}
		</Button>
	</RunControls>

	<Tabs tabs={TABS} bind:active={activeTab} ariaLabel={C.title} idPrefix="cut" />

	<!-- ── Aggregate protocol ────────────────────────────────────────────────── -->
	<TabPanel id="phase1" active={activeTab} idPrefix="cut">
	{#if protocolDone && protocolResult && verdict}
		<CutPhaseCard
			title={C.protocol.title(protocolResult.sampleSize, protocolDate)}
			titlePrint={C.protocol.titlePrint(STATS.version, protocolResult.sampleSize, protocolDate)}
		>
			{#if protocolResult}
				<div class="protocol-body protocol-body--spaced">
					<div class="stats-grid">
						<StatCard
							class="stat-main"
							tone={verdictTone(verdict)}
							size="lg"
							value={protocolResult.topGapMedian}
							label={C.protocol.statLabels.topGapMedian}
						/>

						<StatGrid columns={2} tone="light" items={[
							{ value: `${protocolResult.top1Quote} %`, label: C.protocol.statLabels.top1Quote },
							{ value: protocolResult.ambiguityIndex, label: C.protocol.statLabels.ambiguityIndex },
							{ value: protocolResult.sampleSize, label: C.protocol.statLabels.sampleSize },
							{ value: protocolResult.distinctTypeCount, label: C.protocol.statLabels.distinctTypes },
						]} />
					</div>

					<HotspotChart label={C.protocol.hotspotLabel} rules={protocolResult.hotspotRules} total={protocolResult.sampleSize} />
				</div>

				<ProtocolVerdict level={verdict}>
					{#if verdict === 'fail'}
						{C.protocol.verdicts.fail(protocolResult.topGapMedian)}
					{:else if verdict === 'warn'}
						{C.protocol.verdicts.warn(protocolResult.topGapMedian)}
					{:else}
						{C.protocol.verdicts.ok(protocolResult.topGapMedian, protocolResult.sampleSize)}
					{/if}
				</ProtocolVerdict>

				<p class="raw-caveat">{C.protocol.rawCaveat}</p>

				<div class="collapsed-heading">{C.collapsed.heading}</div>
				<div class="cut-scale">
					<ThresholdScale
						tone="light"
						scale={THRESHOLDS.cutExclusivity}
						value={protocolResult.exclusivityRate}
						valueLabel={`${C.collapsed.statLabels.exclusivityRate} ${protocolResult.exclusivityRate} %`}
						labels={COLLAPSED_SCALE_LABELS}
					/>
				</div>

				<div class="protocol-body protocol-body--spaced collapsed-body">
					<div class="stats-grid">
						<StatCard
							class="stat-main"
							tone={verdictTone(verdictCollapsed)}
							size="lg"
							value={`${protocolResult.exclusivityRate} %`}
							label={C.collapsed.statLabels.exclusivityRate}
						/>

						<StatGrid columns={2} tone="light" items={[
							{ value: `${protocolResult.coverage} % (N=${protocolResult.readableSampleSize})`, label: C.collapsed.statLabels.coverage, small: true },
							{ value: protocolResult.topGapMedianCollapsed, label: C.collapsed.statLabels.topGapMedian },
							{ value: `${protocolResult.top1QuoteCollapsed} %`, label: C.collapsed.statLabels.top1Quote },
							{ value: protocolResult.ambiguityIndexCollapsed, label: C.collapsed.statLabels.ambiguityIndex },
						]} />
					</div>

					<p class="class-breakdown">
						{#each Object.entries(C.collapsed.classLabels) as [key, label], i (key)}
							{#if i > 0}<span class="breakdown-sep"> · </span>{/if}{label} <span class="mono-num">{protocolResult.classes[/** @type {keyof typeof protocolResult.classes} */ (key)]}</span>
						{/each}
					</p>
				</div>

				{#if verdictCollapsed}
					<ProtocolVerdict level={verdictCollapsed}>
						{#if verdictCollapsed === 'fail'}
							{C.collapsed.verdicts.fail(protocolResult.exclusivityRate)}
						{:else if verdictCollapsed === 'warn'}
							{C.collapsed.verdicts.warn(protocolResult.exclusivityRate, protocolResult.topGapMedianCollapsed)}
						{:else}
							{C.collapsed.verdicts.ok(protocolResult.exclusivityRate, protocolResult.topGapMedianCollapsed)}
						{/if}
					</ProtocolVerdict>
				{/if}

				{#if !collapsedCitable}
					<div class="citability-note">
						{C.collapsed.notCitable.prefix}<span class="mono-num">{protocolResult.readableSampleSize}</span>{C.collapsed.notCitable.mid}<span class="mono-num">{THRESHOLDS.cutExclusivity.minSampleSize}</span>{C.collapsed.notCitable.suffix}
					</div>
				{/if}

				{#if controlResults}
					{@const texts = [protocolResult, controlResults.markov, controlResults.naibbe]}
					<div class="control-section">
						<div class="collapsed-heading">{C.controlCoverage.heading}</div>
						<p class="raw-caveat">{C.controlCoverage.intro}</p>
						<div class="table-wrap">
							<table class="dt ref-table">
								<thead>
									<tr>{#each C.controlCoverage.columns as col (col)}<th>{col}</th>{/each}</tr>
								</thead>
								<tbody>
									<tr><td>{C.collapsed.statLabels.coverage}</td>{#each texts as r, i (i)}<td class="ref-td-n">{r.coverage} %</td>{/each}</tr>
									<tr><td>{C.protocol.statLabels.top1Quote}</td>{#each texts as r, i (i)}<td class="ref-td-n">{r.top1Quote} %</td>{/each}</tr>
									<tr><td>{C.protocol.statLabels.topGapMedian}</td>{#each texts as r, i (i)}<td class="ref-td-n">{r.topGapMedian}</td>{/each}</tr>
									<tr><td>{C.collapsed.statLabels.exclusivityRate}</td>{#each texts as r, i (i)}<td class="ref-td-n">{r.exclusivityRate} %</td>{/each}</tr>
								</tbody>
							</table>
						</div>
						<p class="raw-caveat">{C.controlCoverage.note}</p>
					</div>
				{/if}

				{#if baseline}
					<div class="baseline-section">
						<span class="lbl-xs">{C.baseline.label}</span>
						<span class="baseline-date">{C.baseline.prevRun} ({fmtDate(baseline.time, getLocale())})</span>
						<table class="dt baseline-table">
							<tbody>
								<tr><td>{C.protocol.statLabels.topGapMedian}</td><td class="ds-val">{baseline.topGapMedian}</td></tr>
								<tr><td>{C.protocol.statLabels.top1Quote}</td><td class="ds-val">{baseline.top1Quote} %</td></tr>
								<tr><td>{C.protocol.statLabels.ambiguityIndex}</td><td class="ds-val">{baseline.ambiguityIndex}</td></tr>
								{#if baseline.coverage !== undefined}
									<tr><td>{C.collapsed.statLabels.coverage}</td><td class="ds-val">{baseline.coverage} %</td></tr>
									<tr><td>{C.collapsed.statLabels.exclusivityRate}</td><td class="ds-val">{baseline.exclusivityRate} %</td></tr>
									<tr><td>{C.collapsed.statLabels.topGapMedian}</td><td class="ds-val">{baseline.topGapMedianCollapsed}</td></tr>
								{/if}
							</tbody>
						</table>
					</div>
				{/if}

				<div class="results-wrap table-wrap">
					<p class="table-hint">{C.tableHint}</p>
					<table class="dt gib-table cut-table cut-table--phase1">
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
								<tr
									class="row-clickable"
									onclick={() => toggleRow(i)}
									onkeydown={(event) => onRowKeydown(event, true, () => toggleRow(i))}
									role="button"
									tabindex="0"
									aria-expanded={expandedRow === i}
								>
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
			{/if}
		</CutPhaseCard>
	{/if}
	</TabPanel>

	<!-- ── Phase 2: Generativer CUT ──────────────────────────────────────────── -->
	<TabPanel id="phase2" active={activeTab} idPrefix="cut">
	{#if protocolDone && generativeResult}
		<CutPhaseCard
			title={C.phase2.title}
			coverageLabel={C.phase2.coverageLabel(coverage.rulesFormalized, coverage.rulesTotal)}
			noteHtml={C.phaseNoteHtml(`${coverage.rulesFormalized.length}/${coverage.rulesTotal}`)}
		>
			{#if generativeResult}
				<div class="protocol-body">
					<StatGrid class="stat-cells--phase2" tone="light" items={[
							{ value: `${generativeResult.rejectRate} %`, label: C.phase2.statLabels.rejectRate },
							{ value: generativeResult.meanBranchCount, label: C.phase2.statLabels.meanBranchCount },
							{ value: generativeResult.tokensWithBranching, label: C.phase2.statLabels.tokensWithBranching },
							{ value: generativeResult.truncatedCount, label: C.phase2.statLabels.truncatedCount },
						]} />

					<HotspotChart
						label={C.phase2.rejectBreakdownLabel}
						rules={[
							{ id: 'R41', count: generativeResult.r41RejectCount },
							{ id: 'R65', count: generativeResult.r65RejectCount },
						].filter(r => r.count)}
					/>
				</div>

				<div class="results-wrap table-wrap">
					<p class="table-hint">{C.tableHint}</p>
					<table class="dt gib-table cut-table cut-table--phase2">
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
									onkeydown={(event) => onRowKeydown(event, !!r.candidate, () => toggleGenRow(i))}
									role="button" tabindex="0"
									aria-expanded={expandedGenRow === i && !!r.candidate}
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
			{/if}
		</CutPhaseCard>
	{/if}
	</TabPanel>

	<!-- ── Phase 2b: Sequenzbasierter CUT (R19/R44) ──────────────────────────── -->
	<TabPanel id="phase2b" active={activeTab} idPrefix="cut">
	{#if protocolDone && sequentialResult}
		<CutPhaseCard
			title={C.phase2b.title}
			coverageLabel={C.phase2b.coverageLabel(SEQUENTIAL_FORMALIZED_RULES, RULES.length)}
			noteHtml={C.phase2b.noteHtml}
		>
			{#if sequentialResult}
				<div class="protocol-body">
					<StatGrid class="stat-cells--phase2" columns={3} tone="light" items={[
							{ value: sequentialResult.paragraphCount, label: C.phase2b.statLabels.paragraphCount },
							{ value: sequentialResult.tokenCount, label: C.phase2b.statLabels.tokenCount },
							{ value: sequentialResult.intensificationCount, label: C.phase2b.statLabels.intensificationCount },
						]} />
				</div>

				<div class="results-wrap table-wrap">
					<p class="table-hint">{C.tableHint}</p>
					<table class="dt gib-table cut-table cut-table--phase2b">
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
									onkeydown={(event) => onRowKeydown(event, hasDetail, () => toggleSeqRow(i))}
									role="button" tabindex="0"
									aria-expanded={expandedSeqRow === i && hasDetail}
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
			{/if}
		</CutPhaseCard>
	{/if}
	</TabPanel>
</Section>

<style>
	/* Same inset as the protocol cards' content, so the scale lines up inside and outside them. */
	.cut-scale {
		max-width: 40rem;
		padding: .9rem .9rem 0;
		margin-bottom: 1.2rem;
	}

	/* ── Protocol section ───────────────────────────────── */

	.protocol-body {
		padding: .9rem;
	}

	/* ── Stats grid ─────────────────────────────────────── */

	.stats-grid {
		display: grid;
		grid-template-columns: minmax(180px, 220px) 1fr;
		align-items: stretch;
		gap: 1rem;

		@media (max-width: 620px) {
			grid-template-columns: 1fr;
		}
	}

	:global(.stat-cells--phase2) {
		flex: 1 1 100%;
	}

	.raw-caveat {
		padding: .5rem .9rem 0;
		font-size: var(--text-xs);
		font-style: italic;
		color: var(--ink-f);
		margin: 0;
	}

	.collapsed-heading {
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .1em;
		color: var(--red-dk);
		padding: .9rem .9rem 0;
	}

	.collapsed-body {
		border-top: 1px solid var(--parch-dk);
	}

	.control-section {
		border-top: 1px solid var(--parch-dk);
		margin-top: .9rem;

		& .table-wrap { padding: .5rem .9rem 0; }
	}

	.class-breakdown {
		font-size: var(--text-xs);
		color: var(--ink-f);
		margin: .6rem 0 0;
	}

	.breakdown-sep {
		color: var(--ink-f);
		opacity: .5;
	}

	.mono-num {
		font-family: var(--font-mono);
		color: var(--ink-l);
	}

	.citability-note {
		padding: .5rem .9rem;
		font-size: var(--text-xs);
		font-style: italic;
		color: var(--ink-f);
		background: color-mix(in srgb, var(--ink-f) 5%, transparent);
		border-top: 1px solid var(--parch-dk);
	}

	/* ── Results table ──────────────────────────────────── */

	.results-wrap {
		max-height: 560px;
		overflow-y: auto;
		border-top: 1px solid var(--parch-dk);
	}

	.table-hint {
		padding: .5rem .7rem;
		font-size: var(--text-xs);
		font-style: italic;
		color: var(--ink-f);
		border-bottom: 1px solid var(--parch-dk);
		margin-bottom: 0;
	}

	.gib-table {
		font-size: var(--text-xs);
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

	@media (max-width: 860px) {
		.cut-table--phase1 th:nth-child(3),
		.cut-table--phase1 td:nth-child(3),
		.cut-table--phase1 th:nth-child(8),
		.cut-table--phase1 td:nth-child(8),
		.cut-table--phase2 th:nth-child(3),
		.cut-table--phase2 td:nth-child(3),
		.cut-table--phase2 th:nth-child(6),
		.cut-table--phase2 td:nth-child(6) {
			display: none;
		}
	}

	@media (max-width: 620px) {
		.cut-table--phase1 th:nth-child(4),
		.cut-table--phase1 td:nth-child(4),
		.cut-table--phase1 th:nth-child(7),
		.cut-table--phase1 td:nth-child(7),
		.cut-table--phase2 th:nth-child(7),
		.cut-table--phase2 td:nth-child(7),
		.cut-table--phase2b th:nth-child(3),
		.cut-table--phase2b td:nth-child(3) {
			display: none;
		}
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
	.cand-alias { color: var(--ink-f); font-style: italic; font-size: var(--text-xs); }
	.cand-nolex { font-style: italic; color: var(--ink-f); }

	/* ── Print ──────────────────────────────────────────── */

	@media print {
		:global(#cut) .baseline-section,
		:global(#cut) .table-hint,
		:global(#cut) .detail-row { display: none !important; }
	}
</style>

<script>
	import { onMount } from 'svelte';
	import { LEXICON, STATS } from '$lib';
	import { generateHapax, analyzeWord, computeRunStats, runProtocol, runControlProtocols, createRng } from '../home/gibberish.utils.js';
	import { WORD_INDEX } from '../lexicon/lexicon.meta.js';
	import { NAIBBE_SAMPLE } from './naibbe-sample.data.js';
	import { getLocale } from '$lib/i18n/locale.svelte.js';
	import { fmtDate } from '$lib/i18n/messages.js';
	import { gibberishContent } from './gibberish.content.js';
	import Section from '$lib/components/Section.svelte';
	import StatGrid from '$lib/components/StatGrid.svelte';
	import StatCard from '$lib/components/StatCard.svelte';
	import Button from '$lib/components/Button.svelte';
	import ThresholdScale from './ThresholdScale.svelte';
	import StripChart from './StripChart.svelte';
	import RunControls from './RunControls.svelte';
	import ProtocolVerdict from './ProtocolVerdict.svelte';
	import { tt } from '$lib/i18n/locale.svelte.js';
	import { THRESHOLDS, zoneLabels, zoneLevel } from './validation.data.js';

	/** @type {{ onStatus?: (status: import('./validation.data.js').ValidationStatus) => void }} */
	let { onStatus } = $props();

	/** @param {number} rate */
	const rateLevel = (rate) => zoneLevel(THRESHOLDS.gibberish, rate);

	const C = $derived(gibberishContent(getLocale()));
	const scaleLabels = $derived(zoneLabels(THRESHOLDS.gibberish, C.thresholds, { locale: getLocale() }));

	const H_MANUSCRIPT_REF = 3.6;
	const H2_MANUSCRIPT_REF = 2.122;
	const _evaSet = new Set(LEXICON.map(e => e.eva));
	const _hapax  = (/** @type {() => number} */ rng) => generateHapax(_evaSet, rng);
	const _analyze = (/** @type {string} */ w) => analyzeWord(w, LEXICON);

	// ── Svelte state ─────────────────────────────────────────────────────────

	let wordCount    = $state(50);
	let seed         = $state(Date.now());
	let seedLocked   = $state(false);

	/** @type {import('./validation.data.js').RunField[]} */
	const runFields = $derived([
		{ id: 'wc-input', label: C.controls.wordsLabel, min: 10, max: 200, step: 10, get: () => wordCount, set: (v) => { wordCount = v; } },
	]);
	let results      = $state(/** @type {ReturnType<typeof analyzeWord>[]} */ ([]));
	let tested       = $state(false);
	/** @type {{ run: number, total: number, fpRate: number, passed: number, lexhits: number, capped: number, invalid: number, d1count: number, d2count: number, graphH: number, graphH2: number, wordH: number, graphH_raw: number }[]} */
	let runs         = $state([]);
	let protocolDone = $state(false);
	/** Timestamp of the last protocol run; formatted per locale on render. */
	let protocolTime = $state(0);
	const protocolDate = $derived(protocolTime ? fmtDate(protocolTime, getLocale()) : '');
	let baseline     = $state(/** @type {null|{ mean: string, sd: string, min: number, max: number, meanGraphH: number, meanGraphH_raw: number, meanWordH: number, time: number }} */ (null));
	let genValidation = $state(/** @type {null|{ lengthDelta: number, entropyDelta: number, genMeanLength: number, lexiconMeanLength: number, genEntropy: number, lexiconEntropy: number }} */ (null));
	/** Voynich-like controls, same seed and word count as the generator protocol. */
	let controls = $state(/** @type {null|ReturnType<typeof runControlProtocols>} */ (null));
	let expandedRow  = $state(-1);

	function runTest() {
		const rng = seedLocked ? createRng(seed) : Math.random;
		results = Array.from({ length: wordCount }, () => _analyze(_hapax(rng)));
		tested  = true;
	}

	onMount(() => runAndStoreProtocol());

	function runAndStoreProtocol() {
		const effectiveSeed = seedLocked ? seed : Date.now();
		if (!seedLocked) seed = effectiveSeed;
		const result = runProtocol(LEXICON, wordCount, 10, effectiveSeed);
		runs = result.runs;
		protocolTime = Date.now();
		protocolDone = true;
		genValidation = result.genValidation;
		controls = runControlProtocols(LEXICON, WORD_INDEX, NAIBBE_SAMPLE, wordCount, 10, effectiveSeed);

		try {
			const stored = sessionStorage.getItem('gibberish_baseline');
			// Entries from before the switch to timestamps carry a preformatted date instead.
			if (stored) baseline = JSON.parse(stored);
			if (typeof baseline?.time !== 'number') baseline = null;
		} catch (_e) { baseline = null; }

		try {
			sessionStorage.setItem('gibberish_baseline', JSON.stringify({
				mean: result.mean.toFixed(1), sd: result.sd.toFixed(1),
				min: result.min, max: result.max,
				meanGraphH: result.meanGraphH, meanGraphH_raw: result.meanGraphH_raw,
				meanWordH: result.meanWordH, time: protocolTime,
			}));
		} catch (_e) { /* sessionStorage may be unavailable */ }
	}

	const stats = $derived(tested ? computeRunStats(results) : null);

	const protocolStats = $derived(protocolDone && runs.length === 10 ? (() => {
		const rates = runs.map(r => r.fpRate);
		const n    = rates.length;
		const mean = rates.reduce((a, b) => a + b, 0) / n;
		const sd   = Math.sqrt(rates.map(r => (r - mean) ** 2).reduce((a, b) => a + b, 0) / n);
		const min  = Math.min(...rates);
		const max  = Math.max(...rates);
		const levels       = rates.map(r => rateLevel(r));
		const overAbbruch  = levels.filter(l => l === 'fail').length;
		const inWarnzone   = levels.filter(l => l === 'warn').length;
		const inZielkorr   = levels.filter(l => l === 'pass').length;
		const abstandRaw   = mean - THRESHOLDS.gibberish.abort;
		const abstand      = (abstandRaw >= 0 ? '+' : '') + abstandRaw.toFixed(1);
		const failProtocol = rateLevel(mean) === 'fail';
		const warnProtocol = rateLevel(mean) === 'warn';
		const meanGraphH     = runs.reduce((a, r) => a + (r.graphH ?? 0), 0) / runs.length;
		const meanGraphH2    = runs.reduce((a, r) => a + (r.graphH2 ?? 0), 0) / runs.length;
		const meanGraphH_raw = runs.reduce((a, r) => a + (r.graphH_raw ?? 0), 0) / runs.length;
		const meanWordH      = runs.reduce((a, r) => a + r.wordH, 0) / runs.length;
		const meanD1         = runs.reduce((a, r) => a + r.d1count, 0) / runs.length;
		const meanD2         = runs.reduce((a, r) => a + r.d2count, 0) / runs.length;
		const totalD1        = runs.reduce((a, r) => a + r.d1count, 0);
		const totalD2        = runs.reduce((a, r) => a + r.d2count, 0);
		const deltaH_total     = +(meanGraphH - H_MANUSCRIPT_REF).toFixed(3);
		const deltaH_bias      = +(meanGraphH_raw - H_MANUSCRIPT_REF).toFixed(3);
		const deltaH_grammatik = +(deltaH_total - deltaH_bias).toFixed(3);
		const deltaH2          = +(meanGraphH2 - H2_MANUSCRIPT_REF).toFixed(3);
		const entropyAligned   = Math.abs(deltaH_grammatik) <= 0.2;
		return {
			mean: mean.toFixed(1), sd: sd.toFixed(1), min, max,
			overAbbruch, inWarnzone, inZielkorr, abstand,
			failProtocol, warnProtocol,
			totalWords: runs.reduce((a, r) => a + r.total, 0),
			meanGraphH, meanGraphH2, meanGraphH_raw, meanWordH, meanD1, meanD2, totalD1, totalD2,
			deltaH_total, deltaH_bias, deltaH_grammatik, deltaH2, entropyAligned,
		};
	})() : null);

	/** Generator and Voynich-like controls side by side; the check's verdict follows the highest rate. */
	const controlRows = $derived(protocolStats && controls ? [
		{ id: /** @type {const} */ ('generator'), mean: Number(protocolStats.mean), sd: Number(protocolStats.sd), min: protocolStats.min, max: protocolStats.max, lexiconShare: controls.generatorLexiconShare },
		{ id: /** @type {const} */ ('markov'), ...controls.markov },
		{ id: /** @type {const} */ ('naibbe'), ...controls.naibbe },
	].map((row) => ({ ...row, level: rateLevel(row.mean) })) : []);

	const worstRow = $derived(controlRows.reduce((worst, row) => (!worst || row.mean > worst.mean ? row : worst), /** @type {(typeof controlRows)[number] | undefined} */ (undefined)));

	$effect(() => {
		if (!worstRow) return;
		const rate = worstRow.mean.toFixed(1);
		onStatus?.({ level: worstRow.level, label: tt(`val.status.${worstRow.level}`), value: worstRow.mean, display: `${rate} %` });
	});

	/** @param {ReturnType<typeof analyzeWord>} r */
	function starsClass(r) {
		if (r.maxStars === 'ungültig') return 'ms-invalid';
		if (r.inLexicon) return 'ms-lex';
		if (r.maxStars === '★★★') return 'ms-pass';
		return 'ms-cap';
	}

	/** Run row picked in the strip chart. */
	let selectedRun = $state(-1);

	/** @param {number} i */
	function selectRun(i) {
		selectedRun = i;
		document.getElementById(`gib-run-${i}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
	}

	/** @param {number} rate */
	function rateZone(rate) {
		return { fail: 'zone-fail', warn: 'zone-warn', pass: 'zone-ok' }[rateLevel(rate)];
	}

	/** @param {number} rate */
	function rateTone(rate) {
		return /** @type {const} */ ({ fail: 'red', warn: 'gold', pass: 'green' })[rateLevel(rate)];
	}

	function toggleRow(/** @type {number} */ i) {
		expandedRow = expandedRow === i ? -1 : i;
	}

	/** @param {KeyboardEvent} event @param {number} i */
	function onRowKeydown(event, i) {
		if (event.key !== 'Enter' && event.key !== ' ') return;
		event.preventDefault();
		toggleRow(i);
	}

	/** @param {{ valid: boolean, reason?: string }} r41 */
	function r41Reason(r41) {
		return r41.reason ?? '?';
	}
</script>

<Section id="gibberish">
	<h2>{C.title}</h2>
	<p>{@html C.intro}</p>

	<p class="gib-note">{@html C.entropyNoteHtml}</p>

	<div class="gib-scale">
		<ThresholdScale
			tone="light"
			scale={THRESHOLDS.gibberish}
			value={protocolStats ? Number(protocolStats.mean) : null}
			valueLabel={protocolStats ? C.protocol.chart.mean(protocolStats.mean) : ''}
			labels={scaleLabels}
		/>
		<p class="gib-hist">{C.thresholds.historical}</p>
	</div>

	<!-- ── Controls ──────────────────────────────────────────────────────────── -->
	<RunControls
		fields={runFields}
		bind:seed
		bind:seedLocked
		seedLabels={{ label: C.controls.seedLabel, locked: C.controls.seedLock, auto: C.controls.seedAuto }}
	>
		<Button variant="filled" tone="danger" onclick={runTest}>
			{tested ? C.controls.singleRepeat : C.controls.single}
		</Button>
		<Button variant="outline" tone="danger" onclick={runAndStoreProtocol}>
			{protocolDone ? C.controls.protocolRepeat : C.controls.protocol}
		</Button>
	</RunControls>

	{#if protocolDone && protocolStats}
		<div class="gib-summary">
			<StatGrid columns={4} tone="light" items={[
				{
					value: `${protocolStats.mean} %`,
					label: C.summary.mean,
					valueClass: protocolStats.failProtocol ? 'sc-fail' : protocolStats.warnProtocol ? 'sc-warn' : 'sc-ok',
				},
				{ value: `${protocolStats.inZielkorr} / 10`, label: C.summary.inTarget },
				{
					value: `${protocolStats.overAbbruch} / 10`,
					label: C.summary.criticalRuns,
					valueClass: protocolStats.overAbbruch > 0 ? 'sc-fail' : '',
				},
				{
					value: `${(protocolStats.deltaH_grammatik >= 0 ? '+' : '')}${protocolStats.deltaH_grammatik} bit`,
					label: `${C.summary.entropy} — ${protocolStats.entropyAligned ? C.summary.entropyAligned : C.summary.entropyDrift}`,
					valueClass: protocolStats.entropyAligned ? 'sc-ok' : 'sc-warn',
				},
			]} />
			<p class="summary-note">
				{#if protocolStats.failProtocol}
					{C.summary.noteFail}
				{:else if protocolStats.warnProtocol}
					{C.summary.noteWarn}
				{:else}
					{C.summary.noteOk}
				{/if}
			</p>
		</div>
	{/if}

	{#if controlRows.length}
		<div class="gib-compare">
			<h3>{C.controlCompare.title}</h3>
			<p class="gib-note">{C.controlCompare.intro}</p>
			<div class="table-wrap">
				<table class="dt ref-table">
					<thead>
						<tr>{#each C.controlCompare.columns as col (col)}<th>{col}</th>{/each}</tr>
					</thead>
					<tbody>
						{#each controlRows as row (row.id)}
							<tr class:gib-compare-worst={row === worstRow}>
								<td>{C.controlCompare.rows[row.id]}</td>
								<td class="ref-td-n"><strong>{row.mean.toFixed(1)} %</strong></td>
								<td class="ref-td-n">± {row.sd.toFixed(1)} %</td>
								<td class="ref-td-n">{row.min}–{row.max} %</td>
								<td class="ref-td-n">{row.lexiconShare.toFixed(1)} %</td>
								<td class="ref-td-n"><span class="gib-level gib-level--{row.level}">{tt(`val.status.${row.level}`)}</span></td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
			<p class="ref-note">{C.controlCompare.note}</p>
		</div>
	{/if}

	<!-- ── 10-Lauf-Protokoll ─────────────────────────────────────────────────── -->
	{#if protocolDone && protocolStats}
		<div class="protocol-section">
			<div class="protocol-head protocol-head--wrap">
				<span class="lbl-xs protocol-title no-print">{C.protocol.title(wordCount, protocolDate)}</span>
				<span class="lbl-xs protocol-title print-only">{C.protocol.titlePrint(STATS.version, wordCount, protocolDate)}</span>
			</div>

			<div class="protocol-body protocol-body--spaced">
				<StripChart
					scale={THRESHOLDS.gibberish}
					points={runs.map((r) => ({ value: r.fpRate, label: C.protocol.chart.run(r.run), detail: C.protocol.chart.detail(r.passed + r.lexhits, r.total) }))}
					mean={Number(protocolStats.mean)}
					meanLabel={C.protocol.chart.mean(protocolStats.mean)}
					axisLabel={C.protocol.chart.axis}
					ariaLabel={C.protocol.chart.aria}
					onSelect={selectRun}
				/>

				<table class="dt proto-table">
					<thead>
						<tr>
							<th>{C.protocol.columns.run}</th>
							<th>{C.protocol.columns.words}</th>
							<th>{C.protocol.columns.rate}</th>
							<th>{C.protocol.columns.passedR40}</th>
							<th>{C.protocol.columns.lexHits}</th>
							<th>{C.protocol.columns.capped}</th>
							<th>{C.protocol.columns.invalid}</th>
							<th>{C.protocol.columns.d1}</th>
							<th>{C.protocol.columns.d2}</th>
						</tr>
					</thead>
					<tbody>
						{#each runs as r, i (i)}
							<tr id="gib-run-{i}" class="proto-row {rateZone(r.fpRate)}" class:is-selected={selectedRun === i}>
								<td class="td-run">{r.run}</td>
								<td class="td-n">{r.total}</td>
								<td class="td-rate"><strong>{r.fpRate} %</strong></td>
								<td class="td-n">{r.passed}</td>
								<td class="td-n">{r.lexhits}</td>
								<td class="td-n">{r.capped}</td>
								<td class="td-n">{r.invalid}</td>
								<td class="td-n">{r.d1count}</td>
								<td class="td-n">{r.d2count}</td>
							</tr>
						{/each}
						<tr class="proto-mean">
							<td>∅</td>
							<td>{protocolStats.totalWords}</td>
							<td><strong>{protocolStats.mean} %</strong></td>
							<td colspan="6" class="mean-note">{C.protocol.meanNote}</td>
						</tr>
					</tbody>
				</table>

				<table class="dt desc-stats">
					<thead>
						<tr><th colspan="2">{C.protocol.descStats}</th></tr>
					</thead>
					<tbody>
						<tr>
							<td>{C.protocol.descRows.mean}</td>
							<td class="ds-val">{protocolStats.mean} %
								{#if baseline}
									<span class="ds-delta" class:ds-delta-pos={+protocolStats.mean > +baseline.mean}>{+protocolStats.mean - +baseline.mean >= 0 ? '+' : ''}{(+protocolStats.mean - +baseline.mean).toFixed(1)} PP</span>
								{/if}
							</td>
						</tr>
						<tr><td>{C.protocol.descRows.sd}</td><td class="ds-val">± {protocolStats.sd} %</td></tr>
						<tr><td>{C.protocol.descRows.min}</td><td class="ds-val">{protocolStats.min} %
							{#if baseline}<span class="ds-delta" class:ds-delta-pos={protocolStats.min > baseline.min}>{protocolStats.min - baseline.min >= 0 ? '+' : ''}{protocolStats.min - baseline.min} PP</span>{/if}
						</td></tr>
						<tr><td>{C.protocol.descRows.max}</td><td class="ds-val">{protocolStats.max} %
							{#if baseline}<span class="ds-delta" class:ds-delta-pos={protocolStats.max > baseline.max}>{protocolStats.max - baseline.max >= 0 ? '+' : ''}{protocolStats.max - baseline.max} PP</span>{/if}
						</td></tr>
						<tr class:ds-crit={protocolStats.overAbbruch > 0}>
							<td>{C.protocol.descRows.overAbort}</td>
							<td class="ds-val">{protocolStats.overAbbruch} / 10</td>
						</tr>
						<tr><td>{C.protocol.descRows.inWarn}</td><td class="ds-val">{protocolStats.inWarnzone} / 10</td></tr>
						<tr><td>{C.protocol.descRows.inTarget}</td><td class="ds-val">{protocolStats.inZielkorr} / 10</td></tr>
						<tr>
							<td>{C.protocol.descRows.distance}</td>
							<td class="ds-val ds-abstand" class:ds-pos={protocolStats.abstand.startsWith('+')}>{protocolStats.abstand} PP</td>
						</tr>
						<tr><td>{C.protocol.descRows.meanD1}</td><td class="ds-val">{(+protocolStats.meanD1).toFixed(1)}</td></tr>
						<tr><td>{C.protocol.descRows.meanD2}</td><td class="ds-val">{(+protocolStats.meanD2).toFixed(1)}</td></tr>
						<tr class="ds-sep"><td colspan="2"></td></tr>
						<tr><td>{C.protocol.descRows.wordH}</td><td class="ds-val">{(+protocolStats.meanWordH).toFixed(2)} bit</td></tr>
						<tr>
							<td>{C.protocol.descRows.graphH}</td>
							<td class="ds-val">{(+protocolStats.meanGraphH).toFixed(2)} bit</td>
						</tr>
						<tr>
							<td>{C.protocol.descRows.graphHRaw}</td>
							<td class="ds-val">{(+protocolStats.meanGraphH_raw).toFixed(2)} bit</td>
						</tr>
						<tr>
							<td>{C.protocol.descRows.hManuscript}</td>
							<td class="ds-val">{H_MANUSCRIPT_REF.toFixed(2)} bit</td>
						</tr>
						<tr>
							<td>{C.protocol.descRows.deltaHTotal}</td>
							<td class="ds-val">{(protocolStats.deltaH_total >= 0 ? '+' : '')}{protocolStats.deltaH_total} bit</td>
						</tr>
						<tr>
							<td>{C.protocol.descRows.deltaHBias}</td>
							<td class="ds-val">{(protocolStats.deltaH_bias >= 0 ? '+' : '')}{protocolStats.deltaH_bias} bit</td>
						</tr>
						<tr class:ds-crit={!protocolStats.entropyAligned}>
							<td>{C.protocol.descRows.deltaHGrammatik}</td>
							<td class="ds-val ds-abstand"
									class:ds-pos={protocolStats.deltaH_grammatik > 0.2}>
								{(protocolStats.deltaH_grammatik >= 0 ? '+' : '')}{protocolStats.deltaH_grammatik} bit
							</td>
						</tr>
						<tr class="ds-sep"><td colspan="2"></td></tr>
						<tr>
							<td>{C.protocol.descRows.graphH2}</td>
							<td class="ds-val">{(+protocolStats.meanGraphH2).toFixed(2)} bit</td>
						</tr>
						<tr>
							<td>{C.protocol.descRows.h2Manuscript}</td>
							<td class="ds-val">{H2_MANUSCRIPT_REF.toFixed(3)} bit</td>
						</tr>
						<tr>
							<td>{C.protocol.descRows.deltaH2}</td>
							<td class="ds-val ds-abstand"
									class:ds-pos={protocolStats.deltaH2 > 0}>
								{(protocolStats.deltaH2 >= 0 ? '+' : '')}{protocolStats.deltaH2} bit
							</td>
						</tr>
					</tbody>
				</table>
			</div>

			<ProtocolVerdict level={protocolStats.failProtocol ? 'fail' : protocolStats.warnProtocol ? 'warn' : 'pass'}>
				{#if protocolStats.failProtocol}
					{C.protocol.verdicts.fail(protocolStats.mean)}
				{:else if protocolStats.warnProtocol}
					{C.protocol.verdicts.warn(protocolStats.mean)}
				{:else}
					{C.protocol.verdicts.ok(protocolStats.mean)}
				{/if}
			</ProtocolVerdict>
			<ProtocolVerdict level={protocolStats.entropyAligned ? 'pass' : 'warn'}>
				{#if protocolStats.entropyAligned}
					{C.protocol.verdictsEntropy.ok(protocolStats.deltaH_grammatik, protocolStats.deltaH_bias, STATS.rules, protocolStats.meanGraphH2, H2_MANUSCRIPT_REF)}
				{:else}
					{C.protocol.verdictsEntropy.warn(protocolStats.deltaH_grammatik, protocolStats.deltaH_bias)}
				{/if}
			</ProtocolVerdict>

			{#if baseline}
				<div class="baseline-section">
					<span class="lbl-xs">{C.baseline.label}</span>
					<span class="baseline-date">{C.baseline.prevRun} ({fmtDate(baseline.time, getLocale())})</span>
					<table class="dt baseline-table">
						<tbody>
							<tr><td>{C.protocol.descRows.mean}</td><td class="ds-val">{baseline.mean} %</td></tr>
							<tr><td>{C.protocol.descRows.sd}</td><td class="ds-val">± {baseline.sd} %</td></tr>
							<tr><td>{C.protocol.descRows.min}</td><td class="ds-val">{baseline.min} %</td></tr>
							<tr><td>{C.protocol.descRows.max}</td><td class="ds-val">{baseline.max} %</td></tr>
						</tbody>
					</table>
				</div>
			{/if}

			{#if genValidation}
				<div class="genval-section">
					<span class="lbl-xs">{C.lexiconValidation.title}</span>
					<table class="dt genval-table">
						<tbody>
							<tr><td>{C.lexiconValidation.length}</td><td class="ds-val">{genValidation.genMeanLength} ({C.lexiconValidation.reference}: {genValidation.lexiconMeanLength}, Δ{genValidation.lengthDelta >= 0 ? '+' : ''}{genValidation.lengthDelta})</td></tr>
							<tr><td>{C.lexiconValidation.entropy}</td><td class="ds-val">{genValidation.genEntropy} bit ({C.lexiconValidation.reference}: {genValidation.lexiconEntropy} bit, Δ{genValidation.entropyDelta >= 0 ? '+' : ''}{genValidation.entropyDelta} bit)</td></tr>
						</tbody>
					</table>
					<span class="lbl-3xs genval-note">{C.lexiconValidation.note}</span>
				</div>
			{/if}
		</div>
	{/if}

	<!-- ── Einzeltest ─────────────────────────────────────────────────────────── -->
	{#if tested && stats}
		<div class="single-section">
			<div class="stats-grid">
			<StatCard
				class="stat-main"
				tone={rateTone(stats.fpRate)}
				size="lg"
				value={`${stats.fpRate} %`}
				label={C.singleTest.rateTitle}
				sub={{ fail: C.singleTest.verdictAbort, warn: C.singleTest.verdictWarn, pass: C.singleTest.verdictOk }[rateLevel(stats.fpRate)]}
			/>

			<StatGrid columns={3} tone="light" items={[
					{ value: stats.passed, label: C.singleTest.statLabels.passedR40 },
					{ value: stats.lexhits, label: C.singleTest.statLabels.lexHits },
					{ value: stats.capped, label: C.singleTest.statLabels.capped },
					{ value: stats.invalid, label: C.singleTest.statLabels.invalid },
					{ value: stats.d1count, label: C.singleTest.statLabels.d1, valueClass: 'sc-warn' },
					{ value: stats.d2count, label: C.singleTest.statLabels.d2, valueClass: 'sc-warn' },
				]} />
			</div>

			<div class="results-wrap table-wrap">
				<p class="table-hint">{C.tableHint}</p>
				<table class="dt gib-table">
					<thead>
						<tr>
							<th>{C.resultsColumns.num}</th>
							<th>{C.resultsColumns.word}</th>
							<th>{C.resultsColumns.prefixes}</th>
							<th>{C.resultsColumns.root}</th>
							<th>{C.resultsColumns.wordClass}</th>
							<th title={C.resultsColumns.consTitle}>{C.resultsColumns.consAbbr}</th>
							<th>{C.resultsColumns.r40}</th>
							<th>{C.resultsColumns.r41}</th>
							<th>{C.resultsColumns.d12}</th>
							<th>{C.resultsColumns.maxConf}</th>
						</tr>
					</thead>
					<tbody>
						{#each results as r, i (i)}
							<tr
								class="row-{starsClass(r)} row-clickable"
								onclick={() => toggleRow(i)}
								onkeydown={(event) => onRowKeydown(event, i)}
								role="button"
								tabindex="0"
								aria-expanded={expandedRow === i}
							>
								<td class="td-n">{i + 1}</td>
								<td class="td-eva">{r.word}</td>
								<td class="td-pre">{r.prefixes.length ? r.prefixes.join('+') : '—'}</td>
								<td class="td-eva">{r.root}</td>
								<td class="td-class">{r.wordClass ?? '—'}</td>
								<td class="td-c">{r.rootCons ?? '—'}</td>
								<td class="td-rule">
									{#if r.r40 === 'cap'}
										<span class="flag-cap">{C.flags.cap}</span>
									{:else if r.r40 === 'pass'}
										<span class="flag-pass">{C.flags.pass}</span>
									{:else if r.r40 === 'lexikon'}
										<span class="flag-lex">{C.flags.lex}</span>
									{:else}
										<span class="flag-na">—</span>
									{/if}
								</td>
								<td class="td-rule">
									{#if r.r41.valid}
										<span class="flag-pass">✓</span>
									{:else}
										<span class="flag-invalid">✗ ({r41Reason(r.r41)})</span>
									{/if}
								</td>
								<td class="td-rule">
									{#if r.d1 || r.d2}
										<span class="flag-warn">⚠{r.d1 ? 'D1' : ''}{r.d1 && r.d2 ? '+' : ''}{r.d2 ? 'D2' : ''}</span>
									{:else}
										—
									{/if}
								</td>
								<td class="td-stars">
									{#if r.maxStars === 'ungültig'}
										<span class="ms-invalid">{C.flags.ungültig}</span>
									{:else if r.inLexicon}
										<span class="ms-lex" title={C.flags.lexTitle(r.lexEntry?.de)}>{r.maxStars}{C.flags.lexSuffix}</span>
									{:else if r.maxStars === '★★★'}
										<span class="ms-pass">{r.maxStars}</span>
									{:else}
										<span class="ms-cap">{r.maxStars}</span>
									{/if}
								</td>
							</tr>
							{#if expandedRow === i}
								<tr class="detail-row">
									<td colspan="10">
										<div class="word-detail">
											<strong>{C.wordDetail.heading}</strong>
											<div class="wd-grid">
												<span class="wd-label">{C.wordDetail.prefixes}</span>
												<span>{r.prefixes.length ? r.prefixes.join(' → ') : '—'}</span>
												<span class="wd-label">{C.wordDetail.root}</span>
												<span class="td-eva">{r.root}</span>
												<span class="wd-label">{C.wordDetail.consonants}</span>
												<span>{r.rootCons != null ? `${r.rootCons} — ${r.rootCons <= 3 ? C.wordDetail.r40Cap : C.wordDetail.r40Pass}` : '—'}</span>
												<span class="wd-label">{C.wordDetail.r41}</span>
												<span>{r.r41.valid ? C.wordDetail.r41Valid : C.wordDetail.r41Invalid(r41Reason(r.r41))}</span>
												<span class="wd-label">{C.wordDetail.d1}</span>
												<span>{r.d1 ? '⚠' : '—'}</span>
												<span class="wd-label">{C.wordDetail.d2}</span>
												<span>{r.d2 ? '⚠' : '—'}</span>
											</div>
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
</Section>

<style>
	/* Outranks the zone tints (.proto-row.zone-* td) so the picked run stands out. */
	.proto-row.is-selected td {
		background: color-mix(in srgb, var(--gold) 16%, transparent);
	}

	.gib-scale {
		max-width: 40rem;
		margin-bottom: 1.2rem;
	}

	.gib-hist {
		margin: .35rem 0 0;
		font-size: var(--text-xs);
		color: var(--ink-f);
	}

	.gib-note {
		font-size: var(--text-xs);
		color: var(--ink-f);
		font-style: italic;
	}

	.gib-compare {
		margin-top: 1.5rem;
	}

	.gib-compare-worst td {
		background: color-mix(in srgb, var(--gold) 6%, transparent);
	}

	.gib-level {
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		font-weight: 700;

		&.gib-level--pass { color: color-mix(in srgb, var(--green) 70%, var(--ink)); }
		&.gib-level--warn { color: color-mix(in srgb, var(--gold) 80%, var(--ink)); }
		&.gib-level--fail { color: var(--red); }
	}

	.gib-summary {
		margin-bottom: 1.4rem;
		padding-bottom: .8rem;
		border-bottom: 1px solid var(--parch-dk);
	}

	.summary-note {
		margin-top: .5rem;
		margin-bottom: 0;
		font-size: var(--text-xs);
		color: var(--ink-l);
		font-style: italic;
	}

	.protocol-body {
		display: flex;
		flex-wrap: wrap;
		gap: 0;
		align-items: start;
	}

	.proto-table {
		flex: 1 1 380px;
		font-size: var(--text-xs);
		border-right: 1px solid var(--parch-dk);
	}

	.td-run {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		color: var(--ink-f);
		width: 2.5rem;
		text-align: center;
	}

	.td-rate {
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		text-align: right;
		padding-right: .8rem;
	}

	.proto-row.zone-fail td { background: color-mix(in srgb, var(--red) 6%, transparent); }
	.proto-row.zone-fail .td-rate { color: var(--red); }
	.proto-row.zone-warn td { background: color-mix(in srgb, var(--gold) 5%, transparent); }
	.proto-row.zone-warn .td-rate { color: var(--gold); }
	.proto-row.zone-ok   .td-rate { color: var(--green); }

	.proto-mean td {
		background: var(--parch-d);
		font-size: var(--text-xs);
		border-top: 1px solid var(--border);
	}

	.proto-mean .td-rate { font-size: var(--text-xs); }

	.mean-note {
		font-size: var(--text-xs);
		font-style: italic;
		color: var(--ink-f);
	}

	.desc-stats {
		flex: 1 1 300px;
		font-size: var(--text-xs);
		align-self: stretch;
		border-collapse: collapse;

		& thead th {
			font-family: var(--font-smallcaps);
			font-size: var(--text-xs);
			letter-spacing: .1em;
			text-transform: uppercase;
			color: var(--ink-f);
			background: var(--parch-d);
			text-align: left;
			padding: .4rem .7rem;
		}

		& tbody tr:nth-child(even):not(.ds-sep) {
			background: color-mix(in srgb, var(--ink-f) 3%, transparent);
		}

		& td {
			padding: .3rem .7rem;
		}

		& td:first-child {
			color: var(--ink-l);
			font-size: var(--text-xs);
		}
	}

	.ds-crit td { background: color-mix(in srgb, var(--red) 5%, transparent); }
	.ds-crit .ds-val { color: var(--red); font-weight: 600; }

	.ds-abstand { color: var(--ink-f); }
	.ds-abstand.ds-pos { color: var(--red); font-weight: 600; }

	.stats-grid {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
		margin-bottom: 1.4rem;
		align-items: stretch;

		& :global(.stat-grid) {
			flex: 1 1 320px;
		}
	}

	.results-wrap {
		max-height: 560px;
		overflow-y: auto;
		border: 1px solid var(--parch-dk);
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

		& thead th {
			position: sticky;
			top: 0;
			background: var(--parch-d);
			z-index: 1;
		}
	}

	.td-pre {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		color: var(--ink-f);
		white-space: nowrap;
	}

	.td-c {
		text-align: center;
		font-family: var(--font-mono);
		font-size: var(--text-sm);
	}

	.td-class { font-size: var(--text-xs); color: var(--ink-f); white-space: nowrap; max-width: 8rem; overflow: hidden; text-overflow: ellipsis; }

	.row-ms-invalid td { opacity: .55; }
	.row-ms-pass    td { background: color-mix(in srgb, var(--green) 4%, transparent); }
	.row-ms-lex     td { background: color-mix(in srgb, var(--red) 5%, transparent); }

	.flag-pass    { color: var(--green); font-weight: 600; }
	.flag-cap     { color: var(--ink-f); }
	.flag-invalid { color: var(--red); font-weight: 600; }
	.flag-warn    { color: var(--gold); font-weight: 600; }
	.flag-na      { color: var(--ink-f); }
	.flag-lex     { color: var(--red); font-size: var(--text-xs); font-style: italic; }

	.ms-invalid { color: var(--red); font-size: var(--text-xs); }
	.ms-cap     { color: var(--ink-f); }
	.ms-pass    { color: var(--gold); font-weight: 600; }
	.ms-lex     { color: var(--red); font-size: var(--text-xs); font-style: italic; }

	.ds-delta {
		display: inline-block;
		margin-left: .35rem;
		font-size: var(--text-xs);
		font-weight: 600;
		color: var(--green);

		&.ds-delta-pos {
			color: var(--red);
		}
	}

	.ds-sep td {
		padding: 0;
		border-bottom: 1px solid var(--border);
	}

	.genval-section {
		padding: .55rem .9rem;
		border-top: 1px solid var(--parch-dk);
		font-size: var(--text-xs);
		background: color-mix(in srgb, var(--ink-f) 3%, transparent);
	}

	.genval-table {
		font-size: var(--text-xs);
		margin-top: .3rem;

		& td:first-child {
			color: var(--ink-l);
		}
	}

	.genval-note {
		display: block;
		margin-top: .3rem;
		color: var(--ink-f);
		font-style: italic;
	}

	.wd-grid {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: .2rem .8rem;
		margin-top: .3rem;
	}

	.wd-label {
		color: var(--ink-l);
		font-size: var(--text-xs);
		letter-spacing: .06em;
	}

	@media (max-width: 860px) {
		.proto-table,
		.desc-stats {
			flex: 1 1 100%;
			border-right: none;
			border-top: 1px solid var(--parch-dk);
		}

		.gib-table th:nth-child(3),
		.gib-table td:nth-child(3),
		.gib-table th:nth-child(5),
		.gib-table td:nth-child(5) {
			display: none;
		}
	}

	@media (max-width: 620px) {
		.summary-row {
			gap: 1rem .8rem;
		}

		.proto-table th:nth-child(8),
		.proto-table td:nth-child(8),
		.proto-table th:nth-child(9),
		.proto-table td:nth-child(9),
		.gib-table th:nth-child(6),
		.gib-table td:nth-child(6),
		.gib-table th:nth-child(9),
		.gib-table td:nth-child(9) {
			display: none;
		}
	}

	@media print {
		:global(#gibberish) .single-section,
		:global(#gibberish) .baseline-section,
		:global(#gibberish) .genval-section,
		:global(#gibberish) .detail-row,
		:global(#gibberish) .gib-summary,
		:global(#gibberish) .table-hint,
		:global(#gibberish) .no-print { display: none !important; }

		.proto-table,
		.desc-stats {
			font-size: var(--text-xs);
			break-inside: avoid;
		}

		.protocol-body {
			flex-direction: column;
			gap: .8rem;
		}

		.proto-table,
		.desc-stats {
			flex: none;
			width: 100%;
			border-right: none;
		}

		.proto-row.zone-fail td { background: none; }
		.proto-row.zone-warn td { background: none; }
	}
</style>

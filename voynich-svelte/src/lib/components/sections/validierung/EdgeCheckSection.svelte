<script>
	import Section from '$lib/components/Section.svelte';
	import Chip from '$lib/components/Chip.svelte';
	import Tabs from '$lib/components/Tabs.svelte';
	import TabPanel from '$lib/components/TabPanel.svelte';
	import RunControls from './RunControls.svelte';
	import { corpusLines, edgeStatsFromLines, runEdgeCheck, edgeCandidateSummary, shuffledEdgeStats, edgeCounts } from './edge-check.utils.js';
	import { edgeCheckContent } from './edge-check.content.js';
	import { createRng } from '$lib/components/sections/validierung/random-text.utils.js';
	import { RELEASE_RUN } from './validation.data.js';
	import { getLocale } from '$lib/i18n/locale.svelte.js';

	/** @type {{ onStatus?: (status: import('./validation.data.js').ValidationStatus) => void }} */
	let { onStatus } = $props();

	const C = $derived(edgeCheckContent(getLocale()));

	const TABS = $derived([
		{ id: 'initial', label: C.groups.initial },
		{ id: 'final', label: C.groups.final },
	]);
	let activeTab = $state('initial');

	// Expensive corpus scan — independent of the threshold controls below, so it
	// runs once per mount instead of on every keystroke (see runEdgeCheck below,
	// which is cheap and reactive).
	const lines = corpusLines();
	const stats = edgeStatsFromLines(lines);

	// Control: the same scan on line-position shuffles of the corpus (cheap to
	// re-count per threshold change, the shuffles themselves run once).
	const CONTROL_RUNS = 10;
	const CONTROL_KEYS = /** @type {const} */ (['initial', 'final', 'merge']);
	const shuffled = shuffledEdgeStats(lines, CONTROL_RUNS, createRng(RELEASE_RUN.seed));

	let threshold = $state(0.6);
	let minCount = $state(5);
	let protectMinCount = $state(50);

	/** @type {import('./validation.data.js').RunField[]} */
	const FIELDS = $derived([
		{ id: 'edge-threshold', label: C.controls.thresholdLabel, min: 0.1, max: 0.95, step: 0.05, get: () => threshold, set: (v) => { threshold = v; } },
		{ id: 'edge-mincount', label: C.controls.minCountLabel, min: 1, step: 1, get: () => minCount, set: (v) => { minCount = v; } },
		{ id: 'edge-protect', label: C.controls.protectMinCountLabel, min: 1, step: 5, get: () => protectMinCount, set: (v) => { protectMinCount = v; } },
	]);

	// Corpus-wide: every attested word form is a candidate, no lexicon involved.
	const forms = [...stats.keys()];
	const rows = $derived(runEdgeCheck(forms, stats, { threshold, minCount, protectMinCount }));
	const initialRows = $derived(rows.filter(r => r.tags.includes('INITIAL')));
	const finalRows = $derived(rows.filter(r => r.tags.includes('FINAL')));

	const controlCounts = $derived.by(() => {
		const opts = { threshold, minCount, protectMinCount };
		const manuscript = edgeCounts(stats, opts);
		const runs = shuffled.map((s) => edgeCounts(s, opts));
		/** @param {'initial'|'final'|'merge'} key */
		const spread = (key) => {
			const values = runs.map((r) => r[key]);
			return { mean: values.reduce((a, b) => a + b, 0) / values.length, min: Math.min(...values), max: Math.max(...values) };
		};
		const shuffledSpread = { initial: spread('initial'), final: spread('final'), merge: spread('merge') };
		const above = manuscript.initial > shuffledSpread.initial.max && manuscript.final > shuffledSpread.final.max;
		return { manuscript, shuffled: shuffledSpread, above };
	});

	$effect(() => {
		const count = edgeCandidateSummary(rows).mergeCandidateCount;
		onStatus?.({ level: 'neutral', label: `${count}`, value: count, display: `${count}` });
	});

	// The candidate list grows well beyond a lexicon, so each tab shows the top
	// rows and expands on demand (same pattern as the segmentation check).
	const ROW_LIMIT = 15;
	/** @type {Record<string, boolean>} */
	let expandedTabs = $state({ initial: false, final: false });

	/** @param {import('./edge-check.utils.js').EdgeRow['verdict']} verdict */
	function verdictVariant(verdict) {
		if (verdict === 'MERGE/UMWIDMEN') return 'blue';
		if (verdict === 'REVIEW (geschuetzt)') return 'default';
		return 'gold';
	}

	/** @param {number} ratio */
	const pct = ratio => `${Math.round(ratio * 100)}%`;

	/** @param {import('./edge-check.utils.js').EdgeRow} r */
	function detailText(r) {
		if (!r.detail) return '';
		return r.detail.kind === 'merge'
			? C.details.merge(r.detail.prefix, r.detail.stem, Math.round(r.detail.stemRatio * 100))
			: C.details.protected(r.total);
	}
</script>

<Section id="edge-check">
	<h2>{C.title}</h2>
	<p>{@html C.intro}</p>
	<p class="edge-note">{C.note}</p>

	<RunControls fields={FIELDS} />

	<h3>{C.control.title}</h3>
	<p class="edge-note">{C.control.intro(CONTROL_RUNS)}</p>
	<div class="table-wrap">
		<table class="dt edge-control">
			<thead>
				<tr>
					<th>{C.control.columns.source}</th>
					<th>{C.control.columns.initial}</th>
					<th>{C.control.columns.final}</th>
					<th>{C.control.columns.merge}</th>
				</tr>
			</thead>
			<tbody>
				<tr>
					<td>{C.control.rows.manuscript}</td>
					<td class="td-n">{controlCounts.manuscript.initial}</td>
					<td class="td-n">{controlCounts.manuscript.final}</td>
					<td class="td-n">{controlCounts.manuscript.merge}</td>
				</tr>
				<tr>
					<td>{C.control.rows.shuffled}</td>
					{#each CONTROL_KEYS as key (key)}
						{@const sp = controlCounts.shuffled[key]}
						<td class="td-n">{Math.round(sp.mean)} ({sp.min}–{sp.max})</td>
					{/each}
				</tr>
			</tbody>
		</table>
	</div>
	<p class="edge-note">{controlCounts.above ? C.control.verdictAbove : C.control.verdictWithin}</p>

	<Tabs tabs={TABS} bind:active={activeTab} ariaLabel={C.title} idPrefix="edge" />

	{#each [{ id: 'initial', list: initialRows }, { id: 'final', list: finalRows }] as group (group.id)}
		<TabPanel id={group.id} active={activeTab} idPrefix="edge">
			{#if !group.list.length}
				<p class="edge-empty">{C.empty}</p>
			{:else}
				<p class="edge-hint">{C.profileHint}</p>
				<div class="results-wrap table-wrap">
					<table class="dt edge-table">
						<thead>
							<tr>
								<th>{C.columns.eva}</th>
								<th>{C.columns.total}</th>
								<th>{C.columns.profile}</th>
								<th>{C.columns.initial}</th>
								<th>{C.columns.final}</th>
								<th>{C.columns.confine}</th>
								<th>{C.columns.verdict}</th>
								<th>{C.columns.detail}</th>
							</tr>
						</thead>
						<tbody>
							{#each group.list.slice(0, expandedTabs[group.id] ? undefined : ROW_LIMIT) as r (r.eva)}
								<tr>
									<td class="td-eva">{r.eva}</td>
									<td class="td-n">{r.total}</td>
									<td class="td-profile">
										<span class="edge-profile" role="img" aria-label="{C.columns.initial} {pct(r.initialRatio)} · {C.columns.final} {pct(r.finalRatio)}">
											<span class="ep-side ep-side--initial">
												<span class="ep-bar" style:width="{r.initialRatio * 100}%"></span>
												<span class="ep-threshold" style:right="{threshold * 100}%"></span>
											</span>
											<span class="ep-side ep-side--final">
												<span class="ep-bar" style:width="{r.finalRatio * 100}%"></span>
												<span class="ep-threshold" style:left="{threshold * 100}%"></span>
											</span>
										</span>
									</td>
									<td class="td-n">{r.initial} ({pct(r.initialRatio)})</td>
									<td class="td-n">{r.final} ({pct(r.finalRatio)})</td>
									<td class="td-n">{pct(r.initialRatio)}</td>
									<td><Chip variant={verdictVariant(r.verdict)}>{C.verdicts[r.verdict]}</Chip></td>
									<td class="td-detail">{detailText(r)}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
					{#if group.list.length > ROW_LIMIT}
						<button class="expand-btn" onclick={() => { expandedTabs[group.id] = !expandedTabs[group.id]; }}>
							{expandedTabs[group.id] ? C.less : C.more(group.list.length - ROW_LIMIT)}
						</button>
					{/if}
			{/if}
		</TabPanel>
	{/each}
</Section>

<style>
	.edge-hint {
		margin: .6rem 0 .3rem;
		font-size: var(--text-xs);
		color: var(--ink-f);
	}

	/* Diverging profile: word-start share grows left from the centre, word-end share right. */
	.edge-profile {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 2px;
		width: 9rem;
		height: .75rem;
	}

	.ep-side {
		position: relative;
		display: flex;
		background: var(--tint-xs);

		&.ep-side--initial {
			justify-content: flex-end;
			border-radius: var(--radius-sm) 0 0 var(--radius-sm);

			& .ep-bar { background: var(--chart-pos-1); border-radius: var(--radius-sm) 0 0 var(--radius-sm); }
		}

		&.ep-side--final {
			border-radius: 0 var(--radius-sm) var(--radius-sm) 0;

			& .ep-bar { background: var(--chart-pos-3); border-radius: 0 var(--radius-sm) var(--radius-sm) 0; }
		}
	}

	.ep-bar {
		height: 100%;
	}

	.ep-threshold {
		position: absolute;
		inset-block: -2px;
		width: 2px;
		background: var(--ink);
	}

	.edge-note {
		font-size: var(--text-xs);
		font-style: italic;
		color: var(--ink-l);
		margin-bottom: .8rem;
	}

	.edge-empty {
		font-size: var(--text-xs);
		color: var(--ink-f);
		font-style: italic;
	}

	.expand-btn {
		display: block;
		margin-top: .5rem;
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		color: var(--ink-f);
		background: transparent;
		border: 1px dashed var(--border);
		padding: .15rem .4rem;
		cursor: pointer;

		&:hover, &:focus-visible {
			color: var(--gold);
			border-color: var(--gold);
			outline: none;
		}
	}

	.results-wrap {
		max-height: 480px;
		overflow-y: auto;
		border-top: 1px solid var(--parch-dk);
	}

	.edge-table {
		font-size: var(--text-xs);
		width: 100%;

		& thead th {
			position: sticky;
			top: 0;
			background: var(--parch-d);
			z-index: 1;
		}
	}

	.td-detail {
		font-size: var(--text-xs);
		color: var(--ink-l);
	}
</style>

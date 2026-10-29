<script>
	import { LEXICON } from '$lib';
	import Section from '$lib/components/Section.svelte';
	import Chip from '$lib/components/Chip.svelte';
	import Tabs from '$lib/components/Tabs.svelte';
	import TabPanel from '$lib/components/TabPanel.svelte';
	import RunControls from './RunControls.svelte';
	import { buildEdgeStats, runEdgeCheck, edgeCandidateSummary } from './edge-check.utils.js';
	import { edgeCheckContent } from './edge-check.content.js';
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
	const stats = buildEdgeStats();

	let threshold = $state(0.6);
	let minCount = $state(5);
	let protectMinCount = $state(50);

	/** @type {import('./validation.data.js').RunField[]} */
	const FIELDS = $derived([
		{ id: 'edge-threshold', label: C.controls.thresholdLabel, min: 0.1, max: 0.95, step: 0.05, get: () => threshold, set: (v) => { threshold = v; } },
		{ id: 'edge-mincount', label: C.controls.minCountLabel, min: 1, step: 1, get: () => minCount, set: (v) => { minCount = v; } },
		{ id: 'edge-protect', label: C.controls.protectMinCountLabel, min: 1, step: 5, get: () => protectMinCount, set: (v) => { protectMinCount = v; } },
	]);

	const lexiconEvas = LEXICON.map(e => e.eva);
	const rows = $derived(runEdgeCheck(lexiconEvas, stats, { threshold, minCount, protectMinCount }));
	const initialRows = $derived(rows.filter(r => r.tags.includes('INITIAL')));
	const finalRows = $derived(rows.filter(r => r.tags.includes('FINAL')));

	$effect(() => {
		const count = edgeCandidateSummary(rows).mergeCandidateCount;
		onStatus?.({ level: 'neutral', label: `${count}`, value: count, display: `${count}` });
	});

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
							{#each group.list as r (r.eva)}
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

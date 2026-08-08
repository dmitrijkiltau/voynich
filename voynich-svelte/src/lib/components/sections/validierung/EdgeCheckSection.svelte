<script>
	import { LEXICON } from '$lib';
	import Section from '$lib/components/Section.svelte';
	import Chip from '$lib/components/Chip.svelte';
	import Tabs from '$lib/components/Tabs.svelte';
	import TabPanel from '$lib/components/TabPanel.svelte';
	import { buildEdgeStats, runEdgeCheck } from './edge-check.utils.js';
	import { EDGE_CHECK_CONTENT as C } from './edge-check.content.js';

	/** @type {{ onStatus?: (status: { level: 'neutral', label: string }) => void }} */
	let { onStatus } = $props();

	const TABS = [
		{ id: 'initial', label: C.groups.initial },
		{ id: 'final', label: C.groups.final },
	];
	let activeTab = $state('initial');

	// Expensive corpus scan — independent of the threshold controls below, so it
	// runs once per mount instead of on every keystroke (see runEdgeCheck below,
	// which is cheap and reactive).
	const stats = buildEdgeStats();

	let threshold = $state(0.6);
	let minCount = $state(5);
	let protectMinCount = $state(50);

	const lexiconEvas = LEXICON.map(e => e.eva);
	const rows = $derived(runEdgeCheck(lexiconEvas, stats, { threshold, minCount, protectMinCount }));
	const initialRows = $derived(rows.filter(r => r.tags.includes('INITIAL')));
	const finalRows = $derived(rows.filter(r => r.tags.includes('FINAL')));

	$effect(() => {
		onStatus?.({ level: 'neutral', label: `${rows.length}` });
	});

	/** @param {import('./edge-check.utils.js').EdgeRow['verdict']} verdict */
	function verdictVariant(verdict) {
		if (verdict === 'MERGE/UMWIDMEN') return 'blue';
		if (verdict === 'REVIEW (geschuetzt)') return 'default';
		return 'gold';
	}

	/** @param {number} ratio */
	const pct = ratio => `${Math.round(ratio * 100)}%`;
</script>

<Section id="edge-check">
	<h2>{C.title}</h2>
	<p>{@html C.intro}</p>
	<p class="edge-note">{C.note}</p>

	<div class="edge-controls">
		<label class="lbl-xs ctrl-label" for="edge-threshold">{C.controls.thresholdLabel}</label>
		<input id="edge-threshold" class="wc-input" type="number" min="0.1" max="0.95" step="0.05" bind:value={threshold} />
		<label class="lbl-xs ctrl-label" for="edge-mincount">{C.controls.minCountLabel}</label>
		<input id="edge-mincount" class="wc-input" type="number" min="1" step="1" bind:value={minCount} />
		<label class="lbl-xs ctrl-label" for="edge-protect">{C.controls.protectMinCountLabel}</label>
		<input id="edge-protect" class="wc-input" type="number" min="1" step="5" bind:value={protectMinCount} />
	</div>

	<Tabs tabs={TABS} bind:active={activeTab} ariaLabel={C.title} idPrefix="edge" />

	{#each [{ id: 'initial', list: initialRows }, { id: 'final', list: finalRows }] as group (group.id)}
		<TabPanel id={group.id} active={activeTab} idPrefix="edge">
			{#if !group.list.length}
				<p class="edge-empty">{C.empty}</p>
			{:else}
				<div class="results-wrap table-wrap">
					<table class="dt edge-table">
						<thead>
							<tr>
								<th>{C.columns.eva}</th>
								<th>{C.columns.total}</th>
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
									<td class="td-n">{r.initial} ({pct(r.initialRatio)})</td>
									<td class="td-n">{r.final} ({pct(r.finalRatio)})</td>
									<td class="td-n">{pct(r.initialRatio)}</td>
									<td><Chip variant={verdictVariant(r.verdict)}>{C.verdicts[r.verdict]}</Chip></td>
									<td class="td-detail">{r.detail}</td>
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
	.edge-note {
		font-size: var(--text-xs);
		font-style: italic;
		color: var(--ink-l);
		margin-bottom: .8rem;
	}

	.edge-controls {
		display: flex;
		align-items: center;
		gap: .7rem;
		margin-bottom: 1.2rem;
		flex-wrap: wrap;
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

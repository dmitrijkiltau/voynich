<script>
	import { onMount } from 'svelte';
	import Chip from '$lib/components/Chip.svelte';
	import { TOKEN_INDEX } from '../lexicon/lexicon.meta.js';
	import { wordCountsFromTokenIndex, trainBPE, buildAffixCandidates, compareToGrammar } from './segmentation.utils.js';
	import { SEGMENTATION_CONTENT as C } from './segmentation.content.js';

	// No dedicated corpus scan — TOKEN_INDEX (lexicon.meta.js) is already computed
	// once at module load and shared with CutSection.svelte/the frequencies API.
	const wordCounts = wordCountsFromTokenIndex(TOKEN_INDEX);

	let numMerges = $state(250);
	let minBranchingFactor = $state(5);
	let minSupport = $state(10);
	let training = $state(false);
	let mergeCount = $state(0);

	let candidates = $state(/** @type {ReturnType<typeof buildAffixCandidates> | null} */ (null));

	const CACHE_KEY = 'segmentation_bpe_cache';

	/** @returns {{ numMerges: number, mergeCount: number, candidates: ReturnType<typeof buildAffixCandidates> } | null} */
	function loadCache() {
		try {
			const raw = sessionStorage.getItem(CACHE_KEY);
			return raw ? JSON.parse(raw) : null;
		} catch (_e) { return null; }
	}

	/** @param {{ numMerges: number, mergeCount: number, candidates: ReturnType<typeof buildAffixCandidates> }} data */
	function saveCache(data) {
		try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(data)); } catch (_e) { /* sessionStorage may be unavailable */ }
	}

	// Expensive (BPE training + trie construction) — cached in sessionStorage per
	// numMerges so repeated mounts/navigations don't retrain (mirrors the
	// cut_baseline sessionStorage cache in CutSection.svelte).
	function runTraining() {
		training = true;

		const cached = loadCache();
		if (cached && cached.numMerges === numMerges) {
			mergeCount = cached.mergeCount;
			candidates = cached.candidates;
			training = false;
			return;
		}

		const { merges, segmented } = trainBPE(wordCounts, numMerges);
		mergeCount = merges.length;
		candidates = buildAffixCandidates(segmented, wordCounts);
		saveCache({ numMerges, mergeCount, candidates });
		training = false;
	}

	onMount(() => runTraining());

	// Cheap re-filtering on threshold change — no retraining (see CutSection.svelte
	// for the same expensive-run/cheap-derive split).
	const comparison = $derived(candidates ? compareToGrammar(candidates, { minBranchingFactor, minSupport }) : null);
	const matchPct = $derived(comparison ? Math.round(comparison.matchRate * 100) : 0);
	const verdict = $derived.by(() => {
		if (matchPct >= 70) return 'ok';
		if (matchPct >= 40) return 'warn';
		return 'fail';
	});

	const confirmedRows = $derived(comparison
		? [...comparison.confirmedPrefixes, ...comparison.confirmedSuffixes].sort((a, b) => b.branchingFactor - a.branchingFactor)
		: []);
	const novelRows = $derived(comparison
		? [...comparison.novelPrefixes, ...comparison.novelSuffixes].sort((a, b) => b.branchingFactor - a.branchingFactor)
		: []);
	const unconfirmedForms = $derived(comparison
		? [
			...comparison.unconfirmedPrefixes.map(f => `${f}-`),
			...comparison.unconfirmedSuffixes.map(f => `-${f}`),
		]
		: []);

	/** @type {{key: string, label: string, list: typeof confirmedRows, variant: 'green'|'gold'}[]} */
	const groups = $derived([
		{ key: 'confirmed', label: C.groups.confirmed, list: confirmedRows, variant: 'green' },
		{ key: 'novel', label: C.groups.novel, list: novelRows, variant: 'gold' },
	]);

	/** @param {import('./segmentation.utils.js').AffixCandidate} c */
	function displayForm(c) {
		return c.position === 'prefix' ? `${c.form}-` : `-${c.form}`;
	}
</script>

<section class="section" id="segmentation">
	<h2>{C.title}</h2>
	<p>{@html C.intro}</p>
	<p class="seg-note">{C.note}</p>

	<div class="seg-controls">
		<label class="lbl-2xs ctrl-label" for="seg-merges">{C.controls.mergesLabel}</label>
		<input id="seg-merges" class="wc-input" type="number" min="10" max="2000" step="10" bind:value={numMerges} />
		<label class="lbl-2xs ctrl-label" for="seg-branching">{C.controls.branchingLabel}</label>
		<input id="seg-branching" class="wc-input" type="number" min="1" step="1" bind:value={minBranchingFactor} />
		<label class="lbl-2xs ctrl-label" for="seg-support">{C.controls.supportLabel}</label>
		<input id="seg-support" class="wc-input" type="number" min="1" step="5" bind:value={minSupport} />
		<button class="run-btn" onclick={runTraining}>
			{training ? C.controls.training : C.controls.train}
		</button>
	</div>

	{#if comparison}
		<div class="stat-cells">
			<div class="stat-cell">
				<span class="sc-n">{mergeCount}</span>
				<span class="lbl-2xs sc-l">{C.stats.merges}</span>
			</div>
			<div class="stat-cell">
				<span class="sc-n">{confirmedRows.length}</span>
				<span class="lbl-2xs sc-l">{C.stats.confirmed}</span>
			</div>
			<div class="stat-cell">
				<span class="sc-n">{novelRows.length}</span>
				<span class="lbl-2xs sc-l">{C.stats.novel}</span>
			</div>
			<div class="stat-cell">
				<span class="sc-n">{matchPct}%</span>
				<span class="lbl-2xs sc-l">{C.stats.matchRate}</span>
			</div>
		</div>

		<div class="seg-verdict"
			class:verdict-ok={verdict === 'ok'}
			class:verdict-warn={verdict === 'warn'}
			class:verdict-fail={verdict === 'fail'}
		>
			{#if verdict === 'ok'}{C.verdicts.ok(matchPct)}
			{:else if verdict === 'warn'}{C.verdicts.warn(matchPct)}
			{:else}{C.verdicts.fail(matchPct)}{/if}
		</div>

		{#each groups as group (group.key)}
			<div class="seg-group">
				<h3>{group.label}</h3>
				{#if !group.list.length}
					<p class="seg-empty">{C.empty}</p>
				{:else}
					<div class="results-wrap table-wrap">
						<table class="dt seg-table">
							<thead>
								<tr>
									<th>{C.columns.form}</th>
									<th>{C.columns.position}</th>
									<th>{C.columns.branching}</th>
									<th>{C.columns.support}</th>
								</tr>
							</thead>
							<tbody>
								{#each group.list as c (`${c.position}-${c.form}`)}
									<tr>
										<td class="td-eva">{displayForm(c)}</td>
										<td><Chip variant={group.variant}>{C.positions[c.position]}</Chip></td>
										<td class="td-n">{c.branchingFactor}</td>
										<td class="td-n">{c.support}</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				{/if}
			</div>
		{/each}

		<div class="seg-group">
			<h3>{C.groups.unconfirmed}</h3>
			{#if !unconfirmedForms.length}
				<p class="seg-empty">{C.empty}</p>
			{:else}
				<div class="unconfirmed-chips">
					{#each unconfirmedForms as f (f)}
						<Chip variant="red" mono>{f}</Chip>
					{/each}
				</div>
			{/if}
		</div>

		<p class="seg-footnote">{C.methodologyFootnote}</p>
	{/if}
</section>

<style>
	.seg-note {
		font-size: var(--text-sm);
		font-style: italic;
		color: var(--ink-l);
		margin-bottom: .8rem;
	}

	.seg-controls {
		display: flex;
		align-items: center;
		gap: .7rem;
		margin-bottom: 1rem;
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
		color: var(--red);
		background: transparent;
		border: 1px solid var(--red);
		padding: .32rem 1rem;
		cursor: pointer;
		transition: all var(--t-norm);

		&:hover, &:focus-visible {
			background: color-mix(in srgb, var(--red) 8%, transparent);
			outline: none;
		}
	}

	.stat-cells {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: .4rem;
		margin-bottom: 1rem;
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

	.seg-verdict {
		padding: .65rem .9rem;
		font-size: var(--text-sm);
		line-height: 1.5;
		border: 1px solid var(--parch-dk);
		margin-bottom: 1.5rem;
		background: color-mix(in srgb, var(--green) 5%, transparent);
		color: var(--green);
	}

	.seg-verdict.verdict-warn {
		background: color-mix(in srgb, var(--gold) 6%, transparent);
		color: var(--gold);
	}

	.seg-verdict.verdict-fail {
		background: color-mix(in srgb, var(--red) 6%, transparent);
		color: var(--red);
	}

	.seg-group {
		margin-bottom: 1.5rem;
	}

	.seg-empty {
		font-size: var(--text-sm);
		color: var(--ink-f);
		font-style: italic;
	}

	.results-wrap {
		max-height: 420px;
		overflow-y: auto;
		border-top: 1px solid var(--parch-dk);
	}

	.seg-table {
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
		white-space: nowrap;
		text-align: center;
	}

	.td-eva {
		font-family: var(--font-mono);
		color: var(--ink-eva);
		white-space: nowrap;
	}

	.unconfirmed-chips {
		display: flex;
		flex-wrap: wrap;
		gap: .35rem;
	}

	.seg-footnote {
		font-size: var(--text-xs);
		color: var(--ink-f);
		line-height: 1.5;
		border-top: 1px solid var(--parch-dk);
		padding-top: .6rem;
	}
</style>

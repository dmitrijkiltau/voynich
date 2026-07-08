<script>
	import { onMount } from 'svelte';
	import Chip from '$lib/components/Chip.svelte';
	import { TOKEN_INDEX } from '../lexicon/lexicon.meta.js';
	import {
		wordCountsFromTokenIndex, trainBPE, buildAffixCandidates, compareToGrammar,
		salientForms, buildStemProfiles, filterSuffixDominantStems, clusterStems,
		dominantBoundaryTags,
	} from './segmentation.utils.js';
	import { SEGMENTATION_CONTENT as C } from './segmentation.content.js';
  import { SvelteSet } from 'svelte/reactivity';

	// No dedicated corpus scan — TOKEN_INDEX (lexicon.meta.js) is already computed
	// once at module load and shared with CutSection.svelte/the frequencies API.
	const wordCounts = wordCountsFromTokenIndex(TOKEN_INDEX);
	// Per-word "positional role" tags (phrase/paragraph end, adjacency to a {plant}
	// marker) derived from the same TOKEN_INDEX occurrence flags the frequencies API
	// surfaces as phraseEnd/paragraphEnd/*Plant — folded into stem context below.
	const boundaryTags = dominantBoundaryTags(TOKEN_INDEX);

	let numMerges = $state(250);
	let minBranchingFactor = $state(5);
	let minSupport = $state(10);
	let minSimilarity = $state(0.3);
	let minStemSupport = $state(15);
	let excludeSuffixDominant = $state(true);
	let suffixDominanceThreshold = $state(0.8);
	let training = $state(false);
	let mergeCount = $state(0);
	let expandedCluster = $state(-1);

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

	const AFFIX_ROW_LIMIT = 15;

	/** @param {import('./segmentation.utils.js').AffixCandidate} a @param {import('./segmentation.utils.js').AffixCandidate} b */
	function sortByBranching(a, b) {
		return b.branchingFactor - a.branchingFactor || b.support - a.support;
	}

	// Split by position (prefix/suffix) instead of one interleaved list — the
	// "novel" bucket alone can run into the hundreds on the real corpus, so each
	// subgroup is capped (AFFIX_ROW_LIMIT) with an explicit expand toggle rather
	// than rendering everything at once.
	/** @type {{key: string, label: string, variant: 'green'|'gold', prefixes: import('./segmentation.utils.js').AffixCandidate[], suffixes: import('./segmentation.utils.js').AffixCandidate[]}[]} */
	const groups = $derived(comparison ? [
		{ key: 'confirmed', label: C.groups.confirmed, variant: 'green',
			prefixes: [...comparison.confirmedPrefixes].sort(sortByBranching),
			suffixes: [...comparison.confirmedSuffixes].sort(sortByBranching) },
		{ key: 'novel', label: C.groups.novel, variant: 'gold',
			prefixes: [...comparison.novelPrefixes].sort(sortByBranching),
			suffixes: [...comparison.novelSuffixes].sort(sortByBranching) },
	] : []);

	/** @type {Set<string>} */
	let expandedAffixGroups = $state(new Set());

	function toggleAffixGroup(/** @type {string} */ key) {
		const next = new SvelteSet(expandedAffixGroups);
		if (next.has(key)) next.delete(key); else next.add(key);
		expandedAffixGroups = next;
	}

	// Stem-family clustering — cheap: reuses the already-trained candidates/wordCounts,
	// no retraining, so this can stay a plain $derived chain (see CutSection.svelte's
	// verdict/threshold split for the same expensive-run/cheap-derive convention).
	const stemForms = $derived(candidates ? salientForms(candidates, { minBranchingFactor, minSupport }) : null);
	const rawStemProfiles = $derived(stemForms ? buildStemProfiles(wordCounts, stemForms.prefixForms, stemForms.suffixForms, 2, boundaryTags) : null);
	// Suffix-Dominanz-Vorfilter (v9.7.7 Section-C-Test 1; v9.7.9 audit Abschnitt C):
	// excludes suffix-dominant units (e.g. dy, ol, ey) before clustering — left in,
	// they act as a similarity hub and merge unrelated stem families into one cluster.
	const suffixFilter = $derived(rawStemProfiles
		? (excludeSuffixDominant
			? filterSuffixDominantStems(rawStemProfiles, wordCounts, { threshold: suffixDominanceThreshold })
			: { stemProfiles: rawStemProfiles, suffixCandidates: /** @type {string[]} */ ([]) })
		: null);
	const stemProfiles = $derived(suffixFilter?.stemProfiles ?? null);
	const suffixCandidateCount = $derived(suffixFilter?.suffixCandidates.length ?? 0);
	const clusters = $derived(stemProfiles ? clusterStems(stemProfiles, { minSimilarity, minStemSupport }) : []);
	const avgClusterSize = $derived(clusters.length
		? Math.round((clusters.reduce((sum, c) => sum + c.stems.length, 0) / clusters.length) * 10) / 10
		: 0);

	function toggleCluster(/** @type {number} */ i) {
		expandedCluster = expandedCluster === i ? -1 : i;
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

	<div class="seg-controls">
		<label class="lbl-2xs ctrl-label" for="seg-similarity">{C.stems.controls.similarityLabel}</label>
		<input id="seg-similarity" class="wc-input" type="number" min="0.05" max="1" step="0.05" bind:value={minSimilarity} />
		<label class="lbl-2xs ctrl-label" for="seg-stem-support">{C.stems.controls.stemSupportLabel}</label>
		<input id="seg-stem-support" class="wc-input" type="number" min="1" step="5" bind:value={minStemSupport} />
		<label class="lbl-2xs ctrl-label" for="seg-exclude-suffix-dominant">{C.stems.controls.excludeSuffixDominantLabel}</label>
		<input id="seg-exclude-suffix-dominant" type="checkbox" bind:checked={excludeSuffixDominant} />
		{#if excludeSuffixDominant}
			<label class="lbl-2xs ctrl-label" for="seg-suffix-dominance">{C.stems.controls.suffixDominanceLabel}</label>
			<input id="seg-suffix-dominance" class="wc-input" type="number" min="0.05" max="1" step="0.05" bind:value={suffixDominanceThreshold} />
		{/if}
	</div>

	{#if comparison}
		<div class="stat-cells">
			<div class="stat-cell">
				<span class="sc-n">{mergeCount}</span>
				<span class="lbl-2xs sc-l">{C.stats.merges}</span>
			</div>
			<div class="stat-cell">
				<span class="sc-n">{comparison.confirmedPrefixes.length + comparison.confirmedSuffixes.length}</span>
				<span class="lbl-2xs sc-l">{C.stats.confirmed}</span>
			</div>
			<div class="stat-cell">
				<span class="sc-n">{comparison.novelPrefixes.length + comparison.novelSuffixes.length}</span>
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
				{#if !group.prefixes.length && !group.suffixes.length}
					<p class="seg-empty">{C.empty}</p>
				{:else}
					<div class="affix-subgroup-row">
						{#each [
							{ posKey: 'prefix', label: C.positionGroups.prefix, list: group.prefixes },
							{ posKey: 'suffix', label: C.positionGroups.suffix, list: group.suffixes },
						] as sub (sub.posKey)}
							{#if sub.list.length}
								{@const expandKey = `${group.key}-${sub.posKey}`}
								{@const expanded = expandedAffixGroups.has(expandKey)}
								<div class="affix-subgroup">
									<div class="affix-subgroup-head">
										<span class="lbl-xs">{sub.label}</span>
										<Chip variant={group.variant} mono>{sub.list.length}</Chip>
									</div>
									<div class="affix-table-scroll table-wrap">
										<table class="dt seg-table">
											<thead>
												<tr>
													<th>{C.columns.form}</th>
													<th>{C.columns.branching}</th>
													<th>{C.columns.support}</th>
												</tr>
											</thead>
											<tbody>
												{#each sub.list.slice(0, expanded ? undefined : AFFIX_ROW_LIMIT) as c (c.form)}
													<tr>
														<td class="td-eva">{sub.posKey === 'prefix' ? `${c.form}-` : `-${c.form}`}</td>
														<td class="td-n">{c.branchingFactor}</td>
														<td class="td-n">{c.support}</td>
													</tr>
												{/each}
											</tbody>
										</table>
									</div>
									{#if sub.list.length > AFFIX_ROW_LIMIT}
										<button class="expand-btn" onclick={() => toggleAffixGroup(expandKey)}>
											{expanded ? C.less : C.more(sub.list.length - AFFIX_ROW_LIMIT)}
										</button>
									{/if}
								</div>
							{/if}
						{/each}
					</div>
				{/if}
			</div>
		{/each}

		<div class="seg-group">
			<h3>{C.groups.unconfirmed}</h3>
			{#if !comparison.unconfirmedPrefixes.length && !comparison.unconfirmedSuffixes.length}
				<p class="seg-empty">{C.empty}</p>
			{:else}
				<div class="affix-subgroup-row">
					{#if comparison.unconfirmedPrefixes.length}
						<div class="affix-subgroup">
							<div class="affix-subgroup-head">
								<span class="lbl-xs">{C.positionGroups.prefix}</span>
								<Chip variant="red" mono>{comparison.unconfirmedPrefixes.length}</Chip>
							</div>
							<div class="chip-wrap">
								{#each comparison.unconfirmedPrefixes as p (p)}<Chip variant="red" mono>{p}-</Chip>{/each}
							</div>
						</div>
					{/if}
					{#if comparison.unconfirmedSuffixes.length}
						<div class="affix-subgroup">
							<div class="affix-subgroup-head">
								<span class="lbl-xs">{C.positionGroups.suffix}</span>
								<Chip variant="red" mono>{comparison.unconfirmedSuffixes.length}</Chip>
							</div>
							<div class="chip-wrap">
								{#each comparison.unconfirmedSuffixes as s (s)}<Chip variant="red" mono>-{s}</Chip>{/each}
							</div>
						</div>
					{/if}
				</div>
			{/if}
		</div>

		<div class="seg-group">
			<h3>{C.stems.title}</h3>
			<p class="seg-note">{C.stems.intro}</p>

			<div class="stat-cells stat-cells--stems">
				<div class="stat-cell">
					<span class="sc-n">{clusters.length}</span>
					<span class="lbl-2xs sc-l">{C.stems.stats.clusters}</span>
				</div>
				<div class="stat-cell">
					<span class="sc-n">{avgClusterSize}</span>
					<span class="lbl-2xs sc-l">{C.stems.stats.avgSize}</span>
				</div>
				<div class="stat-cell">
					<span class="sc-n">{suffixCandidateCount}</span>
					<span class="lbl-2xs sc-l">{C.stems.stats.suffixCandidates}</span>
				</div>
			</div>

			{#if !clusters.length}
				<p class="seg-empty">{C.stems.empty}</p>
			{:else}
				<div class="cluster-grid">
					{#each clusters as cluster, i (cluster.stems.join('·'))}
						{@const expanded = expandedCluster === i}
						{@const stemLimit = 12}
						<div class="cluster-card">
							<div class="cluster-head">
								<span class="lbl-xs">{C.stems.cardTitle(i + 1, cluster.stems.length)}</span>
								<span class="cluster-support">{cluster.totalSupport} {C.stems.columns.support}</span>
							</div>

							<div class="cluster-row">
								<span class="lbl-2xs cluster-label">{C.stems.columns.stems}</span>
								<div class="chip-wrap">
									{#each cluster.stems.slice(0, expanded ? undefined : stemLimit) as stem (stem)}
										<Chip mono>{stem}</Chip>
									{/each}
									{#if cluster.stems.length > stemLimit}
										<button class="expand-btn" onclick={() => toggleCluster(i)}>
											{expanded ? C.less : C.more(cluster.stems.length - stemLimit)}
										</button>
									{/if}
								</div>
							</div>

							{#if cluster.sharedPrefixes.length}
								<div class="cluster-row">
									<span class="lbl-2xs cluster-label">{C.stems.columns.prefixes}</span>
									<div class="chip-wrap">
										{#each cluster.sharedPrefixes as p (p)}<Chip variant="blue" mono>{p}-</Chip>{/each}
									</div>
								</div>
							{/if}

							{#if cluster.sharedSuffixes.length}
								<div class="cluster-row">
									<span class="lbl-2xs cluster-label">{C.stems.columns.suffixes}</span>
									<div class="chip-wrap">
										{#each cluster.sharedSuffixes as s (s)}<Chip variant="gold" mono>-{s}</Chip>{/each}
									</div>
								</div>
							{/if}

							{#if cluster.sharedBoundaryTags.length}
								<div class="cluster-row">
									<span class="lbl-2xs cluster-label">{C.stems.columns.boundaryTags}</span>
									<div class="chip-wrap">
										{#each cluster.sharedBoundaryTags as t (t)}<Chip variant="red" mono>{t}</Chip>{/each}
									</div>
								</div>
							{/if}

							<div class="cluster-row">
								<span class="lbl-2xs cluster-label">{C.stems.columns.examples}</span>
								<span class="cluster-examples">{cluster.exampleWords.join(', ')}</span>
							</div>
						</div>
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

	/* .dt sets width:100% with no column constraints, which on its own stretches
	   these short 3-column tables into huge gaps around the centered numbers.
	   table-layout:fixed + percentage widths keep the numbers compact while
	   still filling the card (width:100% of the now-bordered .affix-subgroup). */
	.seg-table {
		table-layout: fixed;
		font-size: var(--text-sm);
		width: 100%;

		& thead th {
			position: sticky;
			top: 0;
			background: var(--parch-d);
			z-index: 1;
		}

		& th:first-child, & td:first-child { width: 40%; }
		& th:nth-child(2), & td:nth-child(2) { width: 34%; }
		& th:nth-child(3), & td:nth-child(3) { width: 26%; }
	}

	.affix-table-scroll {
		max-height: 360px;
		overflow-y: auto;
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

	.affix-subgroup-row {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: 1rem;
	}

	.affix-subgroup {
		flex: 1 1 280px;
		min-width: 0;
		border: 1px solid var(--parch-dk);
		background: rgba(255,255,255,.3);
		padding: .7rem .8rem;
	}

	.affix-subgroup-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: .4rem;
		margin-bottom: .5rem;
		padding-bottom: .4rem;
		border-bottom: 1px solid var(--parch-dk);
	}

	.stat-cells--stems {
		grid-template-columns: repeat(3, 1fr);
	}

	.cluster-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
		gap: .8rem;
	}

	.cluster-card {
		border: 1px solid var(--parch-dk);
		background: rgba(255,255,255,.3);
		padding: .7rem .8rem;
	}

	.cluster-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: .5rem;
		margin-bottom: .5rem;
		padding-bottom: .4rem;
		border-bottom: 1px solid var(--parch-dk);
	}

	.cluster-support {
		font-family: var(--font-mono);
		font-size: var(--text-xs);
		color: var(--ink-f);
		white-space: nowrap;
	}

	.cluster-row {
		margin-bottom: .5rem;

		&:last-child {
			margin-bottom: 0;
		}
	}

	.cluster-label {
		display: block;
		letter-spacing: .1em;
		color: var(--ink-f);
		margin-bottom: .25rem;
	}

	.chip-wrap {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: .3rem;
	}

	.cluster-examples {
		font-family: var(--font-mono);
		font-size: var(--text-xs);
		color: var(--ink-l);
		line-height: 1.5;
	}

	.expand-btn {
		font-family: var(--font-mono);
		font-size: var(--text-xs);
		color: var(--ink-f);
		background: transparent;
		border: 1px dashed var(--border);
		padding: .15rem .4rem;
		cursor: pointer;

		.affix-subgroup > & {
			display: block;
			margin-top: .5rem;
		}

		&:hover, &:focus-visible {
			color: var(--gold);
			border-color: var(--gold);
			outline: none;
		}
	}

	.seg-footnote {
		font-size: var(--text-xs);
		color: var(--ink-f);
		line-height: 1.5;
		border-top: 1px solid var(--parch-dk);
		padding-top: .6rem;
	}
</style>

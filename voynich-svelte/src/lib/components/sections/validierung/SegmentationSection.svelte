<script>
	import { onMount } from 'svelte';
	import Section from '$lib/components/Section.svelte';
	import Chip from '$lib/components/Chip.svelte';
	import StatGrid from '$lib/components/StatGrid.svelte';
	import Button from '$lib/components/Button.svelte';
	import Tabs from '$lib/components/Tabs.svelte';
	import TabPanel from '$lib/components/TabPanel.svelte';
	import RunControls from './RunControls.svelte';
	import ProtocolVerdict from './ProtocolVerdict.svelte';
	import PositionBars from './PositionBars.svelte';
	import { TOKEN_INDEX } from '$lib/token-index.js';
	import {
		wordCountsFromTokenIndex, trainBPE, buildAffixCandidates,
		salientForms, buildStemProfiles, filterSuffixDominantStems, clusterStems,
		dominantBoundaryTags,
	} from './segmentation.utils.js';
	import { segmentationContent } from './segmentation.content.js';
	import { getControlCandidates, corpusTokenCount } from './segmentation.cache.js';
  import { SvelteSet } from 'svelte/reactivity';
	import { getLocale, tt } from '$lib/i18n/locale.svelte.js';
	import { THRESHOLDS, zoneLevel } from './validation.data.js';

	/**
	 * Default: the model-independent segmentation (/validation): salient affix
	 * candidates, stem families and controls. With `compare` (compareToGrammar), the
	 * archived model's comparison of those candidates with its hand-made affix table
	 * (/archive/validation).
	 * @type {{
	 *   compare?: typeof import('../archive/segmentation-grammar.js').compareToGrammar,
	 *   onStatus?: (status: import('./validation.data.js').ValidationStatus) => void,
	 * }}
	 */
	let { compare, onStatus } = $props();
	const grammar = $derived(!!compare);

	const C = $derived(segmentationContent(getLocale()));
	/** Copy of the model-independent variant; the archive variant uses the top level. */
	const P = $derived(C.plain);
	const title = $derived(grammar ? C.title : P.title);
	const intro = $derived(grammar ? C.intro : P.intro);

	const TABS = $derived(grammar ? [{ id: 'affixes', label: C.tabs.affixes }] : [
		{ id: 'affixes', label: C.tabs.affixes },
		{ id: 'stems', label: C.stems.title },
		{ id: 'controls', label: P.tabs.controls },
	]);
	let activeTab = $state('affixes');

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
	/** Merge setting of the current candidates — retraining with the same value changes nothing. */
	let trainedMerges = $state(0);
	let expandedCluster = $state(-1);

	/** @type {import('./validation.data.js').RunField[]} */
	const TRAINING_FIELDS = $derived([
		{ id: 'seg-merges', label: C.controls.mergesLabel, min: 10, max: 2000, step: 10, get: () => numMerges, set: (v) => { numMerges = v; } },
		{ id: 'seg-branching', label: C.controls.branchingLabel, min: 1, step: 1, get: () => minBranchingFactor, set: (v) => { minBranchingFactor = v; } },
		{ id: 'seg-support', label: C.controls.supportLabel, min: 1, step: 5, get: () => minSupport, set: (v) => { minSupport = v; } },
	]);

	/** @type {import('./validation.data.js').RunField[]} */
	const STEM_FIELDS = $derived([
		{ id: 'seg-similarity', label: C.stems.controls.similarityLabel, min: 0.05, max: 1, step: 0.05, get: () => minSimilarity, set: (v) => { minSimilarity = v; } },
		{ id: 'seg-stem-support', label: C.stems.controls.stemSupportLabel, min: 1, step: 5, get: () => minStemSupport, set: (v) => { minStemSupport = v; } },
	]);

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
			trainedMerges = numMerges;
			training = false;
			return;
		}

		const { merges, segmented } = trainBPE(wordCounts, numMerges);
		mergeCount = merges.length;
		candidates = buildAffixCandidates(segmented, wordCounts);
		trainedMerges = numMerges;
		saveCache({ numMerges, mergeCount, candidates });
		training = false;
	}

	onMount(() => runTraining());

	// Cheap re-filtering on threshold change — no retraining (see CutSection.svelte
	// for the same expensive-run/cheap-derive split).
	const comparison = $derived(compare && candidates ? compare(candidates, { minBranchingFactor, minSupport }) : null);
	const salient = $derived(candidates ? candidates.filter((c) => c.branchingFactor >= minBranchingFactor && c.support >= minSupport) : []);
	const salientPrefixes = $derived(salient.filter((c) => c.position === 'prefix'));
	const salientSuffixes = $derived(salient.filter((c) => c.position === 'suffix'));
	const matchPct = $derived(comparison ? Math.round(comparison.matchRate * 100) : 0);
	/** Confirmed / novel / unconfirmed per position, for the stacked bar. */
	const bucketRows = $derived(comparison ? [
		{ label: C.positionGroups.prefix, list: [comparison.confirmedPrefixes, comparison.novelPrefixes, comparison.unconfirmedPrefixes] },
		{ label: C.positionGroups.suffix, list: [comparison.confirmedSuffixes, comparison.novelSuffixes, comparison.unconfirmedSuffixes] },
	].map(({ label, list }) => {
		const shares = list.map((l) => l.length);
		return { label, shares, meta: String(shares.reduce((sum, n) => sum + n, 0)) };
	}) : []);

	const verdict = $derived.by(() => {
		const level = zoneLevel(THRESHOLDS.segmentation, matchPct);
		return level === 'pass' ? 'ok' : level;
	});

	$effect(() => {
		if (grammar) {
			if (!comparison) return;
			const level = verdict === 'ok' ? 'pass' : verdict;
			onStatus?.({ level, label: tt(`val.status.${level}`), value: matchPct, display: `${matchPct} %` });
		} else if (candidates) {
			const count = salient.length;
			onStatus?.({ level: 'neutral', label: `${count}`, value: count, display: `${count}` });
		}
	});

	// Controls: the same pipeline on equally sized samples of Markov text and Naibbe
	// ciphertext. Computed only when the tab is opened; the branching factor follows
	// the slider, the support threshold is scaled to the sample size.
	const controlRows = $derived.by(() => {
		if (grammar || activeTab !== 'controls' || !trainedMerges) return [];
		return getControlCandidates(trainedMerges).map((control) => {
			const support = Math.max(2, Math.round(minSupport * control.size / corpusTokenCount));
			const forms = control.candidates.filter((c) => c.branchingFactor >= minBranchingFactor && c.support >= support);
			return {
				id: control.id, size: control.size, support,
				prefixes: forms.filter((c) => c.position === 'prefix').length,
				suffixes: forms.filter((c) => c.position === 'suffix').length,
			};
		});
	});
	const controlAbove = $derived.by(() => {
		const manuscript = controlRows.find((r) => r.id === 'voynich');
		const others = controlRows.filter((r) => r.id !== 'voynich');
		return !!manuscript && others.every((r) => manuscript.prefixes + manuscript.suffixes > r.prefixes + r.suffixes);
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
	const groups = $derived(!grammar ? [
		{ key: 'salient', label: P.groups.salient, variant: 'gold',
			prefixes: [...salientPrefixes].sort(sortByBranching),
			suffixes: [...salientSuffixes].sort(sortByBranching) },
	] : comparison ? [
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

<Section id={grammar ? 'segmentation-grammar' : 'segmentation'}>
	<h2>{title}</h2>
	<p>{@html intro}</p>
	<p class="seg-note">{C.note}</p>

	<RunControls fields={TRAINING_FIELDS}>
		<Button variant="outline" tone="danger" onclick={runTraining} disabled={training || numMerges === trainedMerges}>
			{training ? C.controls.training : C.controls.train}
		</Button>
	</RunControls>

	{#if candidates}
		{#if !grammar}
			<Tabs tabs={TABS} bind:active={activeTab} ariaLabel={title} idPrefix="seg" />
		{/if}

		<TabPanel id="affixes" active={activeTab} idPrefix="seg">
			{#if comparison}
				{@const novelCount = comparison.novelPrefixes.length + comparison.novelSuffixes.length}
				<StatGrid tone="light" items={[
						{ value: mergeCount, label: C.stats.merges },
						{ value: comparison.confirmedPrefixes.length + comparison.confirmedSuffixes.length, label: C.stats.confirmed },
						{ value: novelCount, label: C.stats.novel },
						{ value: `${matchPct}%`, label: C.stats.matchRate },
					]} />

				<ProtocolVerdict level={verdict} detached>
					{#if verdict === 'ok'}{C.verdicts.ok(matchPct, novelCount)}
					{:else if verdict === 'warn'}{C.verdicts.warn(matchPct, novelCount)}
					{:else}{C.verdicts.fail(matchPct)}{/if}
				</ProtocolVerdict>

				<PositionBars
					rows={bucketRows}
					positions={C.stackChart.buckets}
					tones={['pass', 'warn', 'fail']}
					format={String}
					mono={false}
					metaLabel={C.stackChart.metaLabel}
					ariaLabel={C.stackChart.aria}
				/>
			{:else}
				<StatGrid columns={3} tone="light" items={[
						{ value: mergeCount, label: P.stats.merges },
						{ value: salientPrefixes.length, label: P.stats.prefixes },
						{ value: salientSuffixes.length, label: P.stats.suffixes },
					]} />
			{/if}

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

			{#if comparison}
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
			{/if}
		</TabPanel>

		{#if !grammar}
		<TabPanel id="stems" active={activeTab} idPrefix="seg">
			<RunControls fields={STEM_FIELDS}>
				<label class="lbl-xs seg-check">
					<input type="checkbox" bind:checked={excludeSuffixDominant} />
					{C.stems.controls.excludeSuffixDominantLabel}
				</label>
				<label class="lbl-xs" for="seg-suffix-dominance">{C.stems.controls.suffixDominanceLabel}</label>
				<input id="seg-suffix-dominance" class="wc-input" type="number" min="0.05" max="1" step="0.05"
					bind:value={suffixDominanceThreshold} disabled={!excludeSuffixDominant} />
			</RunControls>

			<p class="seg-note">{C.stems.intro}</p>

			<StatGrid columns={3} tone="light" items={[
					{ value: clusters.length, label: C.stems.stats.clusters },
					{ value: avgClusterSize, label: C.stems.stats.avgSize },
					{ value: suffixCandidateCount, label: C.stems.stats.suffixCandidates },
				]} />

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
								<span class="lbl-xs cluster-label">{C.stems.columns.stems}</span>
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
									<span class="lbl-xs cluster-label">{C.stems.columns.prefixes}</span>
									<div class="chip-wrap">
										{#each cluster.sharedPrefixes as p (p)}<Chip variant="blue" mono>{p}-</Chip>{/each}
									</div>
								</div>
							{/if}

							{#if cluster.sharedSuffixes.length}
								<div class="cluster-row">
									<span class="lbl-xs cluster-label">{C.stems.columns.suffixes}</span>
									<div class="chip-wrap">
										{#each cluster.sharedSuffixes as s (s)}<Chip variant="gold" mono>-{s}</Chip>{/each}
									</div>
								</div>
							{/if}

							{#if cluster.sharedBoundaryTags.length}
								<div class="cluster-row">
									<span class="lbl-xs cluster-label">{C.stems.columns.boundaryTags}</span>
									<div class="chip-wrap">
										{#each cluster.sharedBoundaryTags as t (t)}<Chip variant="red" mono>{t}</Chip>{/each}
									</div>
								</div>
							{/if}

							<div class="cluster-row">
								<span class="lbl-xs cluster-label">{C.stems.columns.examples}</span>
								<span class="cluster-examples">{cluster.exampleWords.join(', ')}</span>
							</div>
						</div>
					{/each}
				</div>
			{/if}
		</TabPanel>

		<TabPanel id="controls" active={activeTab} idPrefix="seg">
			<h3>{P.compare.title}</h3>
			{#if controlRows.length}
				<p class="seg-note">{P.compare.intro(controlRows[0].size, controlRows[1].support)}</p>
				<div class="table-wrap">
					<table class="dt seg-table">
						<thead>
							<tr>
								<th>{P.compare.columns.source}</th>
								<th>{P.compare.columns.size}</th>
								<th>{P.compare.columns.prefixes}</th>
								<th>{P.compare.columns.suffixes}</th>
							</tr>
						</thead>
						<tbody>
							{#each controlRows as row (row.id)}
								<tr>
									<td>{P.compare.rows[row.id]}</td>
									<td class="td-n">{row.size}</td>
									<td class="td-n">{row.prefixes}</td>
									<td class="td-n">{row.suffixes}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
				<p class="seg-note">{controlAbove ? P.compare.verdictAbove : P.compare.verdictWithin}</p>
			{/if}
		</TabPanel>

		<p class="seg-footnote">{C.methodologyFootnote}</p>
		{/if}
	{/if}
</Section>

<style>
	.seg-note {
		font-size: var(--text-xs);
		font-style: italic;
		color: var(--ink-l);
		margin-bottom: .8rem;
	}

	:global(.stat-grid:not(:last-child)) {
		margin-bottom: 1rem;
	}

	.seg-check {
		display: inline-flex;
		align-items: center;
		gap: .4rem;
		cursor: pointer;

		& input { accent-color: var(--red); }
	}

	.seg-group {
		margin-bottom: 1.5rem;
	}

	.seg-empty {
		font-size: var(--text-xs);
		color: var(--ink-f);
		font-style: italic;
	}

	/* .dt sets width:100% with no column constraints, which on its own stretches
	   these short 3-column tables into huge gaps around the centered numbers.
	   table-layout:fixed + percentage widths keep the numbers compact while
	   still filling the card (width:100% of the now-bordered .affix-subgroup). */
	.seg-table {
		table-layout: fixed;
		font-size: var(--text-xs);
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
		background: var(--glass-sm);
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

	.cluster-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
		gap: .8rem;
	}

	.cluster-card {
		border: 1px solid var(--parch-dk);
		background: var(--glass-sm);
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
		font-size: var(--text-mono);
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
		font-size: var(--text-mono);
		color: var(--ink-l);
		line-height: 1.5;
	}

	.expand-btn {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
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

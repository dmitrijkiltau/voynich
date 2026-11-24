<script>
	import { onMount } from 'svelte';
	import { LEXICON } from '$lib';
	import Section from '$lib/components/Section.svelte';
	import StatGrid from '$lib/components/StatGrid.svelte';
	import Tabs from '$lib/components/Tabs.svelte';
	import TabPanel from '$lib/components/TabPanel.svelte';
	import Button from '$lib/components/Button.svelte';
	import Chip from '$lib/components/Chip.svelte';
	import VoynichWord from '$lib/components/VoynichWord.svelte';
	import ProtocolVerdict from './ProtocolVerdict.svelte';
	import DotPlot from './DotPlot.svelte';
	import HapaxBands from './HapaxBands.svelte';
	import HapaxNames from './HapaxNames.svelte';
	import { CORPUS_COLORS } from './validation.data.js';
	import { analyzeHapax, hapaxRows, nearestOfHapax, hapaxPositionRows, hapaxFormRows, hapaxVerdictParts } from './hapax.utils.js';
	import { hapaxContent } from './hapax.content.js';
	import { getLocale, link, tt } from '$lib/i18n/locale.svelte.js';
	import { folioSlug } from '$lib/eva-utils.js';

	const locale = $derived(getLocale());
	const C = $derived(hapaxContent(locale));

	const TABS = $derived([
		{ id: 'test', label: C.tabs.test },
		{ id: 'names', label: C.tabs.names },
		{ id: 'list', label: C.tabs.list },
	]);
	let activeTab = $state('test');

	// Heavy work runs after mount, so the server render and the first paint stay light.
	let result = $state.raw(/** @type {ReturnType<typeof analyzeHapax> | null} */ (null));
	let rows = $state.raw(/** @type {ReturnType<typeof hapaxRows>} */ ([]));
	onMount(() => {
		const id = setTimeout(() => {
			result = analyzeHapax();
			rows = hapaxRows();
		}, 0);
		return () => clearTimeout(id);
	});

	/** @param {number} x @param {number} [digits] */
	const nf = (x, digits = 1) => x.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });
	/** @param {number} x */
	const pct = (x) => `${nf(x * 100)} %`;

	const headline = $derived(result ? [
		{ value: result.totals.hapaxTypes.toLocaleString(locale), label: C.headline.hapaxTypes },
		{ value: pct(result.totals.hapaxShare), label: C.headline.share },
		{ value: pct(result.observed.label), label: C.headline.label },
		{ value: pct(result.observed.start), label: C.headline.start },
	] : []);

	const positionRows = $derived(result ? hapaxPositionRows(result).map((r) => ({
		...r,
		controlName: r.controlKind === 'shuffle' ? C.position.controlShuffle : C.position.controlBaseline,
		band: r.lo == null ? `≤ ${pct(r.hi)}` : `${nf(r.lo * 100)}–${nf(r.hi * 100)} %`,
	})) : []);

	const formRows = $derived(result ? hapaxFormRows(result) : []);

	const bandRows = $derived(positionRows.map((r) => ({
		label: C.position.rows[r.key], n: r.n, share: r.share, control: r.control, lo: r.lo, hi: r.hi, verdict: r.verdict,
	})));

	const dotRows = $derived(formRows.map((r) => ({
		label: C.form.rows[r.key],
		emphasis: true,
		points: [{ entity: 'hapax', value: r.hapax }, { entity: 'other', value: r.other }],
	})));
	const dotEntities = $derived({
		hapax: { label: C.chart.form.hapax, color: CORPUS_COLORS.voynich },
		other: { label: C.chart.form.other, color: CORPUS_COLORS.control },
	});

	// A few label hapaxes as a specimen; the full set is in the gallery tab.
	const SPECIMEN = 10;
	const specimen = $derived(rows.filter((r) => r.register === 'label').slice(0, SPECIMEN));

	const verdictText = $derived.by(() => {
		if (!result) return '';
		const { verdict, startsNote } = hapaxVerdictParts(result);
		return C.verdict[verdict] + (startsNote ? ` ${C.verdict[startsNote]}` : '');
	});

	// ── Table of all hapaxes ─────────────────────────────────────────────────
	const PAGE = 100;
	let register = $state('all');
	let startOnly = $state(false);
	let lexiconOnly = $state(false);
	let query = $state('');
	let limit = $state(PAGE);

	const lexiconSet = new Set(LEXICON.map((e) => e.eva));

	const filtered = $derived.by(() => {
		const q = query.trim().toLowerCase();
		return rows.filter((r) =>
			(register === 'all' || r.register === register)
			&& (!startOnly || r.start)
			&& (!lexiconOnly || lexiconSet.has(r.eva))
			&& (!q || r.eva.includes(q)));
	});
	const visible = $derived(filtered.slice(0, limit));

	// A filter change starts again at the first page.
	$effect(() => {
		void [register, startOnly, lexiconOnly, query];
		limit = PAGE;
	});

	/** @param {{ register: string, start: boolean }} r */
	const classOf = (r) => (r.register === 'label' || r.start ? 'name' : r.register === 'text' ? 'variant' : null);
</script>

<Section id="hapax">
	<h2>{C.title}</h2>
	<p>{C.intro}</p>

	{#if !result}
		<p class="hx-note" role="status">{C.computing}</p>
	{:else}
		<StatGrid items={headline} columns={4} small tone="light" />
		<p class="hx-note">{C.note(result.params.seed, result.params.shuffles)}</p>

		<Tabs tabs={TABS} bind:active={activeTab} ariaLabel={C.title} idPrefix="hapax" />

		<TabPanel id="test" active={activeTab} idPrefix="hapax">
			<ProtocolVerdict level="warn" detached>
				<strong>{C.verdict.title}:</strong> {verdictText}
			</ProtocolVerdict>
			<p class="hx-note">{C.classes}</p>

			{#if specimen.length}
				<div class="hx-specimen">
					<h3>{C.specimen.title}</h3>
					<ul class="hx-specimen-list">
						{#each specimen as r (r.folio + '/' + r.locus + '/' + r.eva)}
							<li><VoynichWord eva={r.eva} size="lg" showEva /></li>
						{/each}
					</ul>
					<Button variant="outline" size="xs" onclick={() => { activeTab = 'names'; }}>{C.specimen.all}</Button>
				</div>
			{/if}

			<h3>{C.position.title}</h3>
			<HapaxBands
				rows={bandRows}
				legend={{ above: C.chart.position.above, within: C.chart.position.within, band: C.chart.position.band, control: C.chart.position.control }}
				axisLabel={C.chart.position.axis}
				ariaLabel={C.chart.position.aria}
			/>
			<div class="table-wrap">
				<table class="dt">
					<thead>
						<tr>{#each C.position.columns as col (col)}<th>{col}</th>{/each}</tr>
					</thead>
					<tbody>
						{#each positionRows as r (r.key)}
							<tr>
								<td>{C.position.rows[r.key]}</td>
								<td class="hx-n">{r.n.toLocaleString(locale)}</td>
								<td class="hx-n"><strong>{pct(r.share)}</strong></td>
								<td class="hx-n" title={r.controlName}>{pct(r.control)}</td>
								<td class="hx-n">{r.band}</td>
								<td><span class="hx-verdict hx-verdict--{r.verdict}">{C.position.verdicts[r.verdict]}</span></td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
			<p class="hx-note">{C.position.note}</p>

			<h3>{C.form.title}</h3>
			<p>{C.form.intro(result.params.frequent, result.params.cap)}</p>
			<DotPlot
				rows={dotRows}
				entities={dotEntities}
				connect
				domain={[1, 2.5]}
				step={0.25}
				digits={2}
				axisLabel={C.chart.form.axis}
				ariaLabel={C.chart.form.aria}
			/>
			<div class="table-wrap">
				<table class="dt">
					<thead>
						<tr>{#each C.form.columns as col (col)}<th>{col}</th>{/each}</tr>
					</thead>
					<tbody>
						{#each formRows as r (r.key)}
							<tr>
								<td>{C.form.rows[r.key]}</td>
								<td class="hx-n">{nf(r.hapax, 2)}</td>
								<td class="hx-n">{nf(r.other, 2)}</td>
								<td class="hx-n"><strong>{nf(r.hapax - r.other, 2)}</strong></td>
								<td class="hx-n">{r.n.toLocaleString(locale)}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
			<p class="hx-note">{C.form.note}</p>
		</TabPanel>

		<TabPanel id="names" active={activeTab} idPrefix="hapax">
			<HapaxNames {rows} lexicon={lexiconSet} text={C.names} />
		</TabPanel>

		<TabPanel id="list" active={activeTab} idPrefix="hapax">
			<div class="hx-filters">
				<span class="lbl-xs">{C.list.registerLabel}</span>
				{#each ['all', 'label', 'text', 'other'] as key (key)}
					<Button variant="outline" size="xs" active={register === key} activeVariant="soft" aria-pressed={register === key}
						onclick={() => { register = key; }}>{C.list.registers[/** @type {'all'|'label'|'text'|'other'} */ (key)]}</Button>
				{/each}
				<span class="lbl-xs">{C.list.startLabel}</span>
				<Button variant="outline" size="xs" active={!startOnly} activeVariant="soft" aria-pressed={!startOnly}
					onclick={() => { startOnly = false; }}>{C.list.starts.all}</Button>
				<Button variant="outline" size="xs" active={startOnly} activeVariant="soft" aria-pressed={startOnly}
					onclick={() => { startOnly = true; }}>{C.list.starts.start}</Button>
				<Button variant="outline" size="xs" active={lexiconOnly} activeVariant="soft" aria-pressed={lexiconOnly}
					onclick={() => { lexiconOnly = !lexiconOnly; }}>{C.list.lexiconOnly}</Button>
				<input class="wc-input hx-search" type="search" bind:value={query} placeholder={C.list.search} aria-label={C.list.searchLabel} />
			</div>
			<p class="hx-note">{C.list.count(visible.length, filtered.length)}</p>

			{#if !filtered.length}
				<p class="hx-note">{C.list.empty}</p>
			{:else}
				<div class="table-wrap">
					<table class="dt">
						<thead>
							<tr>
								<th>{C.list.columns.eva}</th>
								<th>{C.list.columns.folio}</th>
								<th>{C.list.columns.locus}</th>
								<th>{C.list.columns.register}</th>
								<th>{C.list.columns.position}</th>
								<th>{C.list.columns.length}</th>
								<th>{C.list.columns.nearest}</th>
								<th>{C.list.columns.lexicon}</th>
								<th>{C.list.columns.cls}</th>
							</tr>
						</thead>
						<tbody>
							{#each visible as r (r.folio + '/' + r.locus + '/' + r.eva)}
								{@const near = nearestOfHapax(r.eva)}
								{@const cls = classOf(r)}
								<tr>
									<td><VoynichWord eva={r.eva} size="md" showEva /></td>
									<td><a href={link('/folio/' + folioSlug(r.folio))}>{r.folio}</a></td>
									<td class="hx-n">{r.locus}</td>
									<td>{C.list.registerNames[r.register]}</td>
									<td>{r.start ? C.list.positionNames.start : C.list.positionNames.other}</td>
									<td class="hx-n">{r.length}</td>
									<td class="hx-n">{#if near.eva}<VoynichWord eva={near.eva} size="sm" showEva /> ({near.distance}){:else}{C.list.atLeast(near.distance)}{/if}</td>
									<td>{#if lexiconSet.has(r.eva)}<Chip variant="gold" title={C.list.inLexicon}>✓</Chip>{/if}</td>
									<td>{#if cls}<Chip variant={cls === 'name' ? 'blue' : 'default'}>{C.list.classNames[cls]}</Chip>{/if}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
				{#if visible.length < filtered.length}
					<div class="hx-more">
						<Button variant="outline" size="sm" onclick={() => { limit += PAGE; }}>{C.list.more}</Button>
					</div>
				{/if}
			{/if}
		</TabPanel>
	{/if}

	<p class="hx-note">{tt('font.credit')}</p>
</Section>

<style>
	.hx-note {
		margin: .6rem 0 1rem;
		font-size: var(--text-xs);
		color: var(--ink-f);
	}

	.hx-n {
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		white-space: nowrap;
	}

	.hx-verdict {
		font-size: var(--text-xs);
		color: var(--gold);

		&.hx-verdict--above, &.hx-verdict--below { color: var(--green); }
		&.hx-verdict--reference { color: var(--ink-f); }
	}

	.hx-specimen {
		margin: 0 0 1.5rem;
		padding: .2rem 1rem 1rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		background: var(--glass-md);
	}

	.hx-specimen-list {
		display: flex;
		flex-wrap: wrap;
		gap: .6rem 1.6rem;
		margin: 0 0 .9rem;
		padding: 0;
		list-style: none;
	}

	.hx-filters {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: .5rem .6rem;
		margin: 1rem 0 .4rem;
	}

	.hx-search {
		width: 10rem;
		margin-left: auto;

		@media (max-width: 620px) { width: 100%; margin-left: 0; }
	}

	.hx-more {
		display: flex;
		justify-content: center;
		margin: 1rem 0;
	}
</style>

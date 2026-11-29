<script>
	import Tabs from '$lib/components/Tabs.svelte';
	import TabPanel from '$lib/components/TabPanel.svelte';
	import StaticReferenceSection from './StaticReferenceSection.svelte';
	import { slotGrammarContent } from './slot-grammar.content.js';
	import { GLYPH_POSITIONS, MI_STRATA, RESTRICTIVENESS, SOURCE_KEYS } from './slot-grammar.data.js';
	import PositionBars from './PositionBars.svelte';
	import DotPlot from './DotPlot.svelte';
	import { CORPUS_COLORS, formatFigure } from './validation.data.js';
	import { getLocale } from '$lib/i18n/locale.svelte.js';

	const locale = $derived(getLocale());
	const C = $derived(slotGrammarContent(locale));
	/** @param {number} value @param {number} digits */
	const fmt = (value, digits) => formatFigure(value, locale, digits);

	const TABS = $derived([
		{ id: 'glyph', label: C.tabs.glyph },
		{ id: 'word', label: C.tabs.word },
		{ id: 'restr', label: C.tabs.restr },
	]);
	let activeTab = $state('glyph');

	const POSITION_ROWS = $derived(GLYPH_POSITIONS.map((r) => ({
		label: r.glyph,
		shares: [r.ini, r.med, r.fin],
		meta: fmt(r.kl, 3),
		badge: r.single,
	})));

	const CORPORA = $derived(Object.fromEntries(Object.entries(C.miChart.corpora).map(([key, label]) => [key, { label, color: CORPUS_COLORS[key] }])));

	/** @param {(typeof MI_STRATA)[number]} r */
	const lengthLabel = (r) => (r.pooled ? C.miStrata.pooled : r.length);

	const MI_ROWS = $derived(MI_STRATA.map((r) => ({
		label: r.pooled ? lengthLabel(r) : `${C.miStrata.columns[0]} ${r.length}`,
		emphasis: r.pooled,
		points: [
			{ entity: 'voynich', value: r.voynFull },
			{ entity: 'mishnah', value: r.mishFull },
			{ entity: 'wlc', value: r.wlcFull },
		],
	})));
</script>

<StaticReferenceSection
	id="slot-grammar"
	title={C.title}
	intro={C.intro}
	headline={C.headline}
	methodNote={C.methodNote}
	downloadHref="/downloads/slot-validation.zip"
	reproduction={C.reproduction}
	sourceKeys={SOURCE_KEYS}
>
	<Tabs tabs={TABS} bind:active={activeTab} ariaLabel={C.title} idPrefix="sg" />

	<TabPanel id="glyph" active={activeTab} idPrefix="sg">
		<h3>{C.glyphPositions.title}</h3>
		<PositionBars
			rows={POSITION_ROWS}
			positions={C.positionChart.positions}
			metaLabel={C.positionChart.metaLabel}
			ariaLabel={C.positionChart.aria}
		/>
		<div class="table-wrap">
			<table class="dt ref-table">
				<thead>
					<tr>{#each C.glyphPositions.columns as col (col)}<th>{col}</th>{/each}</tr>
				</thead>
				<tbody>
					{#each GLYPH_POSITIONS as r (r.glyph)}
						<tr class:sg-single={r.single}>
							<td><code>{r.glyph}</code>{#if r.single}<span class="sg-single-badge">{r.single}</span>{/if}</td>
							<td>{r.group}</td>
							<td class="ref-td-n">{fmt(r.n, 0)}</td>
							<td class="ref-td-n">{fmt(r.ini, 1)}</td>
							<td class="ref-td-n">{fmt(r.med, 1)}</td>
							<td class="ref-td-n">{fmt(r.fin, 1)}</td>
							<td class="ref-td-n"><strong>{fmt(r.kl, 3)}</strong></td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<p class="ref-note">{C.glyphPositions.note}</p>
	</TabPanel>

	<TabPanel id="word" active={activeTab} idPrefix="sg">
		<h3>{C.miStrata.title}</h3>
		<DotPlot rows={MI_ROWS} entities={CORPORA} step={0.1} axisLabel={C.miChart.axis} ariaLabel={C.miChart.aria} />
		<div class="table-wrap">
			<table class="dt ref-table">
				<thead>
					<tr>{#each C.miStrata.columns as col (col)}<th>{col}</th>{/each}</tr>
				</thead>
				<tbody>
					{#each MI_STRATA as r (r.length)}
						<tr class:sg-pooled={r.pooled}>
							<td>{lengthLabel(r)}</td>
							<td class="ref-td-n">{fmt(r.voynFull, 3)}</td>
							<td class="ref-td-n">{fmt(r.voynRoot, 3)}</td>
							<td class="ref-td-n">{fmt(r.mishFull, 3)}</td>
							<td class="ref-td-n">{fmt(r.mishRoot, 3)}</td>
							<td class="ref-td-n">{fmt(r.wlcFull, 3)}</td>
							<td class="ref-td-n">{fmt(r.wlcRoot, 3)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<p class="ref-note">{C.miStrata.note}</p>
	</TabPanel>

	<TabPanel id="restr" active={activeTab} idPrefix="sg">
		<h3>{C.restrictiveness.title}</h3>
		<div class="table-wrap">
			<table class="dt ref-table">
				<thead>
					<tr>{#each C.restrictiveness.columns as col (col)}<th>{col}</th>{/each}</tr>
				</thead>
				<tbody>
					{#each RESTRICTIVENESS as r (r.label.en)}
						<tr class:sg-voynich={r.highlight === 'voynich'} class:sg-ref={r.highlight === 'ref'}>
							<td>{r.label[locale]}</td>
							<td class="ref-td-n">{fmt(r.n, 0)}</td>
							<td class="ref-td-n">{fmt(r.cov, 1)}</td>
							<td class="ref-td-n"><strong>{fmt(r.restr, 1)}</strong></td>
							<td class="ref-td-n">{fmt(r.ratio, 2)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<p class="ref-note">{C.restrictiveness.note}</p>
	</TabPanel>
</StaticReferenceSection>

<style>
	.sg-single td   { background: color-mix(in srgb, var(--gold) 6%, transparent); }
	.sg-pooled td   { background: color-mix(in srgb, var(--ink-f) 5%, transparent); }
	.sg-voynich td  { background: color-mix(in srgb, var(--gold) 6%, transparent); }
	.sg-ref td      { background: color-mix(in srgb, var(--green) 5%, transparent); }

	.sg-single-badge {
		font-family: var(--font-smallcaps);
		font-size: .6rem;
		letter-spacing: .04em;
		color: var(--ink-f);
		margin-left: .4rem;
	}
</style>

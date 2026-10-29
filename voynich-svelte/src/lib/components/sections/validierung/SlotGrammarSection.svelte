<script>
	import Tabs from '$lib/components/Tabs.svelte';
	import TabPanel from '$lib/components/TabPanel.svelte';
	import StaticReferenceSection from './StaticReferenceSection.svelte';
	import { SLOT_GRAMMAR_CONTENT as C } from './slot-grammar.content.js';
	import { GLYPH_POSITIONS, MI_STRATA, RESTRICTIVENESS, SOURCE_KEYS } from './slot-grammar.data.js';
	import PositionBars from './PositionBars.svelte';
	import DotPlot from './DotPlot.svelte';
	import { CORPUS_COLORS, parseFigure } from './validation.data.js';

	const TABS = [
		{ id: 'glyph', label: C.tabs.glyph },
		{ id: 'word', label: C.tabs.word },
		{ id: 'restr', label: C.tabs.restr },
	];
	let activeTab = $state('glyph');

	const POSITION_ROWS = GLYPH_POSITIONS.map((r) => ({
		label: r.glyph,
		shares: [r.ini, r.med, r.fin].map(parseFigure),
		meta: r.kl,
		badge: r.single,
	}));

	const CORPORA = Object.fromEntries(Object.entries(C.miChart.corpora).map(([key, label]) => [key, { label, color: CORPUS_COLORS[key] }]));

	const MI_ROWS = MI_STRATA.map((r) => ({
		label: r.pooled ? r.length : `${C.miStrata.columns[0]} ${r.length}`,
		emphasis: r.pooled,
		points: [
			{ entity: 'voynich', value: parseFigure(r.voynFull) },
			{ entity: 'mishnah', value: parseFigure(r.mishFull) },
			{ entity: 'wlc', value: parseFigure(r.wlcFull) },
		],
	}));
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
							<td class="ref-td-n">{r.n}</td>
							<td class="ref-td-n">{r.ini}</td>
							<td class="ref-td-n">{r.med}</td>
							<td class="ref-td-n">{r.fin}</td>
							<td class="ref-td-n"><strong>{r.kl}</strong></td>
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
							<td>{r.length}</td>
							<td class="ref-td-n">{r.voynFull}</td>
							<td class="ref-td-n">{r.voynRoot}</td>
							<td class="ref-td-n">{r.mishFull}</td>
							<td class="ref-td-n">{r.mishRoot}</td>
							<td class="ref-td-n">{r.wlcFull}</td>
							<td class="ref-td-n">{r.wlcRoot}</td>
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
					{#each RESTRICTIVENESS as r (r.label)}
						<tr class:sg-voynich={r.highlight === 'voynich'} class:sg-ref={r.highlight === 'ref'}>
							<td>{r.label}</td>
							<td class="ref-td-n">{r.n}</td>
							<td class="ref-td-n">{r.cov}</td>
							<td class="ref-td-n"><strong>{r.restr}</strong></td>
							<td class="ref-td-n">{r.ratio}</td>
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

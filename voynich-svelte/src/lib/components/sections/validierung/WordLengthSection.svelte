<script>
	import Tabs from '$lib/components/Tabs.svelte';
	import TabPanel from '$lib/components/TabPanel.svelte';
	import StaticReferenceSection from './StaticReferenceSection.svelte';
	import DotPlot from './DotPlot.svelte';
	import LineChart from './LineChart.svelte';
	import { CORPUS_COLORS, parseFigure } from './validation.data.js';
	import { WORD_LENGTH_CONTENT as C } from './word-length.content.js';
	import {
		DIST_STATS,
		WINDOW_CONCENTRATION,
		LENGTH_HISTOGRAM,
		BINOMIAL_FIT,
		AFFIX_DEPTH,
		SOURCE_KEYS,
	} from './word-length.data.js';

	const TABS = [
		{ id: 'dist', label: C.tabs.dist },
		{ id: 'window', label: C.tabs.window },
		{ id: 'hist', label: C.tabs.hist },
		{ id: 'binom', label: C.tabs.binom },
		{ id: 'affix', label: C.tabs.affix },
	];
	let activeTab = $state('dist');

	const CORPORA = Object.fromEntries(Object.entries(C.corpora).map(([key, label]) => [key, { label, color: CORPUS_COLORS[key] }]));

	const CV_ROWS = DIST_STATS.filter((r) => r.chart !== false).map((r) => ({
		label: r.label,
		emphasis: r.highlight === 'voynich',
		points: [{ entity: r.corpus, value: parseFigure(r.cv) }],
	}));

	// EVA glyph counts are a different unit than letters: same corpus colour, dashed.
	const HIST_SERIES = LENGTH_HISTOGRAM.columns.map((label, i) => ({
		key: label,
		label,
		color: CORPUS_COLORS[LENGTH_HISTOGRAM.series[i].corpus],
		dash: LENGTH_HISTOGRAM.series[i].glyphs ? '6 4' : '',
		values: LENGTH_HISTOGRAM.rows.map((r) => parseFigure(r.values[i])),
	}));
</script>

<StaticReferenceSection
	id="word-length"
	title={C.title}
	intro={C.intro}
	headline={C.headline}
	methodNote={C.methodNote}
	downloadHref="/downloads/word-length-validation.zip"
	reproduction={C.reproduction}
	sourceKeys={SOURCE_KEYS}
>
	<p class="wl-corpus-note">{C.corpusNote}</p>

	<Tabs tabs={TABS} bind:active={activeTab} ariaLabel={C.title} idPrefix="wl" />

	<TabPanel id="dist" active={activeTab} idPrefix="wl">
		<h3>{C.distStats.title}</h3>
		<DotPlot rows={CV_ROWS} entities={CORPORA} step={0.05} axisLabel={C.cvChart.axis} ariaLabel={C.cvChart.aria} />
		<div class="table-wrap">
			<table class="dt ref-table">
				<thead>
					<tr>{#each C.distStats.columns as col (col)}<th>{col}</th>{/each}</tr>
				</thead>
				<tbody>
					{#each DIST_STATS as r (r.label)}
						<tr class:wl-ref={r.highlight === 'ref'} class:wl-control={r.highlight === 'control'} class:wl-voynich={r.highlight === 'voynich'}>
							<td>{r.label}</td>
							<td class="ref-td-n">{r.n}</td>
							<td class="ref-td-n">{r.mean}</td>
							<td class="ref-td-n">{r.sd}</td>
							<td class="ref-td-n"><strong>{r.cv}</strong></td>
							<td class="ref-td-n">{r.qcd}</td>
							<td class="ref-td-n">{r.skew}</td>
							<td class="ref-td-n">{r.kurt}</td>
							<td class="ref-td-n">{r.h}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<p class="ref-note">{C.distStats.note}</p>
	</TabPanel>

	<TabPanel id="window" active={activeTab} idPrefix="wl">
		<h3>{C.windowConcentration.title}</h3>
		<div class="table-wrap">
			<table class="dt ref-table">
				<thead>
					<tr>{#each C.windowConcentration.columns as col (col)}<th>{col}</th>{/each}</tr>
				</thead>
				<tbody>
					{#each WINDOW_CONCENTRATION as r (r.label)}
						<tr class:wl-ref={r.highlight === 'ref'} class:wl-control={r.highlight === 'control'}>
							<td>{r.label}</td>
							<td class="ref-td-n">{r.best3}</td>
							<td class="ref-td-n">{r.best5}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<p class="ref-note">{C.windowConcentration.note}</p>
	</TabPanel>

	<TabPanel id="hist" active={activeTab} idPrefix="wl">
		<h3>{C.histogram.title}</h3>
		<LineChart
			categories={LENGTH_HISTOGRAM.rows.map((r) => r.length)}
			series={HIST_SERIES}
			xLabel={C.histChart.xLabel}
			yLabel={C.histChart.yLabel}
			unit="%"
			ariaLabel={C.histChart.aria}
		/>
		<div class="table-wrap">
			<table class="dt ref-table">
				<thead>
					<tr>
						<th>{C.histogram.firstColumn}</th>
						{#each LENGTH_HISTOGRAM.columns as col (col)}<th>{col}</th>{/each}
					</tr>
				</thead>
				<tbody>
					{#each LENGTH_HISTOGRAM.rows as r (r.length)}
						<tr>
							<td>{r.length}</td>
							{#each r.values as v, i (i)}<td class="ref-td-n">{v}</td>{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<p class="ref-note">{C.histogram.note}</p>
	</TabPanel>

	<TabPanel id="binom" active={activeTab} idPrefix="wl">
		<h3>{C.binomialFit.title}</h3>
		<div class="table-wrap">
			<table class="dt ref-table">
				<thead>
					<tr>{#each C.binomialFit.columns as col (col)}<th>{col}</th>{/each}</tr>
				</thead>
				<tbody>
					{#each BINOMIAL_FIT as r (r.label)}
						<tr class:wl-ref={r.highlight === 'ref'}>
							<td>{r.label}</td>
							<td class="ref-td-n">{r.fit}</td>
							<td class="ref-td-n">{r.tvd}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<p class="ref-note">{C.binomialFit.note}</p>
	</TabPanel>

	<TabPanel id="affix" active={activeTab} idPrefix="wl">
		<h3>{C.affixDepth.title}</h3>
		<div class="table-wrap">
			<table class="dt ref-table">
				<thead>
					<tr>
						<th>{C.affixDepth.firstColumn}</th>
						{#each AFFIX_DEPTH.columns as col (col)}<th>{col}</th>{/each}
					</tr>
				</thead>
				<tbody>
					{#each AFFIX_DEPTH.rows as r (r.label)}
						<tr>
							<td>{r.label}</td>
							{#each r.values as v, i (i)}<td class="ref-td-n">{v}</td>{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<p class="ref-note">{C.affixDepth.note}</p>
	</TabPanel>

	<h3>{C.remaining.title}</h3>
	<ul class="wl-remaining">
		{#each C.remaining.items as item (item)}
			<li>{item}</li>
		{/each}
	</ul>
</StaticReferenceSection>

<style>
	.wl-corpus-note {
		font-size: var(--text-xs);
		font-style: italic;
		color: var(--ink-l);
		margin-bottom: 1.2rem;
	}

	.wl-ref td      { background: color-mix(in srgb, var(--green) 5%, transparent); }
	.wl-control td  { background: color-mix(in srgb, var(--ink-f) 5%, transparent); }
	.wl-voynich td  { background: color-mix(in srgb, var(--gold) 6%, transparent); }

	.wl-remaining {
		font-size: var(--text-xs);
		color: var(--ink);
		margin: 0 0 1.2rem;
		padding-left: 1.2rem;

		& li { margin-bottom: .3rem; }
	}
</style>

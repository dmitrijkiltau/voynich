<script>
	import Tabs from '$lib/components/Tabs.svelte';
	import TabPanel from '$lib/components/TabPanel.svelte';
	import StaticReferenceSection from './StaticReferenceSection.svelte';
	import DotPlot from './DotPlot.svelte';
	import LineChart from './LineChart.svelte';
	import { CORPUS_COLORS, formatFigure } from './validation.data.js';
	import { getLocale } from '$lib/i18n/locale.svelte.js';
	import { wordLengthContent } from './word-length.content.js';
	import {
		DIST_STATS,
		WINDOW_CONCENTRATION,
		LENGTH_HISTOGRAM,
		BINOMIAL_FIT,
		SOURCE_KEYS,
	} from './word-length.data.js';

	const locale = $derived(getLocale());
	const C = $derived(wordLengthContent(locale));
	/** @param {number | null} value @param {number} digits @param {boolean} [signed] */
	const fmt = (value, digits, signed) => formatFigure(value, locale, digits, signed);
	/** @param {{ from: number, to: number, share: number }} w */
	const windowText = (w) => `${w.from}–${w.to}: ${fmt(w.share, 2)} %`;
	/** @param {{ n: number, p: number, shift: number }} f */
	const fitText = (f) => `Binomial(${f.n}; ${fmt(f.p, 3)})${f.shift ? ` + ${f.shift}` : ''}`;

	const TABS = $derived([
		{ id: 'dist', label: C.tabs.dist },
		{ id: 'window', label: C.tabs.window },
		{ id: 'hist', label: C.tabs.hist },
		{ id: 'binom', label: C.tabs.binom },
	]);
	let activeTab = $state('dist');

	const CORPORA = $derived(Object.fromEntries(Object.entries(C.corpora).map(([key, label]) => [key, { label, color: CORPUS_COLORS[key] }])));

	const CV_ROWS = $derived(DIST_STATS.filter((r) => r.chart !== false).map((r) => ({
		label: r.label[locale],
		emphasis: r.highlight === 'voynich',
		points: [{ entity: r.corpus, value: r.cv }],
	})));

	// EVA glyph counts are a different unit than letters: same corpus colour, dashed.
	const HIST_SERIES = $derived(LENGTH_HISTOGRAM.columns.map((column, i) => ({
		key: column.en,
		label: column[locale],
		color: CORPUS_COLORS[LENGTH_HISTOGRAM.series[i].corpus],
		dash: LENGTH_HISTOGRAM.series[i].glyphs ? '6 4' : '',
		values: LENGTH_HISTOGRAM.rows.map((r) => r.values[i]),
	})));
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
					{#each DIST_STATS as r (r.label.en)}
						<tr class:wl-ref={r.highlight === 'ref'} class:wl-control={r.highlight === 'control'} class:wl-voynich={r.highlight === 'voynich'}>
							<td>{r.label[locale]}</td>
							<td class="ref-td-n">{fmt(r.n, 0)}</td>
							<td class="ref-td-n">{fmt(r.mean, 2)}</td>
							<td class="ref-td-n">{fmt(r.sd, 2)}</td>
							<td class="ref-td-n"><strong>{fmt(r.cv, 3)}</strong></td>
							<td class="ref-td-n">{fmt(r.qcd, 3)}</td>
							<td class="ref-td-n">{fmt(r.skew, 3, true)}</td>
							<td class="ref-td-n">{fmt(r.kurt, 3, true)}</td>
							<td class="ref-td-n">{fmt(r.h, 3)}</td>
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
					{#each WINDOW_CONCENTRATION as r (r.label.en)}
						<tr class:wl-ref={r.highlight === 'ref'} class:wl-control={r.highlight === 'control'}>
							<td>{r.label[locale]}</td>
							<td class="ref-td-n">{windowText(r.best3)}</td>
							<td class="ref-td-n">{windowText(r.best5)}</td>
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
						{#each LENGTH_HISTOGRAM.columns as col (col.en)}<th>{col[locale]}</th>{/each}
					</tr>
				</thead>
				<tbody>
					{#each LENGTH_HISTOGRAM.rows as r (r.length)}
						<tr>
							<td>{r.length}</td>
							{#each r.values as v, i (i)}<td class="ref-td-n">{fmt(v, 2)}</td>{/each}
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
					{#each BINOMIAL_FIT as r (r.label.en)}
						<tr class:wl-ref={r.highlight === 'ref'}>
							<td>{r.label[locale]}</td>
							<td class="ref-td-n">{fitText(r.fit)}</td>
							<td class="ref-td-n">{fmt(r.tvd, 4)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<p class="ref-note">{C.binomialFit.note}</p>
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

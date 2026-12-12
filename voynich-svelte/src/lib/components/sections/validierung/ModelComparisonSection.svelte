<script>
	import Section from '$lib/components/Section.svelte';
	import StatGrid from '$lib/components/StatGrid.svelte';
	import DotPlot from './DotPlot.svelte';
	import MethodDisclosure from './MethodDisclosure.svelte';
	import TestFigures from './TestFigures.svelte';
	import { ENTITY_COLORS, metricFigure } from './test-figures.utils.js';
	import { getLocale, link } from '$lib/i18n/locale.svelte.js';
	import { modelComparisonContent } from './model-comparison.content.js';
	import {
		FAMILIES, METRICS, MODELS, READING_TESTS, READING_TEXTS, TEST_REGISTER, closestModel,
	} from './model-comparison.data.js';

	/** @typedef {import('./model-comparison.data.js').MetricId} MetricId */

	const locale = $derived(getLocale());
	const C = $derived(modelComparisonContent(locale));

	/** @param {number | null} x @param {number} digits */
	const fmt = (x, digits) =>
		x == null ? '–' : x.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });

	const VOYNICH = MODELS[0];
	const CIPHERS = MODELS.filter((m) => m.family === 'cipher');

	/** Value range of the cipher models on one metric, formatted. @param {MetricId} metric @param {number} digits */
	function cipherRange(metric, digits) {
		const values = CIPHERS.map((m) => /** @type {number} */ (m.values[metric]));
		return `${fmt(Math.min(...values), digits)}–${fmt(Math.max(...values), digits)}`;
	}

	const headline = $derived([
		{ value: String(MODELS.length - 1), label: C.headline.models },
		{ value: String(TEST_REGISTER.length), label: C.headline.tests },
		C.headline.hapax(fmt(VOYNICH.values.hapax, 3), cipherRange('hapax', 2)),
		C.headline.alpha(fmt(VOYNICH.values.alpha, 2), cipherRange('alpha', 2)),
	]);

	/** Id of the closest model per metric. */
	const CLOSEST = Object.fromEntries(METRICS.map((m) => [m.id, closestModel(m.id)?.id]));

	const GROUPS = FAMILIES.map((family) => ({ family, rows: MODELS.filter((m) => m.family === family) }));

	/** Tick distance per statistic. @type {Record<MetricId, number>} */
	const STEPS = { h1: 0.25, h2: 0.5, posMI: 0.1, alpha: 0.2, hapax: 0.1, meanLen: 1 };
	const FIGURES = METRICS.map((m) => ({ metric: m.id, figure: metricFigure(m.id, STEPS[m.id], m.digits) }));

	const entities = $derived(Object.fromEntries(Object.entries(ENTITY_COLORS).map(([key, color]) => [key, { color, label: key }])));

	/** @param {import('./test-figures.utils.js').FigureData} figure */
	const plotRows = (figure) => figure.rows.map((row) => ({
		label: C.familiesShort[/** @type {keyof typeof C.familiesShort} */ (row.id)],
		emphasis: row.emphasis,
		points: row.points.map((p) => ({ ...p, name: C.models[/** @type {keyof typeof C.models} */ (p.name)] })),
	}));
</script>

<Section id="model-comparison">
	<h2>{C.title}</h2>
	<p>{C.intro}</p>

	<StatGrid columns={4} items={headline} small tone="light" />

	<h3>{C.statsTitle}</h3>
	<p class="ref-note">{C.statsFigureHint}</p>
	<div class="mc-figures">
		{#each FIGURES as { metric, figure } (metric)}
			<div>
				<h4 class="mc-figure-title">{C.metrics[metric]}</h4>
				<DotPlot
					rows={plotRows(figure)}
					{entities}
					step={figure.step}
					digits={figure.digits}
					marker={figure.marker}
					legend={false}
					axisLabel={C.metricTitles[metric]}
					ariaLabel="{C.statsTitle}: {C.metrics[metric]}"
				/>
			</div>
		{/each}
	</div>

	<ul class="mc-findings">
		{#each [C.findings.language, C.findings.mapping, C.findings.hapax] as finding (finding)}
			<li>{@html finding}</li>
		{/each}
	</ul>
	<p class="ref-note">{C.statsNote}</p>

	<MethodDisclosure label={C.valuesLabel}>
		<div class="table-wrap">
			<table class="dt ref-table">
				<caption class="ref-note mc-caption">{C.statsCaption}</caption>
				<thead>
					<tr>
						<th scope="col">{C.modelColumn}</th>
						{#each METRICS as metric (metric.id)}
							<th scope="col" title={C.metricTitles[metric.id]}>{C.metrics[metric.id]}</th>
						{/each}
					</tr>
				</thead>
				{#each GROUPS as group (group.family)}
					<tbody class="mc-family mc-family--{group.family}">
						{#if group.family !== 'manuscript'}
							<tr class="mc-family-row"><th scope="rowgroup" colspan={METRICS.length + 1}>{C.families[group.family]}</th></tr>
						{/if}
						{#each group.rows as row (row.id)}
							<tr>
								<th scope="row">{C.models[/** @type {keyof typeof C.models} */ (row.id)]}</th>
								{#each METRICS as metric (metric.id)}
									<td class="ref-td-n" class:mc-closest={CLOSEST[metric.id] === row.id}>{fmt(row.values[metric.id], metric.digits)}</td>
								{/each}
							</tr>
						{/each}
					</tbody>
				{/each}
			</table>
		</div>
	</MethodDisclosure>

	<h3>{C.readingTitle}</h3>
	<p>{C.readingIntro}</p>
	<TestFigures test="method-step1" />
	<TestFigures test="blind-coherence" />
	<p class="mc-reading-finding">{@html C.findings.readings}</p>
	<p class="ref-note">{C.readingNote}</p>

	<MethodDisclosure label={C.valuesLabel}>
		<div class="table-wrap">
			<table class="dt ref-table">
				<thead>
					<tr>
						<th scope="col">{C.readingColumn}</th>
						{#each READING_TEXTS as text (text)}
							<th scope="col" title={C.readingTextTitles[text]} class:mc-voynich-col={text === 'voynich'}>{C.readingTexts[text]}</th>
						{/each}
					</tr>
				</thead>
				<tbody>
					{#each READING_TESTS as test (test.id)}
						<tr>
							<th scope="row">{C.readingMetrics[test.id]}</th>
							{#each READING_TEXTS as text (text)}
								{@const v = test.values[text]}
								<td class="ref-td-n" class:mc-voynich-col={text === 'voynich'}>{v == null ? '–' : `${fmt(v, test.digits)}${test.unit ? ` ${test.unit}` : ''}`}</td>
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</MethodDisclosure>

	<h3>{C.registerTitle}</h3>
	<p>{C.registerIntro}</p>
	<p><a href={link('/validation?check=tests')}>{C.registerLink(TEST_REGISTER.length)}</a></p>

	<MethodDisclosure text={C.methodNote} />
</Section>

<style>
	.mc-figures {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr));
		gap: 0 2rem;
		--dp-cols: 8rem minmax(0, 1fr);
	}

	.mc-figure-title {
		margin: .8rem 0 .3rem;
		font-size: var(--text-sm);
	}

	.mc-reading-finding {
		font-size: var(--text-sm);
		line-height: 1.55;
	}

	.mc-findings {
		margin: .5rem 0 1rem;
		padding-left: 1.2rem;
		font-size: var(--text-sm);
		line-height: 1.55;

		& li + li { margin-top: .4rem; }
	}

	.mc-caption {
		caption-side: bottom;
		text-align: left;
	}

	.ref-table th[scope='row'] {
		font-family: inherit;
		font-size: var(--text-xs);
		letter-spacing: normal;
		text-transform: none;
		color: var(--ink);
		padding: .38rem .7rem;
		border-bottom: 1px solid var(--parch-dk);
	}

	/* .dt drops the cell border on a group's last row; the row header follows. */
	.ref-table tr:last-child > th[scope='row'] {
		border-bottom: none;
	}

	.mc-family-row th {
		padding-top: .8rem;
		background: var(--parch-d);
	}

	.mc-family--manuscript td,
	.mc-family--manuscript th[scope='row'],
	td.mc-voynich-col {
		background: color-mix(in srgb, var(--gold) 6%, transparent);
	}

	.mc-closest {
		font-weight: 700;
		color: var(--ink);
	}
</style>

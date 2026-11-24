<script>
	import Section from '$lib/components/Section.svelte';
	import StatGrid from '$lib/components/StatGrid.svelte';
	import { getLocale } from '$lib/i18n/locale.svelte.js';
	import { fmtDate } from '$lib/i18n/messages.js';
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
</script>

<Section id="model-comparison">
	<h2>{C.title}</h2>
	<p>{C.intro}</p>

	<StatGrid columns={4} items={headline} small tone="light" />

	<h3>{C.findingsTitle}</h3>
	<ul class="mc-findings">
		{#each C.findings as finding, i (i)}
			<li>{@html finding}</li>
		{/each}
	</ul>

	<h3>{C.statsTitle}</h3>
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
	<p class="ref-note">{C.statsNote}</p>

	<h3>{C.readingTitle}</h3>
	<p>{C.readingIntro}</p>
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
	<p class="ref-note">{C.readingNote}</p>

	<h3>{C.registerTitle}</h3>
	<p>{C.registerIntro}</p>
	<div class="table-wrap">
		<table class="dt mc-register">
			<thead>
				<tr>{#each C.registerColumns as col (col)}<th scope="col">{col}</th>{/each}</tr>
			</thead>
			<tbody>
				{#each TEST_REGISTER as test (test.id)}
					{@const T = C.tests[test.id]}
					<tr>
						<th scope="row">
							{T.title}
							<span class="mc-meta">
								{fmtDate(test.date, locale)}{#if test.preregistered} · {C.preregistered}{/if}
								{#if test.hash}<br /><span title={C.hashLabel}>{C.hashLabel} {#each [test.hash].flat() as hash, i (hash)}{#if i > 0} · {/if}<code>{hash}…</code>{/each}</span>{/if}
							</span>
						</th>
						<td>{T.question}</td>
						<td>{T.result}</td>
						<td><span class="mc-verdict mc-verdict--{test.verdict}">{C.verdicts[test.verdict]}</span></td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>

	<p class="ref-method">{C.methodNote}</p>
</Section>

<style>
	.mc-findings {
		margin: 0 0 1.5rem;
		padding-left: 1.2rem;
		font-size: var(--text-sm);
		line-height: 1.55;

		& li + li { margin-top: .4rem; }
	}

	.mc-caption {
		caption-side: bottom;
		text-align: left;
	}

	.ref-table th[scope='row'],
	.mc-register th[scope='row'] {
		font-family: inherit;
		font-size: var(--text-xs);
		letter-spacing: normal;
		text-transform: none;
		color: var(--ink);
		padding: .38rem .7rem;
		border-bottom: 1px solid var(--parch-dk);
	}

	/* .dt drops the cell border on a group's last row; the row header follows. */
	.ref-table tr:last-child > th[scope='row'],
	.mc-register tr:last-child > th[scope='row'] {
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

	.mc-register {
		& td { vertical-align: top; }
		& th[scope='row'] { vertical-align: top; min-width: 11rem; }
	}

	.mc-meta {
		display: block;
		margin-top: .2rem;
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		color: var(--ink-f);
	}

	.mc-verdict {
		white-space: nowrap;
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		font-weight: 700;

		&.mc-verdict--against { color: var(--red); }
		&.mc-verdict--undecided { color: var(--ink-f); }
	}
</style>

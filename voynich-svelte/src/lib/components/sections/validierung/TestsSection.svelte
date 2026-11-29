<script>
	import Section from '$lib/components/Section.svelte';
	import StatGrid from '$lib/components/StatGrid.svelte';
	import DotPlot from './DotPlot.svelte';
	import { getLocale } from '$lib/i18n/locale.svelte.js';
	import { fmtDate } from '$lib/i18n/messages.js';
	import { modelComparisonContent } from './model-comparison.content.js';
	import { PREREGISTERED_COUNT, TEST_REGISTER } from './model-comparison.data.js';
	import { testFiguresContent } from './test-figures.content.js';
	import { ENTITY_COLORS, testFigures } from './test-figures.utils.js';

	/** @typedef {import('./test-figures.utils.js').FigureData} FigureData */

	const locale = $derived(getLocale());
	const C = $derived(testFiguresContent(locale));
	/** Test prose and model labels are shared with the model comparison. */
	const M = $derived(modelComparisonContent(locale));

	const AGAINST_COUNT = TEST_REGISTER.filter((t) => t.verdict === 'against').length;

	const headline = $derived([
		{ value: String(TEST_REGISTER.length), label: C.headline.tests },
		{ value: String(PREREGISTERED_COUNT), label: C.headline.preregistered },
		{ value: String(AGAINST_COUNT), label: C.headline.against },
		{ value: String(TEST_REGISTER.length - AGAINST_COUNT), label: C.headline.undecided },
	]);

	/** @param {Record<string, string>} map @param {string} key */
	const lookup = (map, key) => (Object.hasOwn(map, key) ? map[key] : undefined);

	/** @param {string} id */
	const rowLabel = (id) => lookup(C.rows, id) ?? lookup(M.models, id) ?? lookup(M.readingTexts, id) ?? id;

	const entities = $derived(Object.fromEntries(Object.entries(ENTITY_COLORS).map(([key, color]) => [
		key, { color, label: lookup(C.entities, key) ?? key },
	])));

	const measures = $derived(Object.fromEntries(Object.entries(C.measures).map(([key, label]) => [
		key, { label, hollow: ['cutConfident', 'g3', 'outline'].includes(key) },
	])));

	/** @param {FigureData} figure */
	const plotRows = (figure) => figure.rows.map((row) => ({
		label: rowLabel(row.id),
		emphasis: row.emphasis,
		points: row.points.map((p) => ({ ...p, name: p.name && (lookup(C.names, p.name) ?? p.name) })),
	}));
</script>

<Section id="tests">
	<h2>{C.title}</h2>
	<p>{C.intro}</p>

	<StatGrid columns={4} items={headline} small tone="light" />

	<h3>{C.overviewTitle}</h3>
	<ol class="ts-overview">
		{#each TEST_REGISTER as test, i (test.id)}
			<li>
				<a class="ts-chip ts-chip--{test.verdict}" href="#test-{test.id}" title="{M.tests[test.id].title}: {M.verdicts[test.verdict]}">
					<span class="ts-chip-n">{i + 1}</span>
					<span class="ts-chip-title">{M.tests[test.id].title}</span>
				</a>
			</li>
		{/each}
	</ol>
	<p class="ref-note">{C.figureHint}</p>

	{#each TEST_REGISTER as test, i (test.id)}
		{@const T = M.tests[test.id]}
		<article class="ts-card ts-card--{test.verdict}" id="test-{test.id}">
			<header class="ts-head">
				<h3 class="ts-title"><span class="ts-n">{i + 1}</span> {T.title}</h3>
				<span class="ts-verdict ts-verdict--{test.verdict}">{M.verdicts[test.verdict]}</span>
			</header>
			<p class="ts-meta">
				{fmtDate(test.date, locale)}{#if test.preregistered} · {M.preregistered}{/if}
				{#if test.hash} · <span title={M.hashLabel}>{M.hashLabel} {#each [test.hash].flat() as hash, h (hash)}{#if h > 0} · {/if}<code>{hash}…</code>{/each}</span>{/if}
			</p>
			<p class="ts-question">{T.question}</p>
			<p class="ts-result">{T.result}</p>

			{#each testFigures(test.id) as figure (figure.id)}
				{@const F = C.figures[`${test.id}/${figure.id}`]}
				<h4 class="ts-figure-title">{F.title}</h4>
				<DotPlot
					rows={plotRows(figure)}
					{entities}
					{measures}
					domain={figure.domain}
					step={figure.step}
					digits={figure.digits}
					marker={figure.marker}
					axisLabel={F.axis}
					ariaLabel="{T.title}: {F.title}"
				/>
				{#if F.note}<p class="ref-note">{F.note}</p>{/if}
			{/each}

			{#if 'method' in T}
				<details class="ts-method">
					<summary class="disclosure">{C.methodLabel}</summary>
					<p>{T.method}</p>
				</details>
			{/if}
		</article>
	{/each}

	<p class="ref-method">{M.methodNote}</p>
</Section>

<style>
	.ts-overview {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
		gap: .35rem;
		margin: 0 0 .8rem;
		padding: 0;
		list-style: none;

		/* Opt out of the global prose-list marker and spacing (app.css `ul li`). */
		& > li {
			display: flex;
			margin: 0;

			&::before { content: none; }
		}
	}

	.ts-chip {
		display: flex;
		flex: 1;
		align-items: baseline;
		gap: .5rem;
		padding: .3rem .6rem;
		border: 1px solid var(--parch-dk);
		border-left: 4px solid var(--ink-f);
		border-radius: var(--radius-sm);
		font-size: var(--text-xs);
		line-height: 1.35;
		color: var(--ink-l);
		text-decoration: none;
		transition: background var(--t-fast);

		&:hover { background: var(--parch-d); }

		&:focus-visible {
			outline: 2px solid var(--gold);
			outline-offset: 1px;
		}

		&.ts-chip--against { border-left-color: var(--red); }
	}

	.ts-chip-n,
	.ts-n {
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		font-weight: 700;
		color: var(--ink-f);
	}

	.ts-card {
		scroll-margin-top: 5rem;
		margin-top: 1.5rem;
		padding: 1rem 1.2rem;
		border: 1px solid var(--parch-dk);
		border-left: 4px solid var(--ink-f);
		border-radius: var(--radius-md);

		&.ts-card--against { border-left-color: var(--red); }

		&:target { border-color: var(--gold); }

		@media (max-width: 480px) { padding-inline: .7rem; }

		@media print { break-inside: avoid; }
	}

	.ts-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: .3rem 1rem;
	}

	.ts-title {
		margin: 0;
	}

	.ts-verdict {
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		font-weight: 700;
		white-space: nowrap;
		color: var(--ink-f);

		&.ts-verdict--against { color: var(--red); }
	}

	.ts-meta {
		margin: .2rem 0 .6rem;
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		color: var(--ink-f);
	}

	.ts-question {
		margin-bottom: .5rem;
		font-size: var(--text-sm);
		color: var(--ink-f);
	}

	.ts-figure-title {
		margin: 1rem 0 .5rem;
		font-size: var(--text-sm);
	}

	.ts-result {
		margin-bottom: 0;
		font-size: var(--text-sm);
		line-height: 1.55;
	}

	.ts-method {
		margin-top: .7rem;
		padding-top: .7rem;
		border-top: 1px solid var(--parch-dk);
		font-size: var(--text-xs);
		color: var(--ink-f);

		& p { margin: .4rem 0 0; }
	}
</style>

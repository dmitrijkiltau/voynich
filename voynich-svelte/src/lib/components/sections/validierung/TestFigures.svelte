<script>
	import DotPlot from './DotPlot.svelte';
	import { getLocale } from '$lib/i18n/locale.svelte.js';
	import { modelComparisonContent } from './model-comparison.content.js';
	import { testFiguresContent } from './test-figures.content.js';
	import { ENTITY_COLORS, testFigures } from './test-figures.utils.js';

	/** @typedef {import('./test-figures.utils.js').FigureData} FigureData */

	/**
	 * The figures of one registered test, each with title and note.
	 * @type {{ test: import('./model-comparison.data.js').TestId }}
	 */
	let { test } = $props();

	const C = $derived(testFiguresContent(getLocale()));
	/** Test titles and model labels are shared with the model comparison. */
	const M = $derived(modelComparisonContent(getLocale()));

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

{#each testFigures(test) as figure (figure.id)}
	{@const F = C.figures[`${test}/${figure.id}`]}
	<h4 class="tf-title">{F.title}</h4>
	<DotPlot
		rows={plotRows(figure)}
		{entities}
		{measures}
		domain={figure.domain}
		step={figure.step}
		digits={figure.digits}
		marker={figure.marker}
		axisLabel={F.axis}
		ariaLabel="{M.tests[/** @type {keyof typeof M.tests} */ (test)].title}: {F.title}"
	/>
	{#if F.note}<p class="ref-note">{F.note}</p>{/if}
{/each}

<style>
	.tf-title {
		margin: 1rem 0 .5rem;
		font-size: var(--text-sm);
	}
</style>

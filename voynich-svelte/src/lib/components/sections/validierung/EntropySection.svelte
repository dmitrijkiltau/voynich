<script>
	import StaticReferenceSection from './StaticReferenceSection.svelte';
	import { entropyContent } from './entropy.content.js';
	import { ENTROPY_STATS, SOURCE_KEYS } from './entropy.data.js';
	import DotPlot from './DotPlot.svelte';
	import { CORPUS_COLORS, formatFigure } from './validation.data.js';
	import { getLocale } from '$lib/i18n/locale.svelte.js';

	const locale = $derived(getLocale());
	const C = $derived(entropyContent(locale));

	const CORPORA = $derived(Object.fromEntries(Object.entries(C.chart.corpora).map(([key, label]) => [key, { label, color: CORPUS_COLORS[key] }])));
	const MEASURES = $derived({ h1: { label: C.chart.measures.h1, hollow: true }, h2: { label: C.chart.measures.h2 } });

	const ROWS = $derived(ENTROPY_STATS.map((r) => ({
		label: r.label[locale],
		emphasis: r.highlight === 'voynich',
		points: [
			{ entity: r.corpus, measure: 'h1', value: r.h1 },
			{ entity: r.corpus, measure: 'h2', value: r.h2 },
		],
	})));
</script>

<StaticReferenceSection
	id="entropy"
	title={C.title}
	intro={C.intro}
	headline={C.headline}
	methodNote={C.methodNote}
	downloadHref="/downloads/entropy-validation.zip"
	reproduction={C.reproduction}
	sourceKeys={SOURCE_KEYS}
>
	<h3>{C.stats.title}</h3>
	<DotPlot rows={ROWS} entities={CORPORA} measures={MEASURES} connect step={0.5} axisLabel={C.chart.axis} ariaLabel={C.chart.aria} />
	<div class="table-wrap">
		<table class="dt ref-table">
			<thead>
				<tr>{#each C.stats.columns as col (col)}<th>{col}</th>{/each}</tr>
			</thead>
			<tbody>
				{#each ENTROPY_STATS as r (r.label.en)}
					<tr class:ent-ref={r.highlight === 'ref'} class:ent-control={r.highlight === 'control'} class:ent-cipher={r.highlight === 'cipher'} class:ent-voynich={r.highlight === 'voynich'}>
						<td>{r.label[locale]}</td>
						<td class="ref-td-n">{formatFigure(r.alphabet, locale)}</td>
						<td class="ref-td-n">{formatFigure(r.h1, locale, 3)}</td>
						<td class="ref-td-n"><strong>{formatFigure(r.h2, locale, 3)}</strong></td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<p class="ref-note">{C.stats.note}</p>
</StaticReferenceSection>

<style>
	.ent-ref td      { background: color-mix(in srgb, var(--green) 5%, transparent); }
	.ent-control td  { background: color-mix(in srgb, var(--ink-f) 5%, transparent); }
	.ent-voynich td  { background: color-mix(in srgb, var(--gold) 6%, transparent); }
	.ent-cipher td   { background: color-mix(in srgb, var(--chart-cipher) 7%, transparent); }
</style>

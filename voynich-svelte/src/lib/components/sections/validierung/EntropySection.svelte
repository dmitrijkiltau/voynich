<script>
	import StaticReferenceSection from './StaticReferenceSection.svelte';
	import { ENTROPY_CONTENT as C } from './entropy.content.js';
	import { ENTROPY_STATS, SOURCES } from './entropy.data.js';
</script>

<StaticReferenceSection
	id="entropy"
	title={C.title}
	intro={C.intro}
	headline={C.headline}
	methodNote={C.methodNote}
	downloadHref="/downloads/entropy-validation.zip"
	reproduction={C.reproduction}
	sources={SOURCES}
>
	<h3>{C.stats.title}</h3>
	<div class="table-wrap">
		<table class="dt ref-table">
			<thead>
				<tr>{#each C.stats.columns as col (col)}<th>{col}</th>{/each}</tr>
			</thead>
			<tbody>
				{#each ENTROPY_STATS as r (r.label)}
					<tr class:ent-ref={r.highlight === 'ref'} class:ent-control={r.highlight === 'control'} class:ent-voynich={r.highlight === 'voynich'}>
						<td>{r.label}</td>
						<td class="ref-td-n">{r.h1}</td>
						<td class="ref-td-n"><strong>{r.h2}</strong></td>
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
</style>

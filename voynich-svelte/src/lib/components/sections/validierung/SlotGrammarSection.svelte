<script>
	import StaticReferenceSection from './StaticReferenceSection.svelte';
	import { SLOT_GRAMMAR_CONTENT as C } from './slot-grammar.content.js';
	import { GLYPH_POSITIONS, MI_STRATA, RESTRICTIVENESS, SOURCES } from './slot-grammar.data.js';
</script>

<StaticReferenceSection
	id="slot-grammar"
	title={C.title}
	intro={C.intro}
	headline={C.headline}
	methodNote={C.methodNote}
	downloadHref="/downloads/slot-validation.zip"
	reproduction={C.reproduction}
	sources={SOURCES}
>
	<h3>{C.glyphPositions.title}</h3>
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

	<h3>{C.miStrata.title}</h3>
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

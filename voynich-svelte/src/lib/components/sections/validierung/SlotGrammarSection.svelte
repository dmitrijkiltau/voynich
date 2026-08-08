<script>
	import StatGrid from '$lib/components/StatGrid.svelte';
	import { SLOT_GRAMMAR_CONTENT as C } from './slot-grammar.content.js';
	import { GLYPH_POSITIONS, MI_STRATA, RESTRICTIVENESS, SOURCES } from './slot-grammar.data.js';
</script>

<section class="section" id="slot-grammar">
	<h2>{C.title}</h2>
	<p>{@html C.intro}</p>

	<StatGrid columns={4} items={C.headline} />

	<h3>{C.glyphPositions.title}</h3>
	<div class="table-wrap">
		<table class="dt sg-table">
			<thead>
				<tr>{#each C.glyphPositions.columns as col (col)}<th>{col}</th>{/each}</tr>
			</thead>
			<tbody>
				{#each GLYPH_POSITIONS as r (r.glyph)}
					<tr class:sg-single={r.single}>
						<td><code>{r.glyph}</code>{#if r.single}<span class="sg-single-badge">{r.single}</span>{/if}</td>
						<td>{r.group}</td>
						<td class="td-n">{r.n}</td>
						<td class="td-n">{r.ini}</td>
						<td class="td-n">{r.med}</td>
						<td class="td-n">{r.fin}</td>
						<td class="td-n"><strong>{r.kl}</strong></td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<p class="sg-note">{C.glyphPositions.note}</p>

	<h3>{C.miStrata.title}</h3>
	<div class="table-wrap">
		<table class="dt sg-table">
			<thead>
				<tr>{#each C.miStrata.columns as col (col)}<th>{col}</th>{/each}</tr>
			</thead>
			<tbody>
				{#each MI_STRATA as r (r.length)}
					<tr class:sg-pooled={r.pooled}>
						<td>{r.length}</td>
						<td class="td-n">{r.voynFull}</td>
						<td class="td-n">{r.voynRoot}</td>
						<td class="td-n">{r.mishFull}</td>
						<td class="td-n">{r.mishRoot}</td>
						<td class="td-n">{r.wlcFull}</td>
						<td class="td-n">{r.wlcRoot}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<p class="sg-note">{C.miStrata.note}</p>

	<h3>{C.restrictiveness.title}</h3>
	<div class="table-wrap">
		<table class="dt sg-table">
			<thead>
				<tr>{#each C.restrictiveness.columns as col (col)}<th>{col}</th>{/each}</tr>
			</thead>
			<tbody>
				{#each RESTRICTIVENESS as r (r.label)}
					<tr class:sg-voynich={r.highlight === 'voynich'} class:sg-ref={r.highlight === 'ref'}>
						<td>{r.label}</td>
						<td class="td-n">{r.n}</td>
						<td class="td-n">{r.cov}</td>
						<td class="td-n"><strong>{r.restr}</strong></td>
						<td class="td-n">{r.ratio}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<p class="sg-note">{C.restrictiveness.note}</p>

	<p class="sg-method">{C.methodNote}</p>

	<h3>{C.reproduction.title}</h3>
	<a class="sg-download" href="/downloads/slot-validation.zip" download>
		{C.reproduction.downloadLabel}
	</a>
	<p class="sg-note">{C.reproduction.downloadNote}</p>

	<span class="lbl-xs sg-sources-title">{C.reproduction.sourcesTitle}</span>
	<ul class="sg-sources">
		{#each SOURCES as s (s.name)}
			<li><a href={s.href} target="_blank" rel="noopener noreferrer">{s.name}</a> — {s.license}</li>
		{/each}
	</ul>
</section>

<style>
	.sg-table {
		font-size: var(--text-xs);

		& td:first-child {
			white-space: normal;
			min-width: 10rem;
		}
	}

	.td-n {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		text-align: right;
		white-space: nowrap;
	}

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

	.sg-note {
		font-size: var(--text-xs);
		color: var(--ink-f);
		margin: .5rem 0 1.5rem;
	}

	.sg-method {
		font-size: var(--text-xs);
		color: var(--ink-f);
		border-top: 1px solid var(--parch-dk);
		padding-top: .7rem;
		margin-bottom: 1.5rem;
	}

	.sg-download {
		display: inline-block;
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .06em;
		padding: .5rem 1rem;
		background: var(--parch-l);
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		color: var(--ink);
		text-decoration: none;

		&:hover {
			background: var(--parch-dk);
		}
	}

	.sg-sources-title {
		display: block;
		margin-top: 1.2rem;
		color: var(--ink-f);
	}

	.sg-sources {
		font-size: var(--text-xs);
		color: var(--ink-f);
		margin: .4rem 0 0;
		padding-left: 1.2rem;

		& li { margin-bottom: .3rem; }
	}
</style>

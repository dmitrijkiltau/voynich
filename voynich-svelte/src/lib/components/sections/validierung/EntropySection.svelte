<script>
	import StatGrid from '$lib/components/StatGrid.svelte';
	import { ENTROPY_CONTENT as C } from './entropy.content.js';
	import { ENTROPY_STATS, SOURCES } from './entropy.data.js';
</script>

<section class="section" id="entropy">
	<h2>{C.title}</h2>
	<p>{@html C.intro}</p>

	<StatGrid columns={4} items={C.headline} />

	<h3>{C.stats.title}</h3>
	<div class="table-wrap">
		<table class="dt ent-table">
			<thead>
				<tr>{#each C.stats.columns as col (col)}<th>{col}</th>{/each}</tr>
			</thead>
			<tbody>
				{#each ENTROPY_STATS as r (r.label)}
					<tr class:ent-ref={r.highlight === 'ref'} class:ent-control={r.highlight === 'control'} class:ent-voynich={r.highlight === 'voynich'}>
						<td>{r.label}</td>
						<td class="td-n">{r.h1}</td>
						<td class="td-n"><strong>{r.h2}</strong></td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<p class="ent-note">{C.stats.note}</p>

	<p class="ent-method">{C.methodNote}</p>

	<h3>{C.reproduction.title}</h3>
	<a class="ent-download" href="/downloads/entropy-validation.zip" download>
		{C.reproduction.downloadLabel}
	</a>
	<p class="ent-note">{C.reproduction.downloadNote}</p>

	<span class="lbl-xs ent-sources-title">{C.reproduction.sourcesTitle}</span>
	<ul class="ent-sources">
		{#each SOURCES as s (s.name)}
			<li><a href={s.href} target="_blank" rel="noopener noreferrer">{s.name}</a> — {s.license}</li>
		{/each}
	</ul>
</section>

<style>
	.ent-table {
		font-size: var(--text-xs);

		& td:first-child {
			white-space: normal;
			min-width: 12rem;
		}
	}

	.td-n {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		text-align: right;
		white-space: nowrap;
	}

	.ent-ref td      { background: color-mix(in srgb, var(--green) 5%, transparent); }
	.ent-control td  { background: color-mix(in srgb, var(--ink-f) 5%, transparent); }
	.ent-voynich td  { background: color-mix(in srgb, var(--gold) 6%, transparent); }

	.ent-note {
		font-size: var(--text-xs);
		color: var(--ink-f);
		margin: .5rem 0 1.5rem;
	}

	.ent-method {
		font-size: var(--text-xs);
		color: var(--ink-f);
		border-top: 1px solid var(--parch-dk);
		padding-top: .7rem;
		margin-bottom: 1.5rem;
	}

	.ent-download {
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

	.ent-sources-title {
		display: block;
		margin-top: 1.2rem;
		color: var(--ink-f);
	}

	.ent-sources {
		font-size: var(--text-xs);
		color: var(--ink-f);
		margin: .4rem 0 0;
		padding-left: 1.2rem;

		& li { margin-bottom: .3rem; }
	}
</style>

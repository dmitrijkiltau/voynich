<script>
	import StatGrid from '$lib/components/StatGrid.svelte';
	import { WORD_LENGTH_CONTENT as C } from './word-length.content.js';
	import {
		DIST_STATS,
		WINDOW_CONCENTRATION,
		LENGTH_HISTOGRAM,
		BINOMIAL_FIT,
		AFFIX_DEPTH,
		SOURCES,
	} from './word-length.data.js';
</script>

<section class="section" id="word-length">
	<h2>{C.title}</h2>
	<p>{@html C.intro}</p>
	<p class="wl-corpus-note">{C.corpusNote}</p>

	<StatGrid columns={4} items={C.headline} />

	<h3>{C.distStats.title}</h3>
	<div class="table-wrap">
		<table class="dt wl-table">
			<thead>
				<tr>{#each C.distStats.columns as col (col)}<th>{col}</th>{/each}</tr>
			</thead>
			<tbody>
				{#each DIST_STATS as r (r.label)}
					<tr class:wl-ref={r.highlight === 'ref'} class:wl-control={r.highlight === 'control'} class:wl-voynich={r.highlight === 'voynich'}>
						<td>{r.label}</td>
						<td class="td-n">{r.n}</td>
						<td class="td-n">{r.mean}</td>
						<td class="td-n">{r.sd}</td>
						<td class="td-n"><strong>{r.cv}</strong></td>
						<td class="td-n">{r.qcd}</td>
						<td class="td-n">{r.skew}</td>
						<td class="td-n">{r.kurt}</td>
						<td class="td-n">{r.h}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<p class="wl-note">{C.distStats.note}</p>

	<h3>{C.windowConcentration.title}</h3>
	<div class="table-wrap">
		<table class="dt wl-table">
			<thead>
				<tr>{#each C.windowConcentration.columns as col (col)}<th>{col}</th>{/each}</tr>
			</thead>
			<tbody>
				{#each WINDOW_CONCENTRATION as r (r.label)}
					<tr class:wl-ref={r.highlight === 'ref'} class:wl-control={r.highlight === 'control'}>
						<td>{r.label}</td>
						<td class="td-n">{r.best3}</td>
						<td class="td-n">{r.best5}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<p class="wl-note">{C.windowConcentration.note}</p>

	<h3>{C.histogram.title}</h3>
	<div class="table-wrap">
		<table class="dt wl-table">
			<thead>
				<tr>
					<th>{C.histogram.firstColumn}</th>
					{#each LENGTH_HISTOGRAM.columns as col (col)}<th>{col}</th>{/each}
				</tr>
			</thead>
			<tbody>
				{#each LENGTH_HISTOGRAM.rows as r (r.length)}
					<tr>
						<td>{r.length}</td>
						{#each r.values as v, i (i)}<td class="td-n">{v}</td>{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<p class="wl-note">{C.histogram.note}</p>

	<h3>{C.binomialFit.title}</h3>
	<div class="table-wrap">
		<table class="dt wl-table">
			<thead>
				<tr>{#each C.binomialFit.columns as col (col)}<th>{col}</th>{/each}</tr>
			</thead>
			<tbody>
				{#each BINOMIAL_FIT as r (r.label)}
					<tr class:wl-ref={r.highlight === 'ref'}>
						<td>{r.label}</td>
						<td class="td-n">{r.fit}</td>
						<td class="td-n">{r.tvd}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<p class="wl-note">{C.binomialFit.note}</p>

	<h3>{C.affixDepth.title}</h3>
	<div class="table-wrap">
		<table class="dt wl-table">
			<thead>
				<tr>
					<th>{C.affixDepth.firstColumn}</th>
					{#each AFFIX_DEPTH.columns as col (col)}<th>{col}</th>{/each}
				</tr>
			</thead>
			<tbody>
				{#each AFFIX_DEPTH.rows as r (r.label)}
					<tr>
						<td>{r.label}</td>
						{#each r.values as v, i (i)}<td class="td-n">{v}</td>{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<p class="wl-note">{C.affixDepth.note}</p>

	<h3>{C.remaining.title}</h3>
	<ul class="wl-remaining">
		{#each C.remaining.items as item (item)}
			<li>{item}</li>
		{/each}
	</ul>

	<p class="wl-method">{C.methodNote}</p>

	<h3>{C.reproduction.title}</h3>
	<a class="wl-download" href="/downloads/word-length-validation.zip" download>
		{C.reproduction.downloadLabel}
	</a>
	<p class="wl-note">{C.reproduction.downloadNote}</p>

	<span class="lbl-xs wl-sources-title">{C.reproduction.sourcesTitle}</span>
	<ul class="wl-sources">
		{#each SOURCES as s (s.name)}
			<li><a href={s.href} target="_blank" rel="noopener noreferrer">{s.name}</a> — {s.license}</li>
		{/each}
	</ul>
</section>

<style>
	.wl-corpus-note {
		font-size: var(--text-xs);
		font-style: italic;
		color: var(--ink-l);
		margin-bottom: 1.2rem;
	}

	.wl-table {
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

	.wl-ref td      { background: color-mix(in srgb, var(--green) 5%, transparent); }
	.wl-control td  { background: color-mix(in srgb, var(--ink-f) 5%, transparent); }
	.wl-voynich td  { background: color-mix(in srgb, var(--gold) 6%, transparent); }

	.wl-note {
		font-size: var(--text-xs);
		color: var(--ink-f);
		margin: .5rem 0 1.5rem;
	}

	.wl-remaining {
		font-size: var(--text-xs);
		color: var(--ink);
		margin: 0 0 1.2rem;
		padding-left: 1.2rem;

		& li { margin-bottom: .3rem; }
	}

	.wl-method {
		font-size: var(--text-xs);
		color: var(--ink-f);
		border-top: 1px solid var(--parch-dk);
		padding-top: .7rem;
		margin-bottom: 1.5rem;
	}

	.wl-download {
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

	.wl-sources-title {
		display: block;
		margin-top: 1.2rem;
		color: var(--ink-f);
	}

	.wl-sources {
		font-size: var(--text-xs);
		color: var(--ink-f);
		margin: .4rem 0 0;
		padding-left: 1.2rem;

		& li { margin-bottom: .3rem; }
	}
</style>

<script>
	import { STATS, isConf5, toStars, COMPARISON, FOLIOS, CONCLUSION } from '$lib';
	import Box from '$lib/components/Box.svelte';
	import FolioButton from '$lib/components/FolioButton.svelte';
	import { LANG_A_CONTENT as C } from './language-a.content.js';
</script>

<section class="section" id="language-a">
	<h2>{C.title(STATS.foliosA)}</h2>

	<div class="sprache-a">
		<Box variant="hl" title={C.comparisonTitle}>
			<div class="table-wrap">
				<table class="dt comparison-table">
					<colgroup>
						<col class="col-feature">
						<col class="col-lang">
						<col class="col-lang">
					</colgroup>
					<thead>
						<tr>
							<th>{C.columns.feature}</th>
							<th>{C.columns.langBHeader}</th>
							<th>{C.columns.langAHeader(STATS.foliosA)}</th>
						</tr>
					</thead>
					<tbody>
						{#each COMPARISON as c (c.feature)}
							<tr>
								<td class="feature-cell">{c.feature}</td>
								<td class="note-cell">{c.langB}</td>
								<td class="note-cell">{c.langA}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</Box>

		<h3>{C.corpusTitle}</h3>
		<div class="folio-wrap">
			<table class="dt">
				<thead>
					<tr>
						<th>{C.columns.folio}</th>
						<th>{C.columns.plant}</th>
						<th>{C.columns.signal}</th>
						<th>{C.columns.confidence}</th>
					</tr>
				</thead>
				<tbody>
					{#each FOLIOS as f (f.folio)}
						<tr>
							<td class="folio-cell">
								<FolioButton folio={f.folio}>{f.folio}</FolioButton>
							</td>
							<td>{f.plant}</td>
							<td class="note-cell">{f.signal}</td>
							<td><span class={isConf5(f.confidenceStars) ? 'conf5' : 'conf'}>{toStars(f.confidenceStars)}</span></td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>

		<div class="conclusion">
			<p class="conclusion-label">{CONCLUSION.title}</p>
			<p class="conclusion-intro">{CONCLUSION.intro}</p>
			<div class="conclusion-grid">
				{#each CONCLUSION.items as item (item)}
					<div class="conclusion-card">{@html item}</div>
				{/each}
			</div>
		</div>
	</div>
</section>

<style>
	.folio-cell > :global(.chip) {
		font-family: var(--font-smallcaps);
		font-size: var(--text-sm);
		width: fit-content;
	}

	.feature-cell {
		color: var(--ink-f);
		font-size: var(--text-sm);
		white-space: nowrap;
	}

	.folio-wrap {
		overflow-x: auto;
	}

	.comparison-table {
		& .col-feature { width: 18%; }
		& .col-lang    { width: 41%; }
	}

	.conclusion {
		margin-top: 1.5rem;
		padding: 1.2rem 1.4rem;
		background: color-mix(in srgb, var(--green) 6%, var(--parch-d));
		border: 1px solid color-mix(in srgb, var(--green) 35%, var(--border));
		border-left: 3px solid var(--green);
		border-radius: var(--radius-md);
	}

	.conclusion-label {
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .12em;
		color: var(--ink-f);
		margin: 0 0 .5rem;
	}

	.conclusion-intro {
		font-size: var(--text-sm);
		color: var(--ink-l);
		line-height: 1.6;
		margin: 0 0 1rem;
		padding-bottom: .75rem;
		border-bottom: 1px dotted color-mix(in srgb, var(--green) 30%, var(--border));
	}

	.conclusion-grid {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: .6rem;

		@media (max-width: 860px) { grid-template-columns: 1fr; }
	}

	.conclusion-card {
		padding: .65rem .9rem;
		background: color-mix(in srgb, var(--parch) 70%, transparent);
		border: 1px solid color-mix(in srgb, var(--green) 25%, var(--border));
		border-radius: var(--radius);
		font-size: var(--text-sm);
		line-height: 1.55;
		color: var(--ink-l);

		& :global(strong:first-child) {
			display: block;
			font-family: var(--font-smallcaps);
			font-size: var(--text-xs);
			letter-spacing: .05em;
			color: var(--ink);
			margin-bottom: .3rem;
			padding-bottom: .25rem;
			border-bottom: 1px dotted color-mix(in srgb, var(--green) 25%, var(--border));
		}

		& :global(.eva) {
			font-family: var(--font-mono);
			color: var(--ink-eva);
		}
	}
</style>

<script>
	/**
	 * @typedef {'pass' | 'fail' | 'pending'} PredictionStatus
	 * @typedef {{ eva: string, heb: string, status: PredictionStatus, summary: string }} PredictionCell
	 * @typedef {{ id: string, title: string, meta: string, items: PredictionCell[] }} PredictionGroup
	 */

	/**
	 * Waffle overview of the backtest: one square per prediction, grouped by
	 * type, filled by outcome and marked ✓ / ✗ / … so the outcome never relies on
	 * colour alone. Hover or focus shows the prediction; selecting a square hands
	 * it to `onSelect` (the section jumps to its table row).
	 *
	 * @type {{
	 *   groups: PredictionGroup[],
	 *   legend: Record<PredictionStatus, string>,
	 *   onSelect: (groupId: string, index: number) => void,
	 * }}
	 */
	let { groups, legend, onSelect } = $props();

	/** @type {PredictionStatus[]} */
	const STATUSES = ['pass', 'fail', 'pending'];
	const GLYPH = { pass: '✓', fail: '✗', pending: '…' };
</script>

<div class="pg">
	{#each groups as group (group.id)}
		<div class="pg-group">
			<div class="pg-head">
				<span class="pg-title">{group.title}</span>
				<span class="pg-meta">{group.meta}</span>
			</div>
			<ul class="pg-cells">
				{#each group.items as cell, i (i)}
					<li>
						<button
							type="button"
							class="pg-cell pg-cell--{cell.status}"
							aria-label="{cell.eva} ({cell.heb}): {legend[cell.status]} — {cell.summary}"
							onclick={() => onSelect(group.id, i)}
						>
							<span aria-hidden="true">{GLYPH[cell.status]}</span>
							<span class="pg-tip" aria-hidden="true">
								<span class="pg-tip-eva">{cell.eva}</span>
								<span class="pg-tip-heb" dir="rtl">{cell.heb}</span>
								<span class="pg-tip-summary">{cell.summary}</span>
							</span>
						</button>
					</li>
				{/each}
			</ul>
		</div>
	{/each}

	<ul class="pg-legend">
		{#each STATUSES as status (status)}
			<li><span class="pg-swatch pg-cell--{status}" aria-hidden="true">{GLYPH[status]}</span>{legend[status]}</li>
		{/each}
	</ul>
</div>

<style>
	.pg {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: 1rem 2.5rem;
		margin: 1.2rem 0;
	}

	.pg-group {
		min-width: 0;
		max-width: 100%;
	}

	.pg-head {
		display: flex;
		align-items: baseline;
		gap: .6rem;
		margin-bottom: .4rem;
	}

	.pg-title {
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .06em;
		color: var(--ink-l);
	}

	.pg-meta {
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		color: var(--ink-f);
	}

	/* A 2px surface gap separates the squares. */
	.pg-cells {
		display: grid;
		grid-template-columns: repeat(10, 1.75rem);
		gap: 2px;
		margin: 0;
		padding: 0;
		list-style: none;

		@media (max-width: 480px) {
			grid-template-columns: repeat(8, 1.75rem);
		}
	}

	.pg-cell {
		position: relative;
		display: grid;
		place-items: center;
		width: 1.75rem;
		height: 1.75rem;
		padding: 0;
		border: none;
		border-radius: var(--radius-sm);
		font-family: var(--font-mono);
		font-size: var(--text-xs);
		line-height: 1;
		cursor: pointer;
		transition: filter var(--t-fast);

		&:hover,
		&:focus-visible {
			filter: brightness(1.15);
			outline: 2px solid var(--ink);
			outline-offset: 1px;
			z-index: 1;
		}

		&:hover .pg-tip,
		&:focus-visible .pg-tip {
			display: flex;
		}
	}

	/* Labels inside a fill take the light surface colour, the same in both themes. */
	.pg-cell--pass    { background: var(--green); color: var(--parch-l); }
	.pg-cell--fail    { background: var(--red);   color: var(--parch-l); }
	.pg-cell--pending { background: var(--parch-d); color: var(--ink-f); }

	.pg-tip {
		position: absolute;
		bottom: calc(100% + .4rem);
		left: 50%;
		display: none;
		flex-direction: column;
		gap: .1rem;
		min-width: 11rem;
		max-width: 18rem;
		padding: .4rem .6rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-sm);
		background: var(--parch-l);
		box-shadow: var(--shadow-sm);
		font-family: var(--font-serif);
		font-size: var(--text-xs);
		line-height: 1.35;
		color: var(--ink-l);
		text-align: left;
		white-space: normal;
		pointer-events: none;
		transform: translateX(-50%);
	}

	/* Outer columns anchor the tooltip to their own edge so it stays over the grid. */
	.pg-cells li:is(:nth-child(10n + 1), :nth-child(10n + 2)) .pg-tip {
		left: 0;
		transform: none;
	}

	.pg-cells li:is(:nth-child(10n), :nth-child(10n + 9)) .pg-tip {
		right: 0;
		left: auto;
		transform: none;
	}

	.pg-tip-eva {
		font-family: var(--font-mono);
		font-weight: 700;
		color: var(--ink-eva);
	}

	.pg-tip-heb {
		font-family: var(--font-hebrew);
		color: var(--ink);
		text-align: right;
	}

	.pg-tip-summary {
		color: var(--ink-f);
	}

	.pg-legend {
		display: flex;
		flex: 1 1 100%;
		flex-wrap: wrap;
		gap: .3rem 1.2rem;
		margin: 0;
		padding: 0;
		list-style: none;
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .04em;
		color: var(--ink-f);

		& li {
			display: inline-flex;
			align-items: center;
			gap: .4rem;
		}
	}

	.pg-swatch {
		display: grid;
		place-items: center;
		width: 1rem;
		height: 1rem;
		border-radius: var(--radius-sm);
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
	}

	/* Opt out of the global prose-list marker and spacing (app.css `ul li`). */
	.pg-cells > li,
	.pg-legend > li {
		margin: 0;

		&::before { content: none; }
	}
</style>

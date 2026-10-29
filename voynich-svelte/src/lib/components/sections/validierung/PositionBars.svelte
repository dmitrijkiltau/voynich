<script>
	/** @typedef {{ label: string, shares: number[], meta?: string, badge?: string }} PositionRow */

	/**
	 * 100 % stacked bars for the parchment sheet: per row (glyph), the share of
	 * occurrences at word start, middle and end on the ordinal position ramp,
	 * separated by 2px surface gaps. Shares wide enough carry their value
	 * inside the segment; every segment names its value on hover, and the table
	 * beside the chart keeps all values readable.
	 *
	 * `shares` may also be counts (segments are sized relative to the row
	 * total) with `format` naming them, and `tones` swaps the position ramp for
	 * verdict colours when the segments are buckets of a check.
	 *
	 * @type {{
	 *   rows: PositionRow[],
	 *   positions: string[],
	 *   metaLabel?: string,
	 *   tones?: ('pass'|'warn'|'fail')[],
	 *   format?: (value: number) => string,
	 *   mono?: boolean,
	 *   ariaLabel: string,
	 * }}
	 */
	let { rows, positions, metaLabel = '', tones, format, mono = true, ariaLabel } = $props();

	/** Smallest share (in % of the row) that fits its label inside the segment. */
	const LABEL_MIN = 20;

	/** @param {number} v */
	const fmt = (v) => (format ? format(v) : `${Math.round(v)} %`);

	/** @param {number[]} shares */
	const rowTotal = (shares) => shares.reduce((sum, v) => sum + v, 0) || 1;

	/** @param {number} i */
	const segClass = (i) => `pb-seg--${tones?.[i] ?? i + 1}`;
</script>

<figure class="pb" aria-label={ariaLabel}>
	<ul class="pb-legend">
		{#each positions as label, i (i)}
			<li><span class="pb-swatch {segClass(i)}" aria-hidden="true"></span>{label}</li>
		{/each}
	</ul>

	<div class="pb-grid" role="list">
		{#if metaLabel}
			<span class="pb-head" aria-hidden="true"></span>
			<span class="pb-head" aria-hidden="true"></span>
			<span class="pb-head pb-head--meta" aria-hidden="true">{metaLabel}</span>
		{/if}
		{#each rows as row (row.label)}
			{@const total = rowTotal(row.shares)}
			<div class="pb-row" role="listitem">
				<span class="pb-label">
					{#if mono}<code>{row.label}</code>{:else}{row.label}{/if}
					{#if row.badge}<span class="pb-badge">{row.badge}</span>{/if}
				</span>
				<span class="pb-bar">
					{#each row.shares as share, i (i)}
						{#if share > 0}
							<span
								class="pb-seg {segClass(i)}"
								style:flex-grow={share}
								title="{positions[i]}: {fmt(share)}"
								role="img"
								aria-label="{positions[i]}: {fmt(share)}"
							>{#if (share / total) * 100 >= LABEL_MIN}{fmt(share)}{/if}</span>
						{/if}
					{/each}
				</span>
				{#if metaLabel}<span class="pb-meta">{row.meta ?? ''}</span>{/if}
			</div>
		{/each}
	</div>
</figure>

<style>
	.pb {
		margin: 0 0 1rem;
	}

	.pb-legend {
		display: flex;
		flex-wrap: wrap;
		gap: .3rem 1.2rem;
		margin: 0 0 .6rem;
		padding: 0;
		list-style: none;
		font-size: var(--text-xs);
		color: var(--ink-l);

		& li {
			display: inline-flex;
			align-items: center;
			gap: .4rem;
		}
	}

	.pb-swatch {
		width: .75rem;
		height: .75rem;
		border-radius: var(--radius-sm);
	}

	.pb-grid {
		display: grid;
		grid-template-columns: max-content minmax(10rem, 1fr) max-content;
		align-items: center;
		gap: .3rem .75rem;
		max-width: 48rem;
	}

	.pb-row {
		display: contents;
	}

	.pb-head {
		font-family: var(--font-smallcaps);
		font-size: var(--text-2xs);
		letter-spacing: .06em;
		color: var(--ink-f);

		&.pb-head--meta {
			text-align: right;
		}
	}

	.pb-label {
		display: inline-flex;
		align-items: center;
		gap: .4rem;
		font-size: var(--text-xs);
		color: var(--ink-l);

		& code {
			font-family: var(--font-mono);
			font-size: var(--text-mono);
			color: var(--ink-eva);
		}
	}

	.pb-badge {
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		color: var(--ink-f);
	}

	/* Segments separated by a 2px surface gap; rounded only at the bar's ends. */
	.pb-bar {
		display: flex;
		gap: 2px;
		height: 1.25rem;
		overflow: hidden;
		border-radius: var(--radius-sm);
	}

	.pb-seg {
		display: grid;
		place-items: center;
		min-width: 2px;
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		line-height: 1;
		white-space: nowrap;
	}

	.pb-seg--1 { background: var(--chart-pos-1); color: var(--ink); }
	.pb-seg--2 { background: var(--chart-pos-2); color: var(--parch-l); }
	.pb-seg--3 { background: var(--chart-pos-3); color: var(--parch-l); }

	/* Verdict tones, as on the threshold scales (ThresholdScale, light tone). */
	.pb-seg--pass { background: color-mix(in srgb, var(--green) 75%, var(--parch)); color: var(--parch-l); }
	.pb-seg--warn { background: color-mix(in srgb, var(--gold) 75%, var(--parch)); color: var(--ink); }
	.pb-seg--fail { background: color-mix(in srgb, var(--red) 75%, var(--parch)); color: var(--parch-l); }

	.pb-meta {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		color: var(--ink);
		text-align: right;
	}

	/* Opt out of the global prose-list marker and spacing (app.css `ul li`). */
	.pb-legend > li {
		margin: 0;

		&::before { content: none; }
	}
</style>

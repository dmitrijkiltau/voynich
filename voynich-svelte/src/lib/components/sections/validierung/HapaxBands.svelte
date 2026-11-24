<script>
	import { getLocale } from '$lib/i18n/locale.svelte.js';

	/**
	 * @typedef {Object} BandRow
	 * @property {string} label
	 * @property {number} n - tokens behind the observed share
	 * @property {number} share - observed share (0 to 1)
	 * @property {number} control - mean of the control
	 * @property {number | null} lo - lower end of the control band; null = the band starts at 0
	 * @property {number} hi - upper end of the control band
	 * @property {'above' | 'below' | 'within' | 'reference'} verdict
	 */

	/**
	 * Share chart for the parchment sheet: per row the control band as a shaded
	 * range with the control mean as a tick, and the observed share as a dot with
	 * its value as a direct label. A filled red dot lies outside the band (above or below), a hollow
	 * one inside it, a grey one is the reference row. The table beside the chart
	 * keeps every value readable.
	 *
	 * @type {{
	 *   rows: BandRow[],
	 *   legend: { above: string, within: string, band: string, control: string },
	 *   axisLabel: string,
	 *   ariaLabel: string,
	 * }}
	 */
	let { rows, legend, axisLabel, ariaLabel } = $props();

	const STEP = 0.1;
	const top = $derived(Math.max(0.3, ...rows.flatMap((r) => [r.share, r.hi])));
	const max = $derived(Math.ceil(top / STEP) * STEP);
	const ticks = $derived(Array.from({ length: Math.round(max / STEP) + 1 }, (_, i) => +(i * STEP).toFixed(2)));

	/** @param {number} v */
	const pos = (v) => (v / max) * 100;
	/** @param {number} v */
	const pct = (v) => `${(v * 100).toLocaleString(getLocale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %`;
	/** @param {number} v */
	const tick = (v) => `${(v * 100).toLocaleString(getLocale(), { maximumFractionDigits: 0 })} %`;
</script>

<figure class="hb" aria-label={ariaLabel}>
	<ul class="hb-legend">
		<li><span class="hb-dot hb-dot--above" aria-hidden="true"></span>{legend.above}</li>
		<li><span class="hb-dot hb-dot--within" aria-hidden="true"></span>{legend.within}</li>
		<li><span class="hb-key hb-key--band" aria-hidden="true"></span>{legend.band}</li>
		<li><span class="hb-key hb-key--control" aria-hidden="true"></span>{legend.control}</li>
	</ul>

	<div class="hb-grid" role="list">
		{#each rows as row (row.label)}
			{@const text = `${row.label}: ${pct(row.share)} (n=${row.n.toLocaleString(getLocale())}) · ${legend.band} ${row.lo == null ? '≤' : `${pct(row.lo)} –`} ${pct(row.hi)}`}
			<div class="hb-row" role="listitem">
				<span class="hb-label">{row.label}</span>
				<span class="hb-track" role="img" aria-label={text} title={text}>
					{#each ticks as t (t)}
						<span class="hb-gridline" style:left="{pos(t)}%" aria-hidden="true"></span>
					{/each}
					<span class="hb-band" style:left="{pos(row.lo ?? 0)}%" style:width="{pos(row.hi) - pos(row.lo ?? 0)}%" aria-hidden="true"></span>
					<span class="hb-control" style:left="{pos(row.control)}%" aria-hidden="true"></span>
					<span class="hb-dot hb-dot--{row.verdict}" style:left="{pos(row.share)}%" aria-hidden="true"></span>
					<span class="hb-value" class:hb-value--left={row.share / max > 0.82} style:left="{pos(row.share)}%" aria-hidden="true">{pct(row.share)}</span>
				</span>
			</div>
		{/each}

		<div class="hb-row hb-row--axis" aria-hidden="true">
			<span class="hb-label"></span>
			<span class="hb-track hb-track--axis">
				{#each ticks as t (t)}
					<span class="hb-tick" style:left="{pos(t)}%">{tick(t)}</span>
				{/each}
			</span>
		</div>
		<div class="hb-row hb-row--axis" aria-hidden="true">
			<span class="hb-label"></span>
			<span class="hb-axis-label">{axisLabel}</span>
		</div>
	</div>
</figure>

<style>
	.hb {
		margin: 0 0 1rem;
	}

	.hb-legend {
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

	.hb-grid {
		display: grid;
		grid-template-columns: minmax(8rem, 17rem) minmax(12rem, 1fr);
		column-gap: 1rem;

		@media (max-width: 640px) {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	.hb-row {
		display: grid;
		grid-column: 1 / -1;
		grid-template-columns: subgrid;
		align-items: center;
		min-height: 2.4rem;

		@media (max-width: 640px) {
			grid-template-columns: minmax(0, 1fr);
		}

		&.hb-row--axis {
			min-height: 0;
		}
	}

	.hb-label {
		font-size: var(--text-xs);
		line-height: 1.3;
		color: var(--ink-l);

		.hb-row--axis & {
			@media (max-width: 640px) { display: none; }
		}
	}

	.hb-track {
		position: relative;
		height: 2.4rem;

		&.hb-track--axis { height: 1.2rem; }
	}

	.hb-gridline {
		position: absolute;
		inset-block: 0;
		width: 1px;
		background: var(--parch-d);
	}

	.hb-band {
		position: absolute;
		inset-block: .55rem;
		background: color-mix(in srgb, var(--chart-control) 20%, transparent);
		border-radius: var(--radius-sm);
	}

	.hb-control {
		position: absolute;
		inset-block: .4rem;
		width: 2px;
		margin-left: -1px;
		background: var(--chart-control);
	}

	/* Dot: filled red above the band, hollow inside it, grey for the reference row. */
	.hb-dot {
		position: absolute;
		top: 50%;
		width: .85rem;
		height: .85rem;
		margin: -.425rem 0 0 -.425rem;
		border: 2px solid var(--chart-voynich);
		border-radius: var(--radius-full);
		background: var(--chart-voynich);

		&.hb-dot--within { background: var(--parch); }
		&.hb-dot--reference { border-color: var(--chart-control); background: var(--chart-control); }

		/* In the legend the dots are inline, not positioned on a track. */
		.hb-legend & {
			position: static;
			margin: 0;
			flex: none;
		}
	}

	.hb-value {
		position: absolute;
		top: 50%;
		margin: -.2rem 0 0 .8rem;
		transform: translateY(-100%);
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		color: var(--ink);
		white-space: nowrap;

		&.hb-value--left {
			margin-left: -.8rem;
			transform: translate(-100%, -100%);
		}
	}

	.hb-key {
		flex: none;
		display: inline-block;

		&.hb-key--band {
			width: 1.4rem;
			height: .7rem;
			background: color-mix(in srgb, var(--chart-control) 20%, transparent);
		}

		&.hb-key--control {
			width: 2px;
			height: .85rem;
			background: var(--chart-control);
		}
	}

	.hb-tick {
		position: absolute;
		top: .2rem;
		transform: translateX(-50%);
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		color: var(--ink-f);
	}

	.hb-axis-label {
		font-size: var(--text-2xs);
		letter-spacing: .04em;
		color: var(--ink-f);
	}
</style>

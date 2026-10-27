<script>
	import { getLocale } from '$lib/i18n/locale.svelte.js';

	/** @typedef {{ key: string, label: string, color: string, dash?: string, values: number[] }} LineSeries */

	/**
	 * Line chart over ordered categories for the parchment sheet (e.g. a length
	 * histogram per corpus): 2px lines with end-dots, a recessive grid, a legend
	 * with line keys, and a crosshair that snaps to the nearest category and
	 * lists every series there. The table beside the chart keeps all values
	 * readable without hovering.
	 *
	 * @type {{
	 *   categories: string[],
	 *   series: LineSeries[],
	 *   xLabel: string,
	 *   yLabel: string,
	 *   unit?: string,
	 *   ariaLabel: string,
	 * }}
	 */
	let { categories, series, xLabel, yLabel, unit = '', ariaLabel } = $props();

	// Plot geometry in viewBox units.
	const W = 720;
	const H = 300;
	const M = { l: 52, r: 16, t: 12, b: 44 };

	/** Clean tick step for a maximum, aiming at four to six gridlines. */
	const yStep = $derived.by(() => {
		const max = Math.max(1, ...series.flatMap((s) => s.values.filter(Number.isFinite)));
		return [1, 2, 5, 10, 20, 25, 50, 100].find((step) => max / step <= 5) ?? 100;
	});
	const yMax = $derived(Math.ceil(Math.max(1, ...series.flatMap((s) => s.values.filter(Number.isFinite))) / yStep) * yStep);
	const yTicks = $derived(Array.from({ length: yMax / yStep + 1 }, (_, i) => i * yStep));

	/** @param {number} i */
	const sx = (i) => M.l + (categories.length > 1 ? (i / (categories.length - 1)) * (W - M.l - M.r) : (W - M.l - M.r) / 2);
	/** @param {number} v */
	const sy = (v) => H - M.b - (v / yMax) * (H - M.t - M.b);

	/** @param {number[]} values */
	const linePath = (values) => values
		.map((v, i) => (Number.isFinite(v) ? `${i && Number.isFinite(values[i - 1]) ? 'L' : 'M'}${sx(i).toFixed(1)},${sy(v).toFixed(1)}` : ''))
		.join(' ');

	/** Category index under the crosshair. @type {number | null} */
	let hover = $state(null);

	/** @param {PointerEvent} e */
	function onPointerMove(e) {
		const svg = /** @type {SVGSVGElement} */ (e.currentTarget);
		const rect = svg.getBoundingClientRect();
		const x = ((e.clientX - rect.left) / rect.width) * W;
		const step = categories.length > 1 ? (W - M.l - M.r) / (categories.length - 1) : 1;
		hover = Math.min(categories.length - 1, Math.max(0, Math.round((x - M.l) / step)));
	}

	/** @param {number} v */
	const fmt = (v) => `${v.toLocaleString(getLocale())}${unit ? ` ${unit}` : ''}`;
</script>

<figure class="lc">
	<ul class="lc-legend">
		{#each series as s (s.key)}
			<li>
				<svg class="lc-key" viewBox="0 0 24 8" aria-hidden="true"><line x1="1" y1="4" x2="23" y2="4" stroke={s.color} stroke-dasharray={s.dash ?? ''} /></svg>
				{s.label}
			</li>
		{/each}
	</ul>

	<div class="lc-plot">
		<svg
			viewBox="0 0 {W} {H}"
			role="img"
			aria-label={ariaLabel}
			onpointermove={onPointerMove}
			onpointerleave={() => { hover = null; }}
		>
			<g class="lc-grid">
				{#each yTicks as t (t)}
					<line x1={M.l} x2={W - M.r} y1={sy(t)} y2={sy(t)} />
					<text class="lc-tick" x={M.l - 8} y={sy(t) + 4} text-anchor="end">{t}</text>
				{/each}
				{#each categories as c, i (c)}
					<text class="lc-tick" x={sx(i)} y={H - M.b + 18} text-anchor="middle">{c}</text>
				{/each}
			</g>
			<text class="lc-axis" x={(M.l + W - M.r) / 2} y={H - 6} text-anchor="middle">{xLabel}</text>
			<text class="lc-axis" transform="translate(14 {(M.t + H - M.b) / 2}) rotate(-90)" text-anchor="middle">{yLabel}{unit ? ` (${unit})` : ''}</text>

			{#if hover != null}
				<line class="lc-cross" x1={sx(hover)} x2={sx(hover)} y1={M.t} y2={H - M.b} />
			{/if}

			{#each series as s (s.key)}
				<path class="lc-line" d={linePath(s.values)} stroke={s.color} stroke-dasharray={s.dash ?? ''} />
				{#if hover != null && Number.isFinite(s.values[hover])}
					<circle class="lc-dot" cx={sx(hover)} cy={sy(s.values[hover])} r="4.5" fill={s.color} />
				{/if}
			{/each}
		</svg>

		{#if hover != null}
			<div class="lc-tip" class:lc-tip--left={sx(hover) > W * 0.6} style:left="{(sx(hover) / W) * 100}%">
				<span class="lc-tip-title">{xLabel} {categories[hover]}</span>
				{#each series as s (s.key)}
					{#if Number.isFinite(s.values[hover])}
						<span class="lc-tip-row">
							<svg class="lc-key" viewBox="0 0 24 8" aria-hidden="true"><line x1="1" y1="4" x2="23" y2="4" stroke={s.color} stroke-dasharray={s.dash ?? ''} /></svg>
							<strong>{fmt(s.values[hover])}</strong> {s.label}
						</span>
					{/if}
				{/each}
			</div>
		{/if}
	</div>
</figure>

<style>
	.lc {
		margin: 0 0 1rem;
	}

	.lc-legend {
		display: flex;
		flex-wrap: wrap;
		gap: .3rem 1.2rem;
		margin: 0 0 .5rem;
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

	.lc-key {
		flex-shrink: 0;
		width: 1.5rem;
		height: .5rem;
		overflow: visible;

		& line {
			stroke-width: 2;
			stroke-linecap: round;
		}
	}

	.lc-plot {
		position: relative;

		& > svg {
			display: block;
			width: 100%;
			height: auto;
			touch-action: pan-y;
		}
	}

	.lc-grid line {
		stroke: var(--parch-d);
		stroke-width: 1;
	}

	.lc-tick,
	.lc-axis {
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		fill: var(--ink-f);
	}

	.lc-axis {
		font-family: var(--font-smallcaps);
		letter-spacing: .06em;
	}

	.lc-line {
		fill: none;
		stroke-width: 2;
		stroke-linejoin: round;
		stroke-linecap: round;
	}

	.lc-cross {
		stroke: var(--ink-f);
		stroke-width: 1;
	}

	.lc-dot {
		stroke: var(--parch);
		stroke-width: 2;
	}

	.lc-tip {
		position: absolute;
		top: .5rem;
		z-index: 1;
		display: flex;
		flex-direction: column;
		gap: .15rem;
		min-width: 10rem;
		margin-left: 12px;
		padding: .4rem .6rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-sm);
		background: var(--parch-l);
		box-shadow: var(--shadow-sm);
		font-size: var(--text-xs);
		line-height: 1.35;
		color: var(--ink-l);
		pointer-events: none;

		&.lc-tip--left {
			margin-left: -12px;
			transform: translateX(-100%);
		}

		& strong {
			font-family: var(--font-mono);
			color: var(--ink);
		}
	}

	.lc-tip-title {
		font-family: var(--font-smallcaps);
		letter-spacing: .04em;
		color: var(--ink-f);
	}

	.lc-tip-row {
		display: flex;
		align-items: center;
		gap: .4rem;
		white-space: nowrap;
	}

	/* Opt out of the global prose-list marker and spacing (app.css `ul li`). */
	.lc-legend > li {
		margin: 0;

		&::before { content: none; }
	}
</style>

<script>
	import { getLocale } from '$lib/i18n/locale.svelte.js';

	/**
	 * @typedef {Object} LineSeries
	 * @property {string} key
	 * @property {string} label
	 * @property {string} color
	 * @property {string} [dash]
	 * @property {boolean} [main] - drawn heavier (the manuscript's own curve)
	 * @property {number[]} [values] - one value per category (category mode)
	 * @property {[number, number][]} [points] - (x, y) pairs, x ascending (log mode)
	 */

	/**
	 * Line chart for the parchment sheet: 2px lines, a recessive grid, a legend
	 * with line keys, and a crosshair that lists every series under it. The
	 * table beside the chart keeps all values readable without hovering.
	 *
	 * Two modes share the geometry, styling and tooltip:
	 * - category mode (default): `values` over ordered `categories` on a linear
	 *   y axis, the crosshair snaps to the nearest category (e.g. a length
	 *   histogram per corpus);
	 * - `log` mode: `points` on log-log axes with decade gridlines, each series
	 *   showing its point nearest the pointer (e.g. Zipf rank-frequency curves).
	 *   `domain` (log10 units) keeps the axes fixed while series are toggled.
	 *
	 * @type {{
	 *   categories?: string[],
	 *   series: LineSeries[],
	 *   log?: boolean,
	 *   domain?: { x: [number, number], y: [number, number] },
	 *   height?: number,
	 *   xLabel: string,
	 *   yLabel: string,
	 *   unit?: string,
	 *   formatY?: (value: number) => string,
	 *   hoverTitle?: (x: number) => string,
	 *   pointNote?: (key: string, x: number) => string | undefined,
	 *   legend?: boolean,
	 *   ariaLabel: string,
	 * }}
	 */
	let {
		categories = [],
		series,
		log = false,
		domain,
		height = 300,
		xLabel,
		yLabel,
		unit = '',
		formatY,
		hoverTitle,
		pointNote,
		legend = true,
		ariaLabel,
	} = $props();

	// Plot geometry in viewBox units; log mode needs room for formatted y ticks.
	const W = 720;
	const H = $derived(height);
	const M = $derived({ l: log ? 64 : 52, r: 16, t: 12, b: 44 });

	const locale = $derived(getLocale());

	/** Every series as (x, y) points: category mode places values at their index. */
	const plotted = $derived(series.map((s) => ({
		...s,
		pts: /** @type {[number, number][]} */ (s.points ?? (s.values ?? []).map((v, i) => [i, v])),
	})));

	/** Clean tick step for a maximum, aiming at four to six gridlines. */
	const yStep = $derived.by(() => {
		const max = Math.max(1, ...series.flatMap((s) => (s.values ?? []).filter(Number.isFinite)));
		return [1, 2, 5, 10, 20, 25, 50, 100].find((step) => max / step <= 5) ?? 100;
	});
	const yMax = $derived(Math.ceil(Math.max(1, ...series.flatMap((s) => (s.values ?? []).filter(Number.isFinite))) / yStep) * yStep);

	/** Log-mode domain in log10 units: the given one, else whole decades around all points. */
	const logDomain = $derived.by(() => {
		if (domain) return domain;
		const all = plotted.flatMap((s) => s.pts);
		const xs = all.map(([x]) => x);
		const ys = all.map(([, y]) => y);
		return {
			x: /** @type {[number, number]} */ ([Math.floor(Math.log10(Math.min(...xs, 1))), Math.ceil(Math.log10(Math.max(...xs, 10)))]),
			y: /** @type {[number, number]} */ ([Math.floor(Math.log10(Math.min(...ys, 1))), Math.ceil(Math.log10(Math.max(...ys, 1)))]),
		};
	});

	const xDom = $derived(log ? logDomain.x : [0, Math.max(categories.length - 1, 1)]);
	const yDom = $derived(log ? logDomain.y : [0, yMax]);

	/** @param {number} v */
	const tf = (v) => (log ? Math.log10(v) : v);

	/** @param {number} x */
	const sx = (x) => (!log && categories.length <= 1
		? M.l + (W - M.l - M.r) / 2
		: M.l + ((tf(x) - xDom[0]) / (xDom[1] - xDom[0])) * (W - M.l - M.r));
	/** @param {number} y */
	const sy = (y) => H - M.b - ((tf(y) - yDom[0]) / (yDom[1] - yDom[0])) * (H - M.t - M.b);

	/** @param {[number, number][]} pts */
	const linePath = (pts) => pts
		.map(([x, y], i) => (Number.isFinite(y) ? `${i && Number.isFinite(pts[i - 1][1]) ? 'L' : 'M'}${sx(x).toFixed(1)},${sy(y).toFixed(1)}` : ''))
		.join(' ');

	/** @param {number} v */
	const fmtNum = (v) => v.toLocaleString(locale);
	/** @param {number} v */
	const fmtY = (v) => (formatY ? formatY(v) : `${fmtNum(v)}${unit ? ` ${unit}` : ''}`);

	/** @param {number} from @param {number} to */
	const decades = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => 10 ** (from + i));

	const xTicks = $derived(log
		? decades(xDom[0], xDom[1]).map((x) => ({ x, label: fmtNum(x) }))
		: categories.map((label, x) => ({ x, label })));
	const yTicks = $derived(log
		? decades(yDom[0], yDom[1]).map((y) => ({ y, label: fmtY(y) }))
		: Array.from({ length: yMax / yStep + 1 }, (_, i) => i * yStep).map((y) => ({ y, label: formatY ? formatY(y) : String(y) })));

	/**
	 * Crosshair position (viewBox x) with the series rows under it.
	 * @type {{ x: number, title: string, rows: { key: string, label: string, color: string, dash: string, px: number, y: number, note?: string }[] } | null}
	 */
	let hover = $state(null);

	/** @param {(typeof plotted)[number]} s @param {[number, number]} p */
	const row = (s, [px, y]) => ({ key: s.key, label: s.label, color: s.color, dash: s.dash ?? '', px, y, note: pointNote?.(s.key, px) });

	/** @param {PointerEvent} e */
	function onPointerMove(e) {
		const svg = /** @type {SVGSVGElement} */ (e.currentTarget);
		const rect = svg.getBoundingClientRect();
		const x = ((e.clientX - rect.left) / rect.width) * W;

		if (!log) {
			const step = categories.length > 1 ? (W - M.l - M.r) / (categories.length - 1) : 1;
			const i = Math.min(categories.length - 1, Math.max(0, Math.round((x - M.l) / step)));
			hover = {
				x: sx(i),
				title: `${xLabel} ${categories[i]}`,
				rows: plotted.flatMap((s) => (Number.isFinite(s.pts[i]?.[1]) ? [row(s, s.pts[i])] : [])),
			};
			return;
		}

		if (x < M.l || x > W - M.r) { hover = null; return; }
		const t = xDom[0] + ((x - M.l) / (W - M.l - M.r)) * (xDom[1] - xDom[0]);
		// Nearest point in log space; past a curve's end there is nothing to show.
		const rows = plotted.flatMap((s) => {
			const last = s.pts.at(-1);
			if (!last || t > Math.log10(last[0]) + 0.05) return [];
			const p = s.pts.reduce((best, q) => (Math.abs(Math.log10(q[0]) - t) < Math.abs(Math.log10(best[0]) - t) ? q : best));
			return [row(s, p)];
		});
		const at = Math.round(10 ** t);
		hover = rows.length ? { x, title: hoverTitle?.(at) ?? `${xLabel} ${fmtNum(at)}`, rows } : null;
	}
</script>

<figure class="lc">
	{#if legend}
		<ul class="lc-legend">
			{#each series as s (s.key)}
				<li>
					<svg class="lc-key" viewBox="0 0 24 8" aria-hidden="true"><line x1="1" y1="4" x2="23" y2="4" stroke={s.color} stroke-dasharray={s.dash ?? ''} /></svg>
					{s.label}
				</li>
			{/each}
		</ul>
	{/if}

	<div class="lc-plot">
		<svg
			viewBox="0 0 {W} {H}"
			role="img"
			aria-label={ariaLabel}
			onpointermove={onPointerMove}
			onpointerleave={() => { hover = null; }}
		>
			<g class="lc-grid">
				{#each yTicks as t (t.y)}
					<line x1={M.l} x2={W - M.r} y1={sy(t.y)} y2={sy(t.y)} />
					<text class="lc-tick" x={M.l - 8} y={sy(t.y) + 4} text-anchor="end">{t.label}</text>
				{/each}
				{#each xTicks as t (t.x)}
					{#if log}<line x1={sx(t.x)} x2={sx(t.x)} y1={M.t} y2={H - M.b} />{/if}
					<text class="lc-tick" x={sx(t.x)} y={H - M.b + 18} text-anchor="middle">{t.label}</text>
				{/each}
			</g>
			<text class="lc-axis" x={(M.l + W - M.r) / 2} y={H - 6} text-anchor="middle">{xLabel}</text>
			<text class="lc-axis" transform="translate(14 {(M.t + H - M.b) / 2}) rotate(-90)" text-anchor="middle">{yLabel}{unit ? ` (${unit})` : ''}</text>

			{#if hover}
				<line class="lc-cross" x1={hover.x} x2={hover.x} y1={M.t} y2={H - M.b} />
			{/if}

			{#each plotted as s (s.key)}
				<path class="lc-line" class:lc-line--main={s.main} d={linePath(s.pts)} stroke={s.color} stroke-dasharray={s.dash ?? ''} />
			{/each}

			{#if hover}
				{#each hover.rows as r (r.key)}
					<circle class="lc-dot" cx={sx(r.px)} cy={sy(r.y)} r="4.5" fill={r.color} />
				{/each}
			{/if}
		</svg>

		{#if hover}
			<div class="lc-tip" class:lc-tip--left={hover.x > W * 0.6} style:left="{(hover.x / W) * 100}%">
				<span class="lc-tip-title">{hover.title}</span>
				{#each hover.rows as r (r.key)}
					<span class="lc-tip-row">
						<svg class="lc-key" viewBox="0 0 24 8" aria-hidden="true"><line x1="1" y1="4" x2="23" y2="4" stroke={r.color} stroke-dasharray={r.dash} /></svg>
						<strong>{fmtY(r.y)}</strong> {r.label}{#if r.note}&nbsp;· <code>{r.note}</code>{/if}
					</span>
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

		&.lc-line--main { stroke-width: 2.75; }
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

		& code {
			font-family: var(--font-mono);
			color: var(--ink-eva);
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

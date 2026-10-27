<script>
	/** @typedef {{ value: number, label: string, detail?: string }} StripPoint */

	/**
	 * Dot strip for repeated protocol runs on the parchment sheet: one dot per
	 * run along a single value axis, drawn over the check's fail/warn/pass bands,
	 * with the mean as a vertical rule. Dots with near-equal values stack into
	 * lanes instead of overlapping. Each dot carries its own hover/focus tooltip
	 * and hands its index to `onSelect` (the section jumps to the run's table
	 * row, which keeps every value readable without the tooltip).
	 *
	 * @type {{
	 *   scale: import('./validation.data.js').ThresholdScale,
	 *   points: StripPoint[],
	 *   mean?: number | null,
	 *   meanLabel?: string,
	 *   axisLabel: string,
	 *   ariaLabel: string,
	 *   onSelect: (index: number) => void,
	 * }}
	 */
	let { scale, points, mean = null, meanLabel = '', axisLabel, ariaLabel, onSelect } = $props();

	const unit = $derived(scale.unit ? ` ${scale.unit}` : '');

	// Plot geometry in viewBox units.
	const W = 720;
	const M = { l: 16, r: 16, t: 26, b: 40 };
	const R = 5;
	const LANE = 2 * R + 4;

	// The domain grows past the scale's own range (in steps of 5) so no run is clipped.
	const domain = $derived(/** @type {[number, number]} */ ([
		scale.domain[0],
		Math.max(scale.domain[1], Math.ceil(Math.max(0, ...points.map((p) => p.value)) / 5) * 5),
	]));

	/** @param {number} v */
	const sx = (v) => M.l + ((v - domain[0]) / (domain[1] - domain[0])) * (W - M.l - M.r);

	// Greedy lane packing: each dot takes the lowest lane whose last dot is far enough left.
	const placed = $derived.by(() => {
		/** @type {number[]} */
		const laneEnds = [];
		return points
			.map((p, i) => ({ ...p, i, x: sx(p.value) }))
			.sort((a, b) => a.x - b.x)
			.map((p) => {
				let lane = laneEnds.findIndex((end) => p.x - end >= 2 * R + 2);
				if (lane === -1) lane = laneEnds.length;
				laneEnds[lane] = p.x;
				return { ...p, lane };
			});
	});

	const lanes = $derived(Math.max(1, ...placed.map((p) => p.lane + 1)));
	const plotH = $derived(Math.max(48, lanes * LANE + 16));
	const H = $derived(M.t + plotH + M.b);
	const baseline = $derived(M.t + plotH);

	const bands = $derived(scale.zones.map((zone, i) => {
		const from = i === 0 ? domain[0] : Math.min(scale.zones[i - 1].upTo, domain[1]);
		const to = Math.min(zone.upTo, domain[1]);
		return { level: zone.level, x: sx(from), w: sx(to) - sx(from) };
	}).filter((b) => b.w > 0));

	const ticks = $derived(Array.from({ length: Math.floor((domain[1] - domain[0]) / 5) + 1 }, (_, i) => domain[0] + i * 5));

	/** @type {number | null} */
	let hovered = $state(null);
	const tip = $derived(hovered == null ? null : placed.find((p) => p.i === hovered) ?? null);
</script>

<figure class="strip">
	<div class="strip-plot">
		<svg viewBox="0 0 {W} {H}" role="img" aria-label={ariaLabel}>
			{#each bands as b, i (i)}
				<rect class="strip-band strip-band--{b.level}" x={b.x + (i ? 1 : 0)} y={M.t} width={b.w - (i ? 1 : 0)} height={plotH} />
			{/each}

			<line class="strip-axis" x1={M.l} x2={W - M.r} y1={baseline} y2={baseline} />
			{#each ticks as t (t)}
				<line class="strip-tick" x1={sx(t)} x2={sx(t)} y1={baseline} y2={baseline + 4} />
				<text class="strip-tick-label" x={sx(t)} y={baseline + 17} text-anchor="middle">{t}</text>
			{/each}
			<text class="strip-axis-label" x={(M.l + W - M.r) / 2} y={H - 4} text-anchor="middle">{axisLabel}{unit ? ` (${scale.unit})` : ''}</text>

			{#if mean != null}
				<line class="strip-mean" x1={sx(mean)} x2={sx(mean)} y1={M.t - 6} y2={baseline} />
				<text
					class="strip-mean-label"
					x={sx(mean)}
					y={M.t - 10}
					text-anchor={sx(mean) > W * 0.85 ? 'end' : sx(mean) < W * 0.15 ? 'start' : 'middle'}
				>{meanLabel}</text>
			{/if}

			{#each placed as p (p.i)}
				{@const cy = baseline - 10 - p.lane * LANE}
				<g
					class="strip-point"
					class:is-hovered={hovered === p.i}
					role="button"
					tabindex="0"
					aria-label="{p.label}: {p.value}{unit}{p.detail ? ` · ${p.detail}` : ''}"
					onclick={() => onSelect(p.i)}
					onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(p.i); } }}
					onpointerenter={() => { hovered = p.i; }}
					onpointerleave={() => { hovered = null; }}
					onfocus={() => { hovered = p.i; }}
					onblur={() => { hovered = null; }}
				>
					<circle class="strip-hit" cx={p.x} {cy} r="12" />
					<circle class="strip-dot" cx={p.x} {cy} r={R} />
				</g>
			{/each}
		</svg>

		{#if tip}
			<div
				class="strip-tip"
				class:strip-tip--left={tip.x > W * 0.6}
				style:left="{(tip.x / W) * 100}%"
				style:top="{((baseline - 10 - tip.lane * LANE) / H) * 100}%"
			>
				<strong>{tip.value}{unit}</strong>
				<span>{tip.label}</span>
				{#if tip.detail}<span class="strip-tip-detail">{tip.detail}</span>{/if}
			</div>
		{/if}
	</div>
</figure>

<style>
	/* Takes a full line when placed in a wrapping flex row (protocol bodies). */
	.strip {
		flex: 1 1 100%;
		min-width: 0;
		margin: 0;
	}

	.strip-plot {
		position: relative;

		& svg {
			display: block;
			width: 100%;
			height: auto;
			overflow: visible;
		}
	}

	.strip-band--fail { fill: color-mix(in srgb, var(--red) 12%, var(--parch)); }
	.strip-band--warn { fill: color-mix(in srgb, var(--gold) 16%, var(--parch)); }
	.strip-band--pass { fill: color-mix(in srgb, var(--green) 10%, var(--parch)); }

	.strip-axis,
	.strip-tick {
		stroke: var(--parch-dk);
		stroke-width: 1;
	}

	.strip-tick-label,
	.strip-axis-label {
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		fill: var(--ink-f);
	}

	.strip-axis-label {
		font-family: var(--font-smallcaps);
		letter-spacing: .06em;
	}

	.strip-mean {
		stroke: var(--ink);
		stroke-width: 2;
		stroke-linecap: round;
	}

	.strip-mean-label {
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		font-weight: 700;
		fill: var(--ink);
	}

	.strip-point {
		cursor: pointer;
		outline: none;

		&:focus-visible .strip-dot {
			stroke: var(--ink);
		}
	}

	.strip-hit {
		fill: transparent;
	}

	.strip-dot {
		fill: var(--ink-l);
		stroke: var(--parch);
		stroke-width: 2;
		transition: fill var(--t-fast);

		.strip-point.is-hovered & {
			fill: var(--ink);
			stroke: var(--gold);
		}
	}

	.strip-tip {
		position: absolute;
		z-index: 1;
		display: flex;
		flex-direction: column;
		gap: .1rem;
		min-width: 9rem;
		margin-left: 14px;
		padding: .4rem .6rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-sm);
		background: var(--parch-l);
		box-shadow: var(--shadow-sm);
		font-size: var(--text-xs);
		line-height: 1.35;
		color: var(--ink-l);
		pointer-events: none;
		transform: translateY(-50%);

		& strong {
			font-family: var(--font-mono);
			color: var(--ink);
		}

		&.strip-tip--left {
			margin-left: -14px;
			transform: translate(-100%, -50%);
		}
	}

	.strip-tip-detail {
		color: var(--ink-f);
	}
</style>

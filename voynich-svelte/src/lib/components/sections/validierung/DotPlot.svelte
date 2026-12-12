<script>
	import { getLocale } from '$lib/i18n/locale.svelte.js';

	/**
	 * @typedef {{ entity: string, measure?: string, value: number, lo?: number, hi?: number, name?: string }} DotPoint
	 * @typedef {{ label: string, points: DotPoint[], emphasis?: boolean }} DotRow
	 * @typedef {{ label: string, color: string }} DotEntity
	 * @typedef {{ label: string, hollow?: boolean }} DotMeasure
	 */

	/**
	 * Dot plot for the parchment sheet: one row per corpus (or stratum), dots on
	 * a shared value axis, coloured by entity (corpus) and shaped by measure
	 * (filled / hollow). With `connect`, points of the same entity in a row are
	 * joined into a dumbbell. Emphasised rows carry their values as direct
	 * labels; every dot names its value on hover. A point with `lo` and `hi` draws
	 * that interval behind its dot; `marker` rules a reference value across all
	 * rows. `legend={false}` drops the legend where the row labels already name
	 * the series.
	 *
	 * @type {{
	 *   rows: DotRow[],
	 *   entities: Record<string, DotEntity>,
	 *   measures?: Record<string, DotMeasure>,
	 *   connect?: boolean,
	 *   domain?: [number, number],
	 *   step: number,
	 *   digits?: number,
	 *   axisLabel: string,
	 *   ariaLabel: string,
	 *   marker?: number,
	 *   legend?: boolean,
	 * }}
	 */
	let { rows, entities, measures = {}, connect = false, domain, step, digits = 3, axisLabel, ariaLabel, marker, legend = true } = $props();

	const values = $derived(rows
		.flatMap((r) => r.points.flatMap((p) => [p.value, p.lo, p.hi]))
		.concat(marker)
		.filter((v) => Number.isFinite(v))
		.map(Number));

	// Without an explicit domain, pad the data range out to whole steps.
	const range = $derived(domain ?? /** @type {[number, number]} */ ([
		Math.floor(Math.min(...values) / step) * step,
		Math.ceil(Math.max(...values) / step) * step,
	]));

	const ticks = $derived(Array.from(
		{ length: Math.round((range[1] - range[0]) / step) + 1 },
		(_, i) => +(range[0] + i * step).toFixed(6),
	));

	/** @param {number} v */
	const pos = (v) => ((v - range[0]) / (range[1] - range[0])) * 100;

	/** @param {number} v */
	const fmt = (v) => v.toLocaleString(getLocale(), { minimumFractionDigits: digits, maximumFractionDigits: digits });
	/** @param {number} v */
	const fmtTick = (v) => v.toLocaleString(getLocale(), { maximumFractionDigits: digits });

	/** Entities and measures that actually occur, for the legend. */
	const usedEntities = $derived([...new Set(rows.flatMap((r) => r.points.map((p) => p.entity)))]);
	const usedMeasures = $derived([...new Set(rows.flatMap((r) => r.points.flatMap((p) => (p.measure ? [p.measure] : []))))]);

	/** @param {DotRow} row */
	function segments(row) {
		if (!connect) return [];
		const entityKeys = [...new Set(row.points.map((p) => p.entity))];
		return entityKeys.flatMap((entity) => {
			const v = row.points.filter((p) => p.entity === entity).map((p) => p.value);
			return v.length > 1 ? [{ entity, from: Math.min(...v), to: Math.max(...v) }] : [];
		});
	}
</script>

<figure class="dp" aria-label={ariaLabel}>
	{#if legend}
		<ul class="dp-legend">
			{#each usedEntities as key (key)}
				<li><span class="dp-swatch" style:background={entities[key]?.color} aria-hidden="true"></span>{entities[key]?.label ?? key}</li>
			{/each}
			{#each usedMeasures as key (key)}
				<li><span class="dp-shape" class:dp-shape--hollow={measures[key]?.hollow} aria-hidden="true"></span>{measures[key]?.label ?? key}</li>
			{/each}
		</ul>
	{/if}

	<div class="dp-grid" role="list">
		{#each rows as row, ri (ri)}
			<div class="dp-row" class:dp-row--emphasis={row.emphasis} role="listitem">
				<span class="dp-label">{row.label}</span>
				<span class="dp-track">
					{#each ticks as t (t)}
						<span class="dp-gridline" style:left="{pos(t)}%" aria-hidden="true"></span>
					{/each}
					{#if marker != null}
						<span class="dp-marker" style:left="{pos(marker)}%" aria-hidden="true"></span>
					{/if}
					{#each row.points as p, pi (pi)}
						{#if p.lo != null && p.hi != null}
							<span
								class="dp-range"
								style:left="{pos(p.lo)}%"
								style:width="{pos(p.hi) - pos(p.lo)}%"
								style:background={entities[p.entity]?.color}
								title="{entities[p.entity]?.label ?? p.entity}: {fmt(p.lo)} … {fmt(p.hi)}"
							></span>
						{/if}
					{/each}
					{#each segments(row) as seg (seg.entity)}
						<span
							class="dp-link"
							style:left="{pos(seg.from)}%"
							style:width="{pos(seg.to) - pos(seg.from)}%"
							style:background={entities[seg.entity]?.color}
							aria-hidden="true"
						></span>
					{/each}
					{#each row.points as p, pi (pi)}
						{#if Number.isFinite(p.value)}
							{@const series = p.name ?? entities[p.entity]?.label ?? p.entity}
							{@const interval = p.lo != null && p.hi != null ? ` (${fmt(p.lo)} … ${fmt(p.hi)})` : ''}
							{@const label = `${series}${p.measure ? ` · ${measures[p.measure]?.label ?? p.measure}` : ''}: ${fmt(p.value)}${interval}`}
							<span
								class="dp-dot"
								class:dp-dot--hollow={p.measure && measures[p.measure]?.hollow}
								style:left="{pos(p.value)}%"
								style:--dp-color={entities[p.entity]?.color}
								title={label}
								role="img"
								aria-label={label}
							></span>
							{#if row.emphasis}
								<span class="dp-value" style:left="{pos(p.value)}%" aria-hidden="true">{fmt(p.value)}</span>
							{/if}
						{/if}
					{/each}
				</span>
			</div>
		{/each}

		<div class="dp-row dp-row--axis" aria-hidden="true">
			<span class="dp-label"></span>
			<span class="dp-track">
				{#each ticks as t (t)}
					<span class="dp-tick" style:left="{pos(t)}%">{fmtTick(t)}</span>
				{/each}
			</span>
		</div>
		<div class="dp-row dp-row--axis" aria-hidden="true">
			<span class="dp-label"></span>
			<span class="dp-axis-label">{axisLabel}</span>
		</div>
	</div>
</figure>

<style>
	.dp {
		margin: 0 0 1rem;
	}

	.dp-legend {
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

	.dp-swatch {
		width: .75rem;
		height: .75rem;
		border-radius: var(--radius-full);
	}

	.dp-shape {
		width: .75rem;
		height: .75rem;
		border: 2px solid var(--ink-l);
		border-radius: var(--radius-full);
		background: var(--ink-l);

		&.dp-shape--hollow {
			background: var(--parch);
		}
	}

	.dp-grid {
		display: grid;
		grid-template-columns: var(--dp-cols, minmax(8rem, 20rem) minmax(12rem, 1fr));
		column-gap: 1rem;

		@media (max-width: 640px) {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	.dp-row {
		display: grid;
		grid-column: 1 / -1;
		grid-template-columns: subgrid;
		align-items: center;
		min-height: 1.9rem;

		@media (max-width: 640px) {
			grid-template-columns: minmax(0, 1fr);
		}

		&.dp-row--emphasis {
			min-height: 2.6rem;

			& .dp-label { color: var(--ink); font-weight: 600; }
		}

		&.dp-row--axis {
			min-height: 0;
		}
	}

	.dp-label {
		font-size: var(--text-xs);
		line-height: 1.3;
		color: var(--ink-l);

		.dp-row--axis & {
			@media (max-width: 640px) { display: none; }
		}
	}

	.dp-track {
		position: relative;
		height: 1.9rem;

		.dp-row--emphasis & {
			height: 2.6rem;
		}

		.dp-row--axis & {
			height: 1.2rem;
		}
	}

	.dp-gridline {
		position: absolute;
		inset-block: 0;
		width: 1px;
		background: var(--parch-d);
	}

	.dp-marker {
		position: absolute;
		inset-block: 0;
		width: 2px;
		background: var(--ink-f);
		transform: translateX(-50%);
	}

	.dp-range {
		position: absolute;
		bottom: .75rem;
		height: .4rem;
		border-radius: var(--radius-full);
		opacity: .35;
	}

	.dp-link {
		position: absolute;
		bottom: calc(.95rem - 1px);
		height: 2px;
		opacity: .55;
	}

	/* Dots sit on the row's lower line, leaving room for direct labels above. */
	.dp-dot {
		position: absolute;
		bottom: .95rem;
		width: .8rem;
		height: .8rem;
		border: 2px solid var(--dp-color);
		border-radius: var(--radius-full);
		background: var(--dp-color);
		box-shadow: 0 0 0 2px var(--parch);
		transform: translate(-50%, 50%);

		&.dp-dot--hollow {
			background: var(--parch);
		}
	}

	.dp-value {
		position: absolute;
		bottom: 1.55rem;
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		font-weight: 700;
		line-height: 1;
		color: var(--ink);
		white-space: nowrap;
		transform: translateX(-50%);
	}

	.dp-tick {
		position: absolute;
		top: .2rem;
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		color: var(--ink-f);
		transform: translateX(-50%);
	}

	.dp-axis-label {
		font-family: var(--font-smallcaps);
		font-size: var(--text-2xs);
		letter-spacing: .06em;
		color: var(--ink-f);
		text-align: center;
	}

	/* Opt out of the global prose-list marker and spacing (app.css `ul li`). */
	.dp-legend > li {
		margin: 0;

		&::before { content: none; }
	}
</style>

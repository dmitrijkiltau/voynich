<script>
	/**
	 * Bullet scale: the check's fail/warn/pass zones as a segmented track, with
	 * a marker at the current value. Values outside the domain are pinned to the
	 * nearest edge. `labels` adds a legend naming each zone (left to right), so
	 * the zones never rely on colour alone.
	 *
	 * @type {{
	 *   scale: import('./validation.data.js').ThresholdScale,
	 *   value?: number | null,
	 *   valueLabel?: string,
	 *   labels?: Partial<Record<'pass'|'warn'|'fail', string>>,
	 *   ticks?: boolean,
	 *   tone?: 'dark' | 'light',
	 * }}
	 */
	let { scale, value = null, valueLabel = '', labels, ticks = true, tone = 'dark' } = $props();

	const [min, max] = $derived(scale.domain);

	/** @param {number} v */
	const pos = (v) => ((Math.min(Math.max(v, min), max) - min) / (max - min)) * 100;

	const segments = $derived(scale.zones.map((zone, i) => {
		const from = i === 0 ? min : Math.min(scale.zones[i - 1].upTo, max);
		const to = Math.min(zone.upTo, max);
		return { level: zone.level, left: pos(from), width: pos(to) - pos(from), to };
	}).filter((s) => s.width > 0));

	// Inner zone boundaries, labelled under the track.
	const bounds = $derived(segments.slice(0, -1).map((s) => s.to));

	const hasValue = $derived(value != null && Number.isFinite(value));

	const legend = $derived(labels
		? [...new Set(segments.map((s) => s.level))].flatMap((level) => (labels[level] ? [{ level, text: labels[level] }] : []))
		: []);
</script>

<span class="ts ts--{tone}" class:ts--ticks={ticks} class:ts--labelled={hasValue && valueLabel}>
	<span class="ts-bar" aria-hidden="true">
		<span class="ts-track">
			{#each segments as s, i (i)}
				<span class="ts-zone ts-zone--{s.level}" style:left="{s.left}%" style:width="{s.width}%"></span>
			{/each}
		</span>
		{#if hasValue}
			{@const left = pos(/** @type {number} */ (value))}
			<span class="ts-marker" style:left="{left}%"></span>
			{#if valueLabel}
				<span class="ts-value" class:ts-value--end={left > 75} class:ts-value--start={left < 25} style:left="{left}%">{valueLabel}</span>
			{/if}
		{/if}
		{#if ticks}
			{#each bounds as b (b)}
				<span class="ts-tick" style:left="{pos(b)}%">{b}</span>
			{/each}
		{/if}
	</span>
	{#if legend.length}
		<span class="ts-legend">
			{#each legend as item (item.level)}
				<span class="ts-legend-item"><span class="ts-swatch ts-zone--{item.level}" aria-hidden="true"></span>{item.text}</span>
			{/each}
		</span>
	{/if}
</span>

<style>
	.ts {
		--ts-fail: color-mix(in srgb, var(--red) 70%, var(--dark-surface));
		--ts-warn: color-mix(in srgb, var(--gold) 70%, var(--dark-surface));
		--ts-pass: color-mix(in srgb, var(--green) 80%, var(--dark-text) 20%);
		--ts-track: var(--dark-border);
		--ts-marker: var(--dark-text);
		--ts-ring: var(--dark-surface);
		--ts-text: var(--dark-text-mid);
		--ts-strong: var(--dark-text);
		--ts-h: .35rem;

		position: relative;
		display: block;
		padding-block: .3rem;

		&.ts--light {
			--ts-fail: color-mix(in srgb, var(--red) 75%, var(--parch));
			--ts-warn: color-mix(in srgb, var(--gold) 75%, var(--parch));
			--ts-pass: color-mix(in srgb, var(--green) 75%, var(--parch));
			--ts-track: var(--parch-d);
			--ts-marker: var(--ink);
			--ts-ring: var(--parch);
			--ts-text: var(--ink-f);
			--ts-strong: var(--ink);
			--ts-h: .5rem;
		}

		&.ts--labelled {
			padding-top: 1.5rem;
		}
	}

	.ts-bar {
		position: relative;
		display: block;

		.ts--ticks & {
			margin-bottom: 1.15rem;
		}
	}

	/* Clips the zones to the rounded track; the marker sits outside so it can overhang. */
	.ts-track {
		position: relative;
		display: block;
		height: var(--ts-h);
		overflow: hidden;
		border-radius: var(--radius-full);
		background: var(--ts-track);
	}

	.ts-zone {
		position: absolute;
		inset-block: 0;
	}

	/* A 2px surface gap separates touching zones. */
	.ts-zone + .ts-zone {
		border-left: 2px solid var(--ts-ring);
	}

	.ts-zone--fail { background: var(--ts-fail); }
	.ts-zone--warn { background: var(--ts-warn); }
	.ts-zone--pass { background: var(--ts-pass); }

	.ts-marker {
		position: absolute;
		top: 50%;
		width: calc(var(--ts-h) + .4rem);
		height: calc(var(--ts-h) + .4rem);
		border: 2px solid var(--ts-ring);
		border-radius: var(--radius-full);
		background: var(--ts-marker);
		transform: translate(-50%, -50%);
	}

	.ts-value {
		position: absolute;
		bottom: calc(100% + .35rem);
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		font-weight: 700;
		line-height: 1;
		color: var(--ts-strong);
		white-space: nowrap;
		transform: translateX(-50%);

		&.ts-value--start { transform: translateX(-.5rem); }
		&.ts-value--end { transform: translateX(calc(-100% + .5rem)); }
	}

	.ts-tick {
		position: absolute;
		top: calc(100% + .3rem);
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		line-height: 1;
		color: var(--ts-text);
		transform: translateX(-50%);
	}

	.ts-legend {
		display: flex;
		flex-wrap: wrap;
		gap: .25rem 1.1rem;
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .04em;
		color: var(--ts-text);
	}

	.ts-legend-item {
		display: inline-flex;
		align-items: center;
		gap: .4rem;
	}

	.ts-swatch {
		width: .75rem;
		height: .5rem;
		border-radius: var(--radius-sm);
	}
</style>

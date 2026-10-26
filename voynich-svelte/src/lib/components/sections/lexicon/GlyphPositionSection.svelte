<script>
	import Section from '$lib/components/Section.svelte';
	import { SvelteURLSearchParams } from 'svelte/reactivity';
	import { tt } from '$lib/i18n/locale.svelte.js';
	import { toVoynichFont } from '$lib/eva-utils.js';
	import { DEFAULT_BINS, FREQUENCY_BANDS, frequencyBand } from './glyph-position.utils.js';

	/** @typedef {import('./glyph-position.utils.js').GlyphPositionRow} GlyphPositionRow */
	/** @typedef {{ id: string, label: string, min: number, max: number | null }} LengthOption */

	/** Exact word lengths 2–9 cover nearly the whole corpus; longer words are pooled. */
	const LENGTH_OPTIONS = /** @type {LengthOption[]} */ ([
		{ id: 'all', label: '', min: 1, max: null },
		...[2, 3, 4, 5, 6, 7, 8, 9].map((n) => ({ id: String(n), label: String(n), min: n, max: n })),
		{ id: '10+', label: '10+', min: 10, max: null },
	]);

	const LANG_OPTIONS = /** @type {const} */ (['all', 'A', 'B']);

	/**
	 * `toolbar` is bound by the page to receive the filter controls snippet, so
	 * they render inside the page's ToolShell bar while still driving this
	 * section's state.
	 * @type {{ toolbar?: import('svelte').Snippet }}
	 */
	// eslint-disable-next-line no-useless-assignment -- the bound value is read by the parent
	let { toolbar = $bindable() } = $props();
	// eslint-disable-next-line no-useless-assignment -- hands the snippet up to the page
	toolbar = controlsToolbar;

	// Plot geometry in viewBox units; the SVG stretches to its panel width.
	const W = 300;
	const H = 60;

	let lengthId = $state('all');
	let lang = $state(/** @type {'all' | 'A' | 'B'} */ ('all'));
	let uncertain = $state(false);

	/** @type {GlyphPositionRow[]} */
	let rows = $state([]);
	let meta = $state(/** @type {{ wordCount: number, glyphCount: number, lengthHistogram: Record<number, number> } | null} */ (null));
	let bins = $state(DEFAULT_BINS);
	let loading = $state(true);
	let error = $state('');

	const lengthOption = $derived(LENGTH_OPTIONS.find((o) => o.id === lengthId) ?? LENGTH_OPTIONS[0]);
	/** A single word length plots glyph slots instead of relative position. */
	const slotMode = $derived(lengthOption.min === lengthOption.max);

	/** Guards against out-of-order responses when filters change quickly. */
	let requestId = 0;

	async function loadData() {
		const id = ++requestId;
		const params = new SvelteURLSearchParams({ lang, minLength: String(lengthOption.min) });
		if (lengthOption.max != null) params.set('maxLength', String(lengthOption.max));
		if (uncertain) params.set('uncertain', '1');

		loading = true;
		error = '';
		try {
			const res = await fetch(`/api/lexicon/positions?${params}`);
			if (!res.ok) throw new Error((await res.json()).error || tt('freq.error'));
			const json = await res.json();
			if (id !== requestId) return;
			rows = json.data;
			meta = json.meta;
			bins = json.params.bins;
		} catch (e) {
			if (id !== requestId) return;
			error = /** @type {Error} */ (e).message;
			rows = [];
		} finally {
			if (id === requestId) loading = false;
		}
	}

	$effect(() => {
		loadData();
	});

	/** @param {number} i @param {number} n */
	function binX(i, n) {
		return n > 1 ? (i / (n - 1)) * W : W / 2;
	}

	/**
	 * Closed area path over the bins, scaled to the panel's own peak.
	 * @param {number[]} counts
	 */
	function areaPath(counts) {
		const peak = Math.max(...counts, 1);
		const pts = counts.map((c, i) => `L${binX(i, counts.length).toFixed(1)},${(H - (c / peak) * (H - 2)).toFixed(1)}`);
		return `M0,${H} ${pts.join(' ')} L${W},${H} Z`;
	}

	/** @param {LengthOption} option */
	function lengthHint(option) {
		if (!meta || option.min !== option.max) return undefined;
		return tt('pos.length.hint', { n: (meta.lengthHistogram[option.min] ?? 0).toLocaleString(), len: option.min });
	}

	/** @param {number} share */
	const formatShare = (share) => share.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

	const legend = $derived(
		[...FREQUENCY_BANDS, null].map((upper, i) => {
			const lower = FREQUENCY_BANDS[i - 1];
			if (lower == null) return `< ${upper} %`;
			if (upper == null) return `≥ ${lower} %`;
			return `${lower}–${upper} %`;
		}),
	);
</script>

<!-- Filter controls: rendered by the page inside its ToolShell bar (see `toolbar` prop). -->
{#snippet controlsToolbar()}
	<div class="gp-controls">
		<div class="gp-field">
			<span id="gp-length-label">{tt('pos.length')}</span>
			<div class="gp-seg" role="group" aria-labelledby="gp-length-label">
				{#each LENGTH_OPTIONS as option (option.id)}
					<button
						aria-pressed={lengthId === option.id}
						title={lengthHint(option)}
						onclick={() => { lengthId = option.id; }}
					>{option.label || tt('pos.length.all')}</button>
				{/each}
			</div>
		</div>

		<div class="gp-field">
			<span id="gp-lang-label">{tt('pos.lang')}</span>
			<div class="gp-seg" role="group" aria-labelledby="gp-lang-label">
				{#each LANG_OPTIONS as option (option)}
					<button aria-pressed={lang === option} onclick={() => { lang = option; }}>
						{option === 'all' ? tt('pos.lang.all') : option}
					</button>
				{/each}
			</div>
		</div>

		<label class="gp-field gp-check">
			<input type="checkbox" bind:checked={uncertain} />
			{tt('pos.uncertain')}
		</label>

		{#if meta}
			<span class="gp-summary">{tt('pos.summary', { words: meta.wordCount.toLocaleString(), glyphs: meta.glyphCount.toLocaleString() })}</span>
		{/if}
	</div>
{/snippet}

<!-- Mounted only while the lexicon page's "Glyph positions" view is active, so the data is fetched on demand. -->
<Section id="lexicon-positions" full paddingTop="0" paddingBottom="0">
	<div class="gp-lab">
		<div class="gp-head">
			<h2 class="gp-title">{tt('pos.title')}</h2>
			<p class="gp-intro">{tt('pos.intro')}</p>
		</div>

		{#if error}
			<p class="gp-status gp-status--error">{error}</p>
		{:else if loading && !rows.length}
			<p class="gp-status">{tt('freq.loading')}</p>
		{:else if !rows.length}
			<p class="gp-status">{tt('pos.empty')}</p>
		{:else}
			<div class="gp-grid" class:gp-grid--loading={loading} style:--gp-rows={Math.ceil(rows.length / 2)}>
				{#each rows as row (row.glyph)}
					<figure class="gp-panel">
						<figcaption class="gp-glyph">
							<span class="gp-voy" aria-hidden="true">{toVoynichFont(row.glyph)}</span>
							<span class="gp-eva">{row.glyph}</span>
						</figcaption>
						<div class="gp-plot">
							<div class="gp-stats">
								<span>{tt('pos.occurrences', { n: row.count.toLocaleString() })}</span>
								<span>{formatShare(row.share)} %</span>
							</div>
							<svg
								viewBox="0 0 {W} {H}"
								preserveAspectRatio="none"
								role="img"
								aria-label={tt('pos.chartLabel', { glyph: row.glyph, n: row.count.toLocaleString(), share: formatShare(row.share) })}
							>
								<path class="gp-area" d={areaPath(row.bins)} style:fill="var(--heat-{frequencyBand(row.share) + 1})" />
								{#each row.bins as count, i (i)}
									{@const step = W / Math.max(1, row.bins.length - 1)}
									<rect class="gp-hit" x={binX(i, row.bins.length) - step / 2} y="0" width={step} height={H}>
										<title>{tt('pos.bin', {
											glyph: row.glyph,
											i: i + 1,
											bins,
											n: count.toLocaleString(),
											pct: formatShare(row.count ? (count / row.count) * 100 : 0),
										})}</title>
									</rect>
								{/each}
							</svg>
							<div class="gp-axis" aria-hidden="true">
								<span>{slotMode ? tt('pos.axis.slot', { i: 1 }) : tt('pos.axis.start')}</span>
								<span>{slotMode ? tt('pos.axis.slot', { i: bins }) : tt('pos.axis.end')}</span>
							</div>
						</div>
					</figure>
				{/each}
			</div>

			<div class="gp-legend">
				<span class="gp-legend-title">{tt('pos.legend')}</span>
				<ol class="gp-ramp">
					{#each legend as label, i (label)}
						<li><span class="gp-swatch" style:background="var(--heat-{i + 1})"></span>{label}</li>
					{/each}
				</ol>
			</div>

			<div class="gp-notes">
				<p>{tt('pos.note.position', { bins: DEFAULT_BINS })}</p>
				<p>{tt('pos.note.groups')}</p>
				<p>{tt('pos.note.font')}</p>
			</div>
		{/if}
	</div>
</Section>

<style>
	.gp-lab {
		padding: 1.25rem 2.5rem 2rem;
		background: var(--dark-bg);
		color: var(--dark-text);

		@media (max-width: 1200px) { padding-inline: 1.8rem; }
		@media (max-width: 760px) { padding: 1rem; }
	}

	.gp-head {
		margin-bottom: 1.25rem;
	}

	.gp-title {
		margin: 0 0 .35rem;
		font-family: var(--font-display);
		font-size: var(--text-lg);
		font-weight: 400;
		color: var(--dark-text);
	}

	.gp-intro {
		margin: 0;
		max-width: 60rem;
		font-size: var(--text-sm);
		line-height: 1.55;
		color: var(--dark-text-dim);
	}

	/* ── Controls (rendered inside the page's tool bar) ── */

	.gp-controls {
		flex: 1;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: .4rem 1.2rem;
		min-width: 0;
	}

	.gp-field {
		display: inline-flex;
		align-items: center;
		gap: .5rem;
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .04em;
		color: var(--dark-text-mid);
		white-space: nowrap;
	}

	.gp-check {
		cursor: pointer;

		& input {
			accent-color: var(--gold);
			cursor: pointer;
		}
	}

	.gp-seg {
		display: inline-flex;
		flex-wrap: wrap;
		border: 1px solid var(--dark-border);
		border-radius: var(--radius-full);
		overflow: hidden;

		& button {
			min-width: 2rem;
			padding: 2px 10px;
			border: none;
			background: transparent;
			color: var(--dark-text-mid);
			font-family: var(--font-mono);
			font-size: var(--text-2xs);
			cursor: pointer;
			transition: background var(--t-fast), color var(--t-fast);

			&:hover { color: var(--dark-text); }

			&[aria-pressed='true'] {
				color: var(--dark-text);
				background: color-mix(in srgb, var(--gold) 28%, var(--dark-surface));
			}

			& + button { border-left: 1px solid var(--dark-border); }
		}
	}

	.gp-summary {
		margin-left: auto;
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		color: var(--dark-text-dim);
	}

	.gp-status {
		margin: 0;
		padding: 1.5rem 1rem;
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		color: var(--dark-text-mid);
		text-align: center;

		&.gp-status--error { color: color-mix(in srgb, var(--red) 45%, var(--dark-text)); }
	}

	/* Two columns read top-to-bottom (alphabetical per column), one column on narrow screens. */
	.gp-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		grid-template-rows: repeat(var(--gp-rows), auto);
		grid-auto-flow: column;
		gap: .9rem 2.5rem;
		transition: opacity var(--t-norm);

		&.gp-grid--loading { opacity: .55; }

		@media (max-width: 900px) {
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: none;
			grid-auto-flow: row;
		}
	}

	.gp-panel {
		display: grid;
		grid-template-columns: 4.5rem minmax(0, 1fr);
		gap: .75rem;
		margin: 0;
		padding-bottom: .9rem;
		border-bottom: 1px solid color-mix(in srgb, var(--dark-border) 55%, transparent);
	}

	.gp-glyph {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: .1rem;
	}

	.gp-voy {
		font-family: var(--font-voynich);
		font-size: var(--text-xl);
		line-height: 1.5;
		color: var(--dark-text);
		white-space: nowrap;
	}

	.gp-eva {
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		color: var(--dark-text-dim);
	}

	.gp-plot {
		min-width: 0;

		& svg {
			display: block;
			width: 100%;
			height: 4rem;
			overflow: visible;
		}
	}

	.gp-stats,
	.gp-axis {
		display: flex;
		justify-content: space-between;
		gap: .5rem;
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
	}

	.gp-stats {
		margin-bottom: .3rem;
		color: var(--dark-text-dim);
	}

	.gp-axis {
		margin-top: .2rem;
		color: var(--dark-text-mid);
	}

	.gp-area {
		stroke: var(--dark-text-dim);
		stroke-width: 1;
		stroke-linejoin: round;
		vector-effect: non-scaling-stroke;
	}

	.gp-hit {
		fill: transparent;
		transition: fill var(--t-fast);

		&:hover { fill: color-mix(in srgb, var(--dark-text) 10%, transparent); }
	}

	.gp-legend {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: .5rem 1rem;
		margin-top: 1.5rem;
	}

	.gp-legend-title {
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .04em;
		color: var(--dark-text-dim);
	}

	.gp-ramp {
		display: flex;
		flex-wrap: wrap;
		gap: .25rem;
		margin: 0;
		padding: 0;
		list-style: none;

		& li {
			display: flex;
			flex-direction: column;
			gap: .2rem;
			min-width: 4.5rem;
			font-family: var(--font-mono);
			font-size: var(--text-2xs);
			color: var(--dark-text-mid);
		}
	}

	.gp-swatch {
		display: block;
		height: .6rem;
		border-radius: var(--radius-sm);
	}

	.gp-notes {
		max-width: 60rem;
		margin-top: 1.25rem;

		& p {
			margin: 0 0 .35rem;
			font-size: var(--text-xs);
			line-height: 1.5;
			color: var(--dark-text-mid);
		}
	}

	@media print {
		.gp-grid { opacity: 1; }
	}
</style>

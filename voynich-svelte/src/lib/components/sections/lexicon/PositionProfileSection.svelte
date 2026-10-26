<script>
	import Section from '$lib/components/Section.svelte';
	import { SvelteURLSearchParams } from 'svelte/reactivity';
	import { link, tt } from '$lib/i18n/locale.svelte.js';
	import { toVoynichFont } from '$lib/eva-utils.js';
	import { RECORD_BY_EVA } from './lexicon-browser.utils.js';
	import { DEFAULT_BINS, DEFAULT_WORD_LIMIT, FREQUENCY_BANDS, frequencyBand } from './position-profile.utils.js';

	/** @typedef {import('./position-profile.utils.js').PositionRow} PositionRow */
	/** @typedef {import('./position-profile.utils.js').PositionUnit} PositionUnit */
	/** @typedef {{ id: string, label: string, min: number, max: number | null }} LengthOption */

	/**
	 * @param {number} from
	 * @param {number} to - last exact length; longer sequences are pooled as "to+1 +"
	 * @returns {LengthOption[]}
	 */
	function lengthOptions(from, to) {
		const exact = Array.from({ length: to - from + 1 }, (_, k) => from + k);
		return [
			{ id: 'all', label: '', min: 1, max: null },
			...exact.map((n) => ({ id: String(n), label: String(n), min: n, max: n })),
			{ id: `${to + 1}+`, label: `${to + 1}+`, min: to + 1, max: null },
		];
	}

	/** Exact lengths cover the bulk of each distribution (words: 2–9 glyphs, lines: 4–12 words). */
	const LENGTH_OPTIONS = /** @type {Record<PositionUnit, LengthOption[]>} */ ({
		glyphs: lengthOptions(2, 9),
		words: lengthOptions(4, 12),
	});

	const UNIT_OPTIONS = /** @type {const} */ (['glyphs', 'words']);
	const LANG_OPTIONS = /** @type {const} */ (['all', 'A', 'B']);
	const LIMIT_OPTIONS = [20, DEFAULT_WORD_LIMIT, 60];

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

	let unit = $state(/** @type {PositionUnit} */ ('glyphs'));
	let lengthId = $state('all');
	let lang = $state(/** @type {'all' | 'A' | 'B'} */ ('all'));
	let uncertain = $state(false);
	let limit = $state(DEFAULT_WORD_LIMIT);

	/** @type {PositionRow[]} */
	let rows = $state([]);
	let meta = $state(/** @type {{ sequenceCount: number, unitCount: number, lengthHistogram: Record<number, number> } | null} */ (null));
	/** Scope and bins of the data currently shown — lags behind the controls while a request is pending. */
	let shown = $state(/** @type {{ unit: PositionUnit, bins: number, slotMode: boolean }} */ ({ unit: 'glyphs', bins: DEFAULT_BINS, slotMode: false }));
	let loading = $state(true);
	let error = $state('');

	const lengthOption = $derived(LENGTH_OPTIONS[unit].find((o) => o.id === lengthId) ?? LENGTH_OPTIONS[unit][0]);

	/** Guards against out-of-order responses when filters change quickly. */
	let requestId = 0;

	async function loadData() {
		const id = ++requestId;
		const option = lengthOption;
		const params = new SvelteURLSearchParams({ unit, lang, minLength: String(option.min) });
		if (option.max != null) params.set('maxLength', String(option.max));
		if (uncertain) params.set('uncertain', '1');
		if (unit === 'words') params.set('limit', String(limit));

		loading = true;
		error = '';
		try {
			const res = await fetch(`/api/lexicon/positions?${params}`);
			if (!res.ok) throw new Error((await res.json()).error || tt('freq.error'));
			const json = await res.json();
			if (id !== requestId) return;
			rows = json.data;
			meta = json.meta;
			shown = { unit: json.params.unit, bins: json.params.bins, slotMode: option.min === option.max };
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

	/** @param {PositionUnit} next */
	function selectUnit(next) {
		if (next === unit) return;
		unit = next;
		lengthId = 'all';
	}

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
		if (!meta || option.min !== option.max || shown.unit !== unit) return undefined;
		return tt(`pos.length.hint.${unit}`, { n: (meta.lengthHistogram[option.min] ?? 0).toLocaleString(), len: option.min });
	}

	/** @param {number} share */
	const formatShare = (share) => share.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

	const legend = $derived.by(() => {
		const bands = FREQUENCY_BANDS[shown.unit];
		return [...bands, null].map((upper, i) => {
			const lower = bands[i - 1];
			if (lower == null) return `< ${upper} %`;
			if (upper == null) return `≥ ${lower} %`;
			return `${lower}–${upper} %`;
		});
	});
</script>

<!-- Filter controls: rendered by the page inside its ToolShell bar (see `toolbar` prop). -->
{#snippet controlsToolbar()}
	<div class="gp-controls">
		<div class="gp-field">
			<span id="gp-unit-label">{tt('pos.unit')}</span>
			<div class="gp-seg gp-seg--text" role="group" aria-labelledby="gp-unit-label">
				{#each UNIT_OPTIONS as option (option)}
					<button aria-pressed={unit === option} onclick={() => selectUnit(option)}>{tt(`pos.unit.${option}`)}</button>
				{/each}
			</div>
		</div>

		<div class="gp-field">
			<span id="gp-length-label">{tt(`pos.length.${unit}`)}</span>
			<div class="gp-seg" role="group" aria-labelledby="gp-length-label">
				{#each LENGTH_OPTIONS[unit] as option (option.id)}
					<button
						aria-pressed={lengthId === option.id}
						title={lengthHint(option)}
						onclick={() => { lengthId = option.id; }}
					>{option.label || tt('pos.length.all')}</button>
				{/each}
			</div>
		</div>

		{#if unit === 'words'}
			<div class="gp-field">
				<span id="gp-limit-label">{tt('pos.limit')}</span>
				<div class="gp-seg" role="group" aria-labelledby="gp-limit-label">
					{#each LIMIT_OPTIONS as option (option)}
						<button aria-pressed={limit === option} onclick={() => { limit = option; }}>{option}</button>
					{/each}
				</div>
			</div>
		{/if}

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
			<span class="gp-summary">{tt(`pos.summary.${shown.unit}`, { seq: meta.sequenceCount.toLocaleString(), units: meta.unitCount.toLocaleString() })}</span>
		{/if}
	</div>
{/snippet}

<!-- Mounted only while the lexicon page's "Positions" view is active, so the data is fetched on demand. -->
<Section id="lexicon-positions" full paddingTop="0" paddingBottom="0">
	<div class="gp-lab">
		<div class="gp-head">
			<h2 class="gp-title">{tt(`pos.title.${shown.unit}`)}</h2>
			<p class="gp-intro">{tt(`pos.intro.${shown.unit}`)}</p>
		</div>

		{#if error}
			<p class="gp-status gp-status--error">{error}</p>
		{:else if loading && !rows.length}
			<p class="gp-status">{tt('freq.loading')}</p>
		{:else if !rows.length}
			<p class="gp-status">{tt('pos.empty')}</p>
		{:else}
			<div
				class="gp-grid"
				class:gp-grid--loading={loading}
				class:gp-grid--words={shown.unit === 'words'}
				style:--gp-rows={Math.ceil(rows.length / 2)}
			>
				{#each rows as row (row.item)}
					<figure class="gp-panel">
						<figcaption class="gp-label">
							<span class="gp-voy" aria-hidden="true">{toVoynichFont(row.item)}</span>
							{#if shown.unit === 'words' && RECORD_BY_EVA.has(row.item)}
								<a class="gp-eva gp-eva--known" href={link('/lexicon/' + encodeURIComponent(row.item))} title={tt('freq.showEntry')}>{row.item}</a>
							{:else}
								<span class="gp-eva">{row.item}</span>
							{/if}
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
								aria-label={tt('pos.chartLabel', { item: row.item, n: row.count.toLocaleString(), share: formatShare(row.share) })}
							>
								<path class="gp-area" d={areaPath(row.bins)} style:fill="var(--heat-{frequencyBand(row.share, shown.unit) + 1})" />
								{#each row.bins as count, i (i)}
									{@const step = W / Math.max(1, row.bins.length - 1)}
									<rect class="gp-hit" x={binX(i, row.bins.length) - step / 2} y="0" width={step} height={H}>
										<title>{tt('pos.bin', {
											item: row.item,
											i: i + 1,
											bins: shown.bins,
											n: count.toLocaleString(),
											pct: formatShare(row.count ? (count / row.count) * 100 : 0),
										})}</title>
									</rect>
								{/each}
							</svg>
							<div class="gp-axis" aria-hidden="true">
								<span>{shown.slotMode ? tt(`pos.axis.slot.${shown.unit}`, { i: 1 }) : tt('pos.axis.start')}</span>
								<span>{shown.slotMode ? tt(`pos.axis.slot.${shown.unit}`, { i: shown.bins }) : tt('pos.axis.end')}</span>
							</div>
						</div>
					</figure>
				{/each}
			</div>

			<div class="gp-legend">
				<span class="gp-legend-title">{tt(`pos.legend.${shown.unit}`)}</span>
				<ol class="gp-ramp">
					{#each legend as label, i (label)}
						<li><span class="gp-swatch" style:background="var(--heat-{i + 1})"></span>{label}</li>
					{/each}
				</ol>
			</div>

			<div class="gp-notes">
				<p>{tt(`pos.note.position.${shown.unit}`, { bins: DEFAULT_BINS })}</p>
				{#if shown.unit === 'glyphs'}<p>{tt('pos.note.groups')}</p>{/if}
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

		&.gp-seg--text button {
			font-family: var(--font-smallcaps);
			font-size: var(--text-xs);
			letter-spacing: .04em;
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

	.gp-label {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: .1rem;
		min-width: 0;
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

		&.gp-eva--known {
			color: color-mix(in srgb, var(--gold) 55%, var(--dark-text));
			text-decoration: underline dotted color-mix(in srgb, var(--gold) 45%, transparent);
			text-underline-offset: 3px;

			&:hover,
			&:focus-visible { color: var(--dark-text); outline: none; }
		}
	}

	/* Whole words need a wider, smaller label than single glyphs. */
	.gp-grid--words {
		& .gp-panel { grid-template-columns: 7rem minmax(0, 1fr); }
		& .gp-voy { font-size: var(--text-md); }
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

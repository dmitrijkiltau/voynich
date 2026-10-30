<script>
	import StaticReferenceSection from './StaticReferenceSection.svelte';
	import LineChart from './LineChart.svelte';
	import { getLocale } from '$lib/i18n/locale.svelte.js';
	import { SvelteSet } from 'svelte/reactivity';
	import { zipfContent } from './zipf.content.js';
	import { ZIPF_REFERENCE, SOURCE_KEYS } from './zipf.data.js';
	import { CORPUS_COLORS, zipfLevel } from './validation.data.js';

	/** @typedef {import('./zipf.utils.js').ZipfStats} ZipfStats */
	/** @typedef {'voynich' | 'voynichA' | 'voynichB' | 'voynichBMatched' | 'wlc' | 'mishnah' | 'mishnehTorah' | 'onkelos' | 'arabic' | 'judeoArabic' | 'dante' | 'boccaccio' | 'caesar' | 'vergil' | 'gesta' | 'hawaiian' | 'greek' | 'control' | 'naibbe'} SeriesKey */

	/** @type {{ onStatus?: (status: import('./validation.data.js').ValidationStatus) => void }} */
	let { onStatus } = $props();

	const C = $derived(zipfContent(getLocale()));
	const locale = $derived(getLocale());

	/**
	 * Fixed series order and identity — colour follows the series, never its visibility.
	 * Dash patterns are the secondary encoding next to colour.
	 * @type {{ key: SeriesKey, color: string, dash: string }[]}
	 */
	const SERIES = [
		{ key: 'voynich', color: CORPUS_COLORS.voynich, dash: '' },
		{ key: 'voynichA', color: 'var(--copper)', dash: '7 3' },
		{ key: 'voynichB', color: 'var(--violet)', dash: '2 3' },
		{ key: 'voynichBMatched', color: 'var(--violet)', dash: '8 2 2 2' },
		{ key: 'wlc', color: CORPUS_COLORS.wlc, dash: '' },
		{ key: 'mishnah', color: CORPUS_COLORS.mishnah, dash: '10 4 2 4' },
		{ key: 'mishnehTorah', color: CORPUS_COLORS.medieval, dash: '' },
		{ key: 'onkelos', color: CORPUS_COLORS.targum, dash: '' },
		{ key: 'arabic', color: CORPUS_COLORS.arabic, dash: '' },
		{ key: 'judeoArabic', color: CORPUS_COLORS.arabic, dash: '6 3' },
		{ key: 'dante', color: CORPUS_COLORS.control, dash: '' },
		{ key: 'boccaccio', color: CORPUS_COLORS.control, dash: '10 3' },
		{ key: 'caesar', color: CORPUS_COLORS.control, dash: '6 2 2 2' },
		{ key: 'vergil', color: CORPUS_COLORS.control, dash: '2 2' },
		{ key: 'gesta', color: CORPUS_COLORS.control, dash: '12 3 2 3 2 3' },
		{ key: 'hawaiian', color: CORPUS_COLORS.control, dash: '1 2' },
		{ key: 'greek', color: CORPUS_COLORS.control, dash: '8 4' },
		{ key: 'control', color: CORPUS_COLORS.control, dash: '4 4' },
		{ key: 'naibbe', color: CORPUS_COLORS.cipher, dash: '1 3' },
	];

	/** Static Semitic reference corpora, styled as references in the table. */
	const REFERENCE_KEYS = new Set(['wlc', 'mishnah', 'mishnehTorah', 'onkelos', 'arabic', 'judeoArabic']);

	/** Static non-Semitic natural-language controls, styled as controls in the table. */
	const CONTROL_KEYS = new Set(['dante', 'boccaccio', 'caesar', 'vergil', 'gesta', 'hawaiian', 'greek']);

	/** @param {Set<string>} keys */
	const statsOf = (keys) => [...keys].map((key) => ZIPF_REFERENCE[/** @type {keyof typeof ZIPF_REFERENCE} */ (key)]);
	const REFERENCES = statsOf(REFERENCE_KEYS);
	const CONTROLS = statsOf(CONTROL_KEYS);

	/** @param {(s: ZipfStats) => number} f @param {ZipfStats[]} [group] @returns {[number, number]} */
	const refRange = (f, group = REFERENCES) => [Math.min(...group.map(f)), Math.max(...group.map(f))];
	/** @param {ZipfStats} s */
	const ttr = (s) => s.types / s.tokens;
	/** @param {ZipfStats} s */
	const hapaxShare = (s) => s.hapax / s.types;

	let live = $state(/** @type {Record<'voynich' | 'voynichA' | 'voynichB' | 'voynichBMatched' | 'control', ZipfStats> | null} */ (null));
	let loading = $state(true);
	let error = $state('');
	const visible = new SvelteSet(/** @type {SeriesKey[]} */ (['voynich', 'wlc', 'mishnah', 'control']));

	$effect(() => {
		fetch('/api/zipf')
			.then(async (res) => {
				if (!res.ok) throw new Error((await res.json()).error || C.chart.error);
				live = (await res.json()).series;
			})
			.catch((e) => { error = /** @type {Error} */ (e).message; })
			.finally(() => { loading = false; });
	});

	/** @type {Partial<Record<SeriesKey, ZipfStats>>} */
	const stats = $derived({ ...(live ?? {}), ...ZIPF_REFERENCE });

	$effect(() => {
		const v = live?.voynich;
		if (!v) return;
		const label = `α ${v.alpha.toFixed(2)}`;
		onStatus?.({ level: zipfLevel(v.alpha, v.r2), label, value: v.alpha, display: label });
	});

	// Axis domains in log10 units, over all series (not just visible ones) so the
	// axes stay put while curves are toggled.
	/** @type {{ x: [number, number], y: [number, number] }} */
	const domain = $derived.by(() => {
		const all = Object.values(stats).flatMap((s) => s.curve);
		const maxRank = Math.max(...all.map(([r]) => r), 10);
		const freqs = all.map(([, f]) => f);
		return {
			x: [0, Math.ceil(Math.log10(maxRank))],
			y: [Math.floor(Math.log10(Math.min(...freqs, 1e-4))), Math.ceil(Math.log10(Math.max(...freqs, 1e-2)))],
		};
	});

	/** Visible curves, in the fixed series order. */
	const chartSeries = $derived(SERIES.flatMap((s) => {
		const st = stats[s.key];
		return st && visible.has(s.key)
			? [{ key: s.key, label: C.series[s.key], color: s.color, dash: s.dash, main: s.key === 'voynich', points: st.curve }]
			: [];
	}));

	/** @param {number} x @param {number} [digits] */
	const fmt = (x, digits = 0) => x.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });
	/** @param {number} f - relative frequency */
	const pct = (f) => `${(f * 100).toLocaleString(locale, { maximumSignificantDigits: 3 })} %`;

	/** @param {SeriesKey} key */
	function toggle(key) {
		if (visible.has(key)) visible.delete(key);
		else visible.add(key);
	}

	const headline = $derived([
		{ value: live ? fmt(live.voynich.alpha, 2) : '…', label: C.headline.voynich },
		{ value: refRange((s) => s.alpha).map((a) => fmt(a, 2)).join('–'), label: C.headline.references },
		{ value: fmt(ZIPF_REFERENCE.naibbe.alpha, 2), label: C.headline.naibbe },
		{ value: live ? fmt(live.control.alpha, 2) : '…', label: C.headline.control },
	]);
</script>

<StaticReferenceSection
	id="zipf"
	title={C.title}
	intro={C.intro}
	{headline}
	methodNote={C.methodNote}
	downloadHref="/downloads/zipf-validation.zip"
	reproduction={C.reproduction}
	sourceKeys={SOURCE_KEYS}
>
	<h3>{C.chart.title}</h3>

	<div class="zf-toggles" role="group" aria-label={C.chart.toggles}>
		{#each SERIES as s (s.key)}
			<button class="zf-toggle" aria-pressed={visible.has(s.key)} disabled={!stats[s.key]} onclick={() => toggle(s.key)}>
				<svg class="zf-sample" viewBox="0 0 28 8" aria-hidden="true">
					<line x1="1" y1="4" x2="27" y2="4" stroke={s.color} stroke-dasharray={s.dash} />
				</svg>
				{C.series[s.key]}
			</button>
		{/each}
	</div>

	{#if error}
		<p class="zf-status zf-status--error">{error}</p>
	{/if}

	<div class="zf-chart" class:zf-chart--loading={loading}>
		<LineChart
			log
			{domain}
			height={380}
			series={chartSeries}
			xLabel={C.chart.xLabel}
			yLabel={C.chart.yLabel}
			formatY={pct}
			hoverTitle={C.chart.rank}
			pointNote={(key, rank) => stats[/** @type {SeriesKey} */ (key)]?.top?.[rank - 1]?.word}
			legend={false}
			ariaLabel={C.chart.aria}
		/>
	</div>

	{#if live}
		<p class="zf-findings">{@html C.findings({
			voynich: live.voynich.alpha,
			r2Voynich: live.voynich.r2,
			refAlpha: refRange((s) => s.alpha),
			ctrlAlpha: refRange((s) => s.alpha, CONTROLS),
			naibbe: ZIPF_REFERENCE.naibbe.alpha,
			control: live.control.alpha,
			ttrVoynich: ttr(live.voynich),
			refTtr: refRange(ttr),
			ttrNaibbe: ttr(ZIPF_REFERENCE.naibbe),
			hapaxVoynich: hapaxShare(live.voynich),
			refHapax: refRange(hapaxShare),
			ctrlHapax: refRange(hapaxShare, CONTROLS),
			alphaDante: ZIPF_REFERENCE.dante.alpha,
			hapaxDante: hapaxShare(ZIPF_REFERENCE.dante),
			hapaxNaibbe: hapaxShare(ZIPF_REFERENCE.naibbe),
			alphaA: live.voynichA.alpha,
			alphaBMatched: live.voynichBMatched.alpha,
			hapaxA: hapaxShare(live.voynichA),
			hapaxBMatched: hapaxShare(live.voynichBMatched),
		})}</p>
	{/if}

	<h3>{C.table.title}</h3>
	<div class="table-wrap">
		<table class="dt ref-table">
			<thead>
				<tr>{#each C.table.columns as col (col)}<th>{col}</th>{/each}</tr>
			</thead>
			<tbody>
				{#each SERIES as s (s.key)}
					{@const st = stats[s.key]}
					<tr class:zf-voynich={s.key.startsWith('voynich')} class:zf-ref={REFERENCE_KEYS.has(s.key)} class:zf-control={s.key === 'control' || CONTROL_KEYS.has(s.key)} class:zf-cipher={s.key === 'naibbe'}>
						<td><span class="zf-swatch" style:background={s.color}></span>{C.series[s.key]}</td>
						{#if st}
							<td class="ref-td-n">{fmt(st.tokens)}</td>
							<td class="ref-td-n">{fmt(st.types)}</td>
							<td class="ref-td-n">{fmt(st.types / st.tokens, 3)}</td>
							<td class="ref-td-n">{fmt((st.hapax / st.types) * 100, 1)} %</td>
							<td class="ref-td-n"><strong>{fmt(st.alpha, 3)}</strong></td>
							<td class="ref-td-n">{fmt(st.r2, 3)}</td>
						{:else}
							<td class="ref-td-n" colspan="6">{loading ? C.chart.loading : '—'}</td>
						{/if}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</StaticReferenceSection>

<style>
	.zf-toggles {
		display: flex;
		flex-wrap: wrap;
		gap: .4rem;
		margin-bottom: .75rem;
	}

	.zf-toggle {
		display: inline-flex;
		align-items: center;
		gap: .4rem;
		padding: .2rem .65rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-full);
		background: transparent;
		color: var(--ink-f);
		font-family: var(--font-ui);
		font-size: var(--text-xs);
		cursor: pointer;
		transition: background var(--t-fast), color var(--t-fast), border-color var(--t-fast);

		&:hover { color: var(--ink); }

		&[aria-pressed='true'] {
			color: var(--ink);
			background: var(--parch-l);
			border-color: var(--parch-dk);
		}

		&:disabled { opacity: .5; cursor: default; }
	}

	.zf-sample {
		width: 1.75rem;
		height: .5rem;

		& line { stroke-width: 2.5; }
	}

	.zf-status {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		color: var(--ink-f);

		&.zf-status--error { color: var(--red); }
	}

	.zf-chart {
		transition: opacity var(--t-norm);

		&.zf-chart--loading { opacity: .6; }
	}

	.zf-swatch {
		display: inline-block;
		flex: none;
		width: .7rem;
		height: .7rem;
		margin-right: .4rem;
		border-radius: var(--radius-sm);
		vertical-align: -1px;
	}

	.zf-findings {
		font-family: var(--font-serif);
		line-height: 1.65;
	}

	.zf-voynich td { background: color-mix(in srgb, var(--gold) 6%, transparent); }
	.zf-ref td     { background: color-mix(in srgb, var(--green) 5%, transparent); }
	.zf-control td { background: color-mix(in srgb, var(--ink-f) 5%, transparent); }
	.zf-cipher td  { background: color-mix(in srgb, var(--chart-cipher) 7%, transparent); }
</style>

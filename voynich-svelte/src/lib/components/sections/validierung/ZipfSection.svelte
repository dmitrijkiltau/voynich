<script>
	import StaticReferenceSection from './StaticReferenceSection.svelte';
	import { getLocale } from '$lib/i18n/locale.svelte.js';
	import { SvelteSet } from 'svelte/reactivity';
	import { zipfContent } from './zipf.content.js';
	import { ZIPF_REFERENCE, SOURCES } from './zipf.data.js';
	import { CORPUS_COLORS, zipfLevel } from './validation.data.js';

	/** @typedef {import('./zipf.utils.js').ZipfStats} ZipfStats */
	/** @typedef {'voynich' | 'voynichA' | 'voynichB' | 'wlc' | 'mishnah' | 'mishnehTorah' | 'onkelos' | 'arabic' | 'judeoArabic' | 'control' | 'naibbe'} SeriesKey */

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
		{ key: 'wlc', color: CORPUS_COLORS.wlc, dash: '' },
		{ key: 'mishnah', color: CORPUS_COLORS.mishnah, dash: '10 4 2 4' },
		{ key: 'mishnehTorah', color: CORPUS_COLORS.medieval, dash: '' },
		{ key: 'onkelos', color: CORPUS_COLORS.targum, dash: '' },
		{ key: 'arabic', color: CORPUS_COLORS.arabic, dash: '' },
		{ key: 'judeoArabic', color: CORPUS_COLORS.arabic, dash: '6 3' },
		{ key: 'control', color: CORPUS_COLORS.control, dash: '4 4' },
		{ key: 'naibbe', color: CORPUS_COLORS.control, dash: '1 3' },
	];

	/** Static reference corpora (natural-language texts), styled as references in the table. */
	const REFERENCE_KEYS = new Set(['wlc', 'mishnah', 'mishnehTorah', 'onkelos', 'arabic', 'judeoArabic']);

	// Extended Semitic references for the findings: α and type/token range.
	const EXTENDED = [ZIPF_REFERENCE.mishnehTorah, ZIPF_REFERENCE.onkelos, ZIPF_REFERENCE.arabic, ZIPF_REFERENCE.judeoArabic];

	// Plot geometry in viewBox units.
	const W = 720;
	const H = 380;
	const M = { l: 64, r: 16, t: 12, b: 44 };

	let live = $state(/** @type {Record<'voynich' | 'voynichA' | 'voynichB' | 'control', ZipfStats> | null} */ (null));
	let loading = $state(true);
	let error = $state('');
	const visible = new SvelteSet(/** @type {SeriesKey[]} */ (['voynich', 'wlc', 'mishnah', 'control']));

	/** @type {{ x: number, rows: { key: SeriesKey, color: string, rank: number, freq: number, word?: string }[], rank: number } | null} */
	let hover = $state(null);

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
	const domain = $derived.by(() => {
		const all = Object.values(stats).flatMap((s) => s.curve);
		const maxRank = Math.max(...all.map(([r]) => r), 10);
		const freqs = all.map(([, f]) => f);
		return {
			x: [0, Math.ceil(Math.log10(maxRank))],
			y: [Math.floor(Math.log10(Math.min(...freqs, 1e-4))), Math.ceil(Math.log10(Math.max(...freqs, 1e-2)))],
		};
	});

	/** @param {number} rank */
	const sx = (rank) => M.l + ((Math.log10(rank) - domain.x[0]) / (domain.x[1] - domain.x[0])) * (W - M.l - M.r);
	/** @param {number} freq */
	const sy = (freq) => H - M.b - ((Math.log10(freq) - domain.y[0]) / (domain.y[1] - domain.y[0])) * (H - M.t - M.b);

	/** @param {[number, number][]} curve */
	const linePath = (curve) => curve.map(([r, f], i) => `${i ? 'L' : 'M'}${sx(r).toFixed(1)},${sy(f).toFixed(1)}`).join(' ');

	const xTicks = $derived(Array.from({ length: domain.x[1] - domain.x[0] + 1 }, (_, i) => 10 ** (domain.x[0] + i)));
	const yTicks = $derived(Array.from({ length: domain.y[1] - domain.y[0] + 1 }, (_, i) => 10 ** (domain.y[0] + i)));

	/** @param {number} x @param {number} [digits] */
	const fmt = (x, digits = 0) => x.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });
	/** @param {number} f - relative frequency */
	const pct = (f) => `${(f * 100).toLocaleString(locale, { maximumSignificantDigits: 3 })} %`;

	/** @param {PointerEvent & { currentTarget: SVGSVGElement }} e */
	function onPointerMove(e) {
		const box = e.currentTarget.getBoundingClientRect();
		const x = ((e.clientX - box.left) / box.width) * W;
		if (x < M.l || x > W - M.r) { hover = null; return; }
		const logRank = domain.x[0] + ((x - M.l) / (W - M.l - M.r)) * (domain.x[1] - domain.x[0]);

		const rows = [];
		for (const { key, color } of SERIES) {
			const s = stats[key];
			if (!s || !visible.has(key)) continue;
			// Nearest sampled point in log space; past the curve's end there is nothing to show.
			if (logRank > Math.log10(s.curve.at(-1)?.[0] ?? 1) + 0.05) continue;
			const [rank, freq] = s.curve.reduce((best, p) => Math.abs(Math.log10(p[0]) - logRank) < Math.abs(Math.log10(best[0]) - logRank) ? p : best);
			rows.push({ key, color, rank, freq, word: s.top?.[rank - 1]?.word });
		}
		hover = rows.length ? { x, rank: Math.round(10 ** logRank), rows } : null;
	}

	/** @param {SeriesKey} key */
	function toggle(key) {
		if (visible.has(key)) visible.delete(key);
		else visible.add(key);
		hover = null;
	}

	const headline = $derived([
		{ value: live ? fmt(live.voynich.alpha, 2) : '…', label: C.headline.voynich },
		{ value: fmt(ZIPF_REFERENCE.wlc.alpha, 2), label: C.headline.wlc },
		{ value: fmt(ZIPF_REFERENCE.mishnah.alpha, 2), label: C.headline.mishnah },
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
	sources={SOURCES}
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
		<svg
			viewBox="0 0 {W} {H}"
			role="img"
			aria-label={C.chart.aria}
			onpointermove={onPointerMove}
			onpointerleave={() => { hover = null; }}
		>
			<g class="zf-grid">
				{#each xTicks as t (t)}
					<line x1={sx(t)} x2={sx(t)} y1={M.t} y2={H - M.b} />
					<text class="zf-tick" x={sx(t)} y={H - M.b + 16} text-anchor="middle">{fmt(t)}</text>
				{/each}
				{#each yTicks as t (t)}
					<line x1={M.l} x2={W - M.r} y1={sy(t)} y2={sy(t)} />
					<text class="zf-tick" x={M.l - 6} y={sy(t) + 4} text-anchor="end">{pct(t)}</text>
				{/each}
			</g>
			<text class="zf-axis" x={(M.l + W - M.r) / 2} y={H - 6} text-anchor="middle">{C.chart.xLabel}</text>
			<text class="zf-axis" transform="translate(14 {(M.t + H - M.b) / 2}) rotate(-90)" text-anchor="middle">{C.chart.yLabel}</text>

			{#each SERIES as s (s.key)}
				{#if stats[s.key] && visible.has(s.key)}
					<path
						class="zf-line"
						class:zf-line--main={s.key === 'voynich'}
						d={linePath(/** @type {ZipfStats} */ (stats[s.key]).curve)}
						stroke={s.color}
						stroke-dasharray={s.dash}
					/>
				{/if}
			{/each}

			{#if hover}
				<line class="zf-cross" x1={hover.x} x2={hover.x} y1={M.t} y2={H - M.b} />
				{#each hover.rows as r (r.key)}
					<circle class="zf-dot" cx={sx(r.rank)} cy={sy(r.freq)} r="4" fill={r.color} />
				{/each}
			{/if}
		</svg>

		{#if hover}
			<div class="zf-tip" class:zf-tip--left={hover.x > W * 0.6} style:left="{(hover.x / W) * 100}%">
				<strong>{C.chart.rank(hover.rank)}</strong>
				{#each hover.rows as r (r.key)}
					<span class="zf-tip-row">
						<span class="zf-swatch" style:background={r.color}></span>
						{C.series[r.key]}: {pct(r.freq)}{#if r.word}&nbsp;· <code>{r.word}</code>{/if}
					</span>
				{/each}
			</div>
		{/if}
	</div>

	{#if live}
		<p class="zf-findings">{C.findings({
			voynich: live.voynich.alpha,
			wlc: ZIPF_REFERENCE.wlc.alpha,
			mishnah: ZIPF_REFERENCE.mishnah.alpha,
			control: live.control.alpha,
			ttrVoynich: live.voynich.types / live.voynich.tokens,
			ttrWlc: ZIPF_REFERENCE.wlc.types / ZIPF_REFERENCE.wlc.tokens,
			ttrMishnah: ZIPF_REFERENCE.mishnah.types / ZIPF_REFERENCE.mishnah.tokens,
			extendedAlpha: [Math.min(...EXTENDED.map((s) => s.alpha)), Math.max(...EXTENDED.map((s) => s.alpha))],
			extendedTtr: [Math.min(...EXTENDED.map((s) => s.types / s.tokens)), Math.max(...EXTENDED.map((s) => s.types / s.tokens))],
			naibbe: ZIPF_REFERENCE.naibbe.alpha,
			ttrNaibbe: ZIPF_REFERENCE.naibbe.types / ZIPF_REFERENCE.naibbe.tokens,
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
					<tr class:zf-voynich={s.key.startsWith('voynich')} class:zf-ref={REFERENCE_KEYS.has(s.key)} class:zf-control={s.key === 'control' || s.key === 'naibbe'}>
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
		position: relative;
		margin-bottom: 1rem;
		transition: opacity var(--t-norm);

		&.zf-chart--loading { opacity: .6; }

		& svg {
			display: block;
			width: 100%;
			height: auto;
			touch-action: pan-y;
		}
	}

	.zf-grid line {
		stroke: var(--border);
		stroke-width: 1;
	}

	.zf-tick,
	.zf-axis {
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		fill: var(--ink-f);
	}

	.zf-axis {
		font-family: var(--font-ui);
		font-size: var(--text-btn);
	}

	.zf-line {
		fill: none;
		stroke-width: 2;
		stroke-linejoin: round;
		stroke-linecap: round;

		&.zf-line--main { stroke-width: 2.75; }
	}

	.zf-cross {
		stroke: var(--ink-f);
		stroke-width: 1;
		stroke-dasharray: 3 3;
	}

	.zf-dot {
		stroke: var(--parch);
		stroke-width: 2;
	}

	.zf-tip {
		position: absolute;
		top: .5rem;
		z-index: var(--z-marker);
		display: grid;
		gap: .15rem;
		min-width: 12rem;
		margin-left: .75rem;
		padding: .45rem .6rem;
		background: var(--parch-l);
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		box-shadow: var(--shadow-md);
		font-size: var(--text-xs);
		color: var(--ink);
		pointer-events: none;

		&.zf-tip--left { transform: translateX(calc(-100% - 1.5rem)); }

		& code {
			font-family: var(--font-mono);
			color: var(--ink-eva);
		}
	}

	.zf-tip-row {
		display: flex;
		align-items: center;
		gap: .4rem;
		white-space: nowrap;
	}

	.zf-swatch {
		display: inline-block;
		flex: none;
		width: .7rem;
		height: .7rem;
		margin-right: .4rem;
		border-radius: var(--radius-sm);
		vertical-align: -1px;

		.zf-tip-row & { margin-right: 0; }
	}

	.zf-findings {
		font-family: var(--font-serif);
		line-height: 1.65;
	}

	.zf-voynich td { background: color-mix(in srgb, var(--gold) 6%, transparent); }
	.zf-ref td     { background: color-mix(in srgb, var(--green) 5%, transparent); }
	.zf-control td { background: color-mix(in srgb, var(--ink-f) 5%, transparent); }
</style>

<script>
	import { getLocale } from '$lib/i18n/locale.svelte.js';
	import { openProblemsContent } from './open-problems.content.js';

	/**
	 * Parallel values of one open-problem finding as horizontal bars from zero;
	 * shares run to 100 %.
	 * @type {{ bars: NonNullable<import('./open-problems.data.js').ResolvedFinding['bars']> }}
	 */
	let { bars } = $props();

	const C = $derived(openProblemsContent(getLocale()));
	const max = $derived(bars.unit === '%' ? 100 : Math.max(...bars.rows.map((r) => r.value), bars.marker?.value ?? 0));
</script>

<figure class="fb">
	<figcaption class="fb-caption">
		{bars.caption}
		{#if bars.marker}
			<span class="fb-reference"><span class="fb-swatch" aria-hidden="true"></span>{C.referenceLabel}: {bars.marker.label}</span>
		{/if}
	</figcaption>
	<dl class="fb-rows">
		{#each bars.rows as row (row.label)}
			<div class="fb-row">
				<dt>{row.label}</dt>
				<dd class="fb-track" aria-hidden="true">
					<span class="fb-bar" style:width="{(row.value / max) * 100}%"></span>
					{#if bars.marker}
						<span class="fb-marker" style:left="{(bars.marker.value / max) * 100}%"></span>
					{/if}
				</dd>
				<dd class="fb-value">{row.text}</dd>
			</div>
		{/each}
	</dl>
</figure>

<style>
	.fb {
		margin: 0 0 .5rem;
		max-width: 36rem;
	}

	.fb-caption {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: .2rem 1rem;
		margin-bottom: .3rem;
		font-weight: 600;
	}

	.fb-reference {
		display: inline-flex;
		align-items: center;
		gap: .4rem;
		font-weight: 400;
		color: var(--ink-f);
	}

	.fb-swatch {
		width: 2px;
		height: .9rem;
		background: var(--ink);
	}

	.fb-rows {
		display: grid;
		grid-template-columns: fit-content(45%) minmax(3rem, 1fr) max-content;
		align-items: center;
		gap: .2rem .6rem;
		margin: 0;
	}

	.fb-row {
		display: contents;

		& dd { margin: 0; }
	}

	.fb-track {
		position: relative;
		height: .7rem;
		background: var(--parch-d);
	}

	.fb-bar {
		position: absolute;
		inset-block: 0;
		left: 0;
		background: var(--chart-voynich);
	}

	.fb-marker {
		position: absolute;
		inset-block: -.15rem;
		width: 2px;
		background: var(--ink);
		transform: translateX(-50%);
	}

	.fb-value {
		font-family: var(--font-mono);
		text-align: right;
		white-space: nowrap;
	}
</style>

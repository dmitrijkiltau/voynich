<script>
	import { link } from '$lib/i18n/locale.svelte.js';

	/**
	 * Horizontal bars counting grammar rules in a CUT protocol (hotspots of the
	 * winning readings, reject breakdown): rule (linked to its page) · bar ·
	 * count, plus its share of the sample when `total` is given. Every bar
	 * carries its value at the tip.
	 *
	 * @type {{ label: string, rules: { id: string, count: number }[], total?: number }}
	 */
	let { label, rules, total = 0 } = $props();

	const max = $derived(Math.max(1, ...rules.map((r) => r.count)));
</script>

{#if rules.length}
	<figure class="hotspots">
		<figcaption class="lbl-xs">{label}</figcaption>
		<ol class="hotspot-rows">
			{#each rules as r (r.id)}
				<li class="hotspot-row">
					<a class="hotspot-rule" href={link('/grammar/' + r.id)}>{r.id}</a>
					<span class="hotspot-track" aria-hidden="true">
						<span class="hotspot-bar" style:width="{(r.count / max) * 100}%"></span>
					</span>
					<span class="hotspot-value">{r.count}{#if total} <span class="hotspot-share">({Math.round((r.count / total) * 100)} %)</span>{/if}</span>
				</li>
			{/each}
		</ol>
	</figure>
{/if}

<style>
	/* Takes a full line in the protocol body's wrapping flex row. */
	.hotspots {
		flex: 1 1 100%;
		max-width: 36rem;
		margin: 1rem 0 0;
	}

	.hotspot-rows {
		display: grid;
		grid-template-columns: max-content minmax(0, 1fr) max-content;
		align-items: center;
		gap: .35rem .75rem;
		margin: .5rem 0 0;
		padding: 0;
		list-style: none;
	}

	.hotspot-row {
		display: contents;
	}

	.hotspot-rule {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		color: var(--ink-l);
		text-decoration: none;

		&:hover,
		&:focus-visible {
			color: var(--ink);
			text-decoration: underline;
		}
	}

	.hotspot-track {
		display: block;
		height: .75rem;
	}

	/* Square at the baseline, rounded at the data end. */
	.hotspot-bar {
		display: block;
		height: 100%;
		min-width: 2px;
		border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
		background: color-mix(in srgb, var(--gold) 75%, var(--parch));
	}

	.hotspot-value {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		color: var(--ink);
	}

	.hotspot-share {
		color: var(--ink-f);
	}
</style>

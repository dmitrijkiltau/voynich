<script>
	import { toVoynichFont } from '$lib/eva-utils.js';

	/**
	 * An EVA word set in the Voynich glyph font (EVA Hand 1). The EVA letters stay
	 * available as accessible name and tooltip; with `showEva` they are also shown
	 * beneath the glyphs.
	 *
	 * @type {{ eva: string, size?: 'sm' | 'md' | 'lg', showEva?: boolean }}
	 */
	let { eva, size = 'md', showEva = false } = $props();

	const glyphs = $derived(toVoynichFont(eva));
</script>

<span class="vw vw--{size}" class:vw--stacked={showEva} role="img" aria-label={eva} title={eva}>
	<span class="vw-glyphs" aria-hidden="true">{glyphs}</span>
	{#if showEva}<span class="vw-eva" aria-hidden="true">{eva}</span>{/if}
</span>

<style>
	.vw {
		display: inline-flex;
		flex-direction: column;
		align-items: flex-start;
		max-inline-size: 100%;
		min-inline-size: 0;
		vertical-align: middle;
	}

	.vw-glyphs {
		font-family: var(--font-voynich);
		color: var(--ink-eva);
		line-height: 1.35;
		white-space: nowrap;

		.vw--sm & { font-size: var(--text-base); }
		.vw--md & { font-size: var(--text-lg); }
		.vw--lg & { font-size: var(--text-xl); }
	}

	.vw-eva {
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		color: var(--ink-f);
		overflow-wrap: anywhere;
	}
</style>

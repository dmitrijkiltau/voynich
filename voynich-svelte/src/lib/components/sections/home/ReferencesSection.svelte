<script>
	import { refsForLocale } from './references.data.js';
	import ReferenceCard from './ReferenceCard.svelte';
	import Carousel from '$lib/components/Carousel.svelte';
	import Section from '$lib/components/Section.svelte';
	import { getLocale } from '$lib/i18n/locale.svelte.js';
	import { referencesContent } from './references.content.js';

	const C = $derived(referencesContent(getLocale()));
	const refs = $derived(refsForLocale(getLocale()));

	let { onInsert } = $props();
</script>

{#snippet renderItem(/** @type {ReturnType<typeof refsForLocale>[number]} */ ref)}
	<div class="ref-item">
		<ReferenceCard {ref} insertLabel={C.insertButton} {onInsert} />
	</div>
{/snippet}

<Section id="references" title={C.title} description={C.intro} tint>
	<div class="screen-view">
		<Carousel items={refs} {renderItem} />
	</div>

	<div class="print-view">
		{#each refs as ref (ref.id)}
			{@render renderItem(ref)}
		{/each}
	</div>
</Section>

<style>
	.screen-view {
		@media print { display: none; }

		/*
		 * Bleed the carousel's right edge out past the reading column into the
		 * page's own right gutter (and beyond, to the viewport edge on wide
		 * screens), so peeking cards aren't clipped by an inner content box —
		 * only the true viewport edge cuts them off. The left edge is untouched:
		 * the first card still starts flush with the rest of the page content.
		 * Gutter math mirrors .main-content in _utilities.css (max-width 1200px,
		 * padding 2.5rem / 1.8rem / 1rem at its own breakpoints).
		 */
		margin-inline: calc(-1 * (max(0px, (100vw - 1200px) / 2) + 2.5rem));
		position: relative;

		@media (max-width: 1200px) {
			margin-inline: -1.8rem;
		}

		@media (max-width: 768px) {
			margin-inline: -1rem;
		}
	}

	.print-view {
		display: none;

		@media print {
			display: flex;
			flex-wrap: wrap;
			gap: 0 2rem;
		}
	}

	.ref-item {
		flex: 1 1 480px;
		display: flex;
		flex-direction: column;
		justify-content: flex-start;
	}
</style>

<script>
	import { REFS } from '$lib/references-data.js';
	// @ts-ignore
	import Box from '$lib/components/Box.svelte';
	import Carousel from '$lib/components/Carousel.svelte';
	import { isConf5, toStars } from '$lib';
	import { CONTENT } from '$lib/content.js';

	let { onInsert } = $props();

	const C = CONTENT.references;
</script>

{#snippet renderItem(/** @type {typeof REFS[number]} */ ref)}
	<div class="ref-item">
		<h3>{ref.id} · {ref.folio} — {ref.title}{#if ref.badge} <span class="new-badge">{ref.badge}</span>{/if}</h3>
		<Box variant={ref.color} class="ref-card">
			{#if ref.sides}
				<div class="antonym-grid">
					{#each ref.sides as side (side.eva)}
						<div>
							<div class="layer-eva">{side.eva}</div>
							<div class="layer-heb">{side.heb}</div>
							<div class="layer-en">{side.de}</div>
						</div>
					{/each}
				</div>
			{:else}
				<div class="antonym-single">
					<div class="layer-eva">{ref.eva}</div>
					<div class="layer-heb">{ref.heb}</div>
					<div class="layer-en">{ref.de}</div>
				</div>
			{/if}
			<div class="ref-footer">
				<p class="ref-note">
					{ref.note}
					{#if ref.confidenceStars}<span class={isConf5(ref.confidenceStars) ? 'conf5' : 'conf'}>{toStars(ref.confidenceStars)}</span>{/if}
				</p>
				<button class="ref-insert-btn" onclick={() => onInsert(ref.insert)}>{C.insertButton}</button>
			</div>
		</Box>
	</div>
{/snippet}

<section class="section" id="references">
	<h2>{C.title}</h2>
	<p>{C.intro}</p>

	<div class="screen-view">
		<Carousel items={REFS} {renderItem} />
	</div>

	<div class="print-view">
		{#each REFS as ref (ref.id)}
			{@render renderItem(ref)}
		{/each}
	</div>
</section>

<style>
	.screen-view {
		@media print { display: none; }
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
		justify-content: center;

		:global(.ref-card) {
			position: relative;
			display: flex;
			flex-direction: column;
		}
	}

	.antonym-grid {
		flex: 1;
		justify-content: center;
		display: flex;
		flex-direction: column;
		gap: 3rem;
	}

	.antonym-single {
		margin-top: auto;
	}

	.ref-footer {
		margin-top: auto;
		padding-top: 0.75rem;
	}

	.ref-note {
		margin: 0;
		font-size: var(--text-sm);
		color: var(--ink-f);
	}

	.ref-insert-btn {
		display: block;
		margin-top: 0.7rem;
		font-family: var(--font-smallcaps);
		font-size: var(--text-2xs);
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--ink-f);
		border: 1px solid var(--parch-dk);
		border-radius: var(--radius);
		background: rgba(255, 255, 255, 0.4);
		padding: 0.25rem 0.7rem;
		cursor: pointer;
		transition: all var(--t-norm);

		&:hover {
			background: rgba(255, 255, 255, 0.8);
			color: var(--ink);
			border-color: var(--border);
		}
	}
</style>

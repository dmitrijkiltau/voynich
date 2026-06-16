<script>
	import { onMount } from 'svelte';

	/** @type {{ items: any[], renderItem: import('svelte').Snippet<[any]> }} */
	let { items = [], renderItem } = $props();

	let perPage = $state(1);
	let page = $state(0);

	const totalPages = $derived(Math.ceil(items.length / perPage));
	// translateX % is relative to the strip itself; strip width = items.length/perPage * 100% of viewport
	const offset = $derived(-(page * perPage / items.length) * 100);
	const pageIndices = $derived(Array.from({ length: totalPages }, (_, i) => i));

	function prev() {
		page = (page - 1 + totalPages) % totalPages;
	}

	function next() {
		page = (page + 1) % totalPages;
	}

	onMount(() => {
		const mq = window.matchMedia('(min-width: 1080px)');
		function update(/** @type {MediaQueryListEvent | MediaQueryList} */ e) {
			perPage = e.matches ? 2 : 1;
			page = 0;
		}
		update(mq);
		mq.addEventListener('change', update);
		return () => mq.removeEventListener('change', update);
	});
</script>

<div class="carousel">
	<div class="carousel-viewport">
		<div
			class="carousel-strip"
			style="transform: translateX({offset}%); --total: {items.length}; --pp: {perPage}"
		>
			{#each items as it, i (i)}
				<div class="carousel-item">
					{@render renderItem(it)}
				</div>
			{/each}
		</div>
	</div>

	{#if totalPages > 1}
		<div class="carousel-controls">
			<button class="carousel-btn" onclick={prev} aria-label="Previous">‹</button>
			<div class="carousel-dots">
				{#each pageIndices as i ('page-' + i)}
					<button
						class="dot"
						class:active={i === page}
						onclick={() => (page = i)}
						aria-label="Page {i + 1}"
					></button>
				{/each}
			</div>
			<button class="carousel-btn" onclick={next} aria-label="Next">›</button>
		</div>
	{/if}
</div>

<style>
	.carousel {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.carousel-viewport {
		overflow: hidden;
		/* cancel out the item padding on the outer edges */
		margin-inline: -0.75rem;
	}

	.carousel-strip {
		display: flex;
		/* strip is wider than viewport to hold all items side by side */
		width: calc(var(--total) / var(--pp) * 100%);
		transition: transform var(--t-slow) cubic-bezier(0.4, 0, 0.2, 1);
	}

	.carousel-item {
		flex: 0 0 calc(100% / var(--total));
		min-width: 0;
		padding-inline: 0.75rem;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
	}

	.carousel-controls {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 1rem;
	}

	.carousel-btn {
		font-family: var(--font-serif);
		font-size: 1.4rem;
		line-height: 1;
		background: none;
		border: 1px solid var(--parch-dk);
		border-radius: var(--radius);
		color: var(--ink-f);
		width: 2rem;
		height: 2rem;
		cursor: pointer;
		display: flex;
		align-items: center;
		justify-content: center;
		transition: all var(--t-norm);

		&:hover {
			background: var(--parch-d);
			color: var(--ink);
			border-color: var(--border);
		}
	}

	.carousel-dots {
		display: flex;
		gap: 0.4rem;
		align-items: center;
	}

	.dot {
		width: 0.45rem;
		height: 0.45rem;
		border-radius: 50%;
		background: var(--parch-dk);
		border: none;
		cursor: pointer;
		padding: 0;
		transition: background var(--t-norm);

		&.active {
			background: var(--ink-f);
		}

		&:hover:not(.active) {
			background: var(--ink-l);
		}
	}
</style>

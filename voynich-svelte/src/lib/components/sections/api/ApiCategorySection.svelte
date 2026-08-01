<script>
	import EndpointCard from './EndpointCard.svelte';

	/** @type {{
	 *   category: import('./api.data.js').ApiCategory,
	 *   activeEndpoint: string,
	 *   onToggleEndpoint: (id: string) => void,
	 * }} */
	let { category, activeEndpoint, onToggleEndpoint } = $props();
</script>

{#if category.endpoints.length}
	<section class="cat-section" id={category.id}>
		<h2 class="cat-heading">{category.label}</h2>
		{#each category.endpoints as ep (ep.id)}
			<EndpointCard
				endpoint={ep}
				badgeVariant={category.color}
				badgeLabel={category.badge}
				isOpen={activeEndpoint === ep.id}
				onToggle={() => onToggleEndpoint(ep.id)}
			/>
		{/each}
	</section>
{/if}

<style>
	.cat-section {
		margin-bottom: .5rem;
		border: 1px solid var(--border);
		background: var(--parch-d);
	}

	.cat-heading {
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .08em;
		color: var(--ink);
		padding: .65rem .8rem;
		margin: 0;
		border-bottom: 1px solid var(--parch-dk);
	}

	.cat-section :global(.endpoint + .endpoint) {
		border-top: 1px solid var(--parch-dk);
	}
</style>

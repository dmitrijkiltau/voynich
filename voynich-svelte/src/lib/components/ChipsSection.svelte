<script>
	/**
	 * @type {{
	 *   label?: string,
	 *   class?: string,
	 *   children: import('svelte').Snippet,
	 * }}
	 */
	let { label = '', class: className = '', children } = $props();
</script>

<div class="chips-section {className}">
	{#if label}<span class="lbl-xs">{label}</span>{/if}
	<div class="chips-row">
		{@render children()}
	</div>
</div>

<style>
	.chips-section {
		display: flex;
		flex-direction: column;
		gap: .3rem;
	}

	.chips-row {
		display: flex;
		flex-wrap: wrap;
		gap: .2rem .22rem;
	}
</style>

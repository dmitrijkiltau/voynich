<script>
	/**
	 * @type {{
	 *   label?: string,
	 *   children: import('svelte').Snippet,
	 * }}
	 */
	let { label = '', children } = $props();
</script>

<div class="chips-section">
	{#if label}<span class="lbl-2xs">{label}</span>{/if}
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

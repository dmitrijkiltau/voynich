<script>
	/**
	 * @type {{ children: import('svelte').Snippet }}
	 */
	let { children } = $props();
</script>

<span class="eva">{@render children()}</span>


<style>
	.eva {
		font-family: var(--font-mono);
		color: var(--ink-eva);
		font-size: .84rem;
		background: rgba(0, 0, 0, .04);
		padding: .05rem .4rem;
		border-radius: var(--radius);
		word-break: break-word;
	}
</style>
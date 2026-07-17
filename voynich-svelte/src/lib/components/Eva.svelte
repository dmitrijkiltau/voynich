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
		font-size: var(--text-sm);
		background: var(--tint-xs);
		padding: .05rem .4rem;
		word-break: break-word;
	}
</style>
<script>
	/**
	 * @typedef {{ label: string, badges: {id: string, count: number}[] }} Props
	 */
	/** @type {Props} */
	let { label, badges } = $props();
</script>

{#if badges.length}
	<div class="hotspot-row">
		<span class="lbl-xs">{label}</span>
		<span class="hotspot-badges">
			{#each badges as b (b.id)}
				<span class="hotspot-badge">{b.id} ({b.count})</span>
			{/each}
		</span>
	</div>
{/if}

<style>
	.hotspot-row {
		display: flex;
		flex: 1 1 100%;
		flex-wrap: wrap;
		align-items: center;
		gap: .5rem;
		font-size: var(--text-xs);
		margin-top: 1rem;
	}

	.hotspot-badges {
		display: flex;
		flex-wrap: wrap;
		gap: .35rem;
	}

	.hotspot-badge {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		background: color-mix(in srgb, var(--gold) 10%, transparent);
		color: color-mix(in srgb, var(--gold) 80%, var(--ink));
		padding: .15rem .5rem;
		white-space: nowrap;
	}
</style>

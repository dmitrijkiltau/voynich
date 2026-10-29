<script>
	import Button from '$lib/components/Button.svelte';

	/**
	 * Parameter row of a client-side check: numeric inputs, an optional seed
	 * with a lock toggle (unlocked = a fresh seed per run, written back after
	 * the run), then `children` for the run buttons or extra controls. Hidden
	 * in print — the protocol cards carry the parameters there.
	 *
	 * @type {{
	 *   fields?: import('./validation.data.js').RunField[],
	 *   seedId?: string,
	 *   seed?: number,
	 *   seedLocked?: boolean,
	 *   seedLabels?: { label: string, locked: string, auto: string },
	 *   children?: import('svelte').Snippet,
	 * }}
	 */
	let {
		fields = [],
		seedId = 'seed-input',
		seed = $bindable(0),
		seedLocked = $bindable(false),
		seedLabels,
		children,
	} = $props();
</script>

<div class="run-controls">
	{#each fields as f (f.id)}
		<label class="lbl-xs ctrl-label" for={f.id}>{f.label}</label>
		<input id={f.id} class="wc-input" type="number" min={f.min} max={f.max} step={f.step} bind:value={f.get, f.set} />
	{/each}

	{#if seedLabels}
		<label class="lbl-xs ctrl-label" for={seedId}>{seedLabels.label}</label>
		<div class="seed-group">
			<input id={seedId} class="wc-input seed-input" type="number" bind:value={seed} disabled={!seedLocked} />
			<Button variant="outline" size="xs" onclick={() => { seedLocked = !seedLocked; }}
				title={seedLocked ? seedLabels.locked : seedLabels.auto}>
				{seedLocked ? '🔒' : '🔮'}
			</Button>
		</div>
	{/if}

	{@render children?.()}
</div>

<style>
	.run-controls {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: .7rem;
		margin-bottom: 1.2rem;

		@media (max-width: 620px) { align-items: stretch; }
		@media print { display: none; }
	}

	.seed-group {
		display: flex;
		align-items: center;
		gap: .3rem;
	}

	.seed-input {
		width: 6rem;

		&:disabled {
			opacity: .6;
			cursor: not-allowed;
		}
	}
</style>

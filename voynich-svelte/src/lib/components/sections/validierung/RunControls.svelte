<script>
	import Button from '$lib/components/Button.svelte';

	/**
	 * Parameter row of a client-side check: numeric inputs, an optional seed
	 * with a lock toggle (unlocked = a fresh seed per run, written back after
	 * the run; typing a seed locks it), then `children` for the run buttons or
	 * extra controls. Hidden in print — the protocol cards carry the parameters
	 * there.
	 *
	 * @type {{
	 *   fields?: import('./validation.data.js').RunField[],
	 *   seedId?: string,
	 *   seed?: number,
	 *   seedLocked?: boolean,
	 *   seedLabels?: { label: string, lock: string, locked: string, auto: string },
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
		<label class="lbl-xs" for={f.id}>{f.label}</label>
		<input id={f.id} class="wc-input" type="number" min={f.min} max={f.max} step={f.step} bind:value={f.get, f.set} />
	{/each}

	{#if seedLabels}
		<label class="lbl-xs" for={seedId}>{seedLabels.label}</label>
		<div class="seed-group">
			<input id={seedId} class="wc-input seed-input" class:seed-input--auto={!seedLocked} type="number" min="0" step="1"
				bind:value={seed} oninput={() => { seedLocked = true; }} />
			<Button variant="outline" size="icon" active={seedLocked} activeVariant="soft"
				aria-pressed={seedLocked} aria-label={seedLabels.lock}
				onclick={() => { seedLocked = !seedLocked; }}
				title={seedLocked ? seedLabels.locked : seedLabels.auto}>
				<svg class="lock-icon" viewBox="0 0 16 16" aria-hidden="true">
					<rect x="3" y="7" width="10" height="7" rx="1" />
					<path d={seedLocked ? 'M5 7V5a3 3 0 0 1 6 0v2' : 'M5 7V5a3 3 0 0 1 5.8-1'} />
				</svg>
			</Button>
		</div>
	{/if}

	{@render children?.()}
</div>

<style>
	.run-controls {
		/* One height for inputs and buttons, so the row reads as one bar. */
		--ctrl-h: 2rem;

		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: .7rem;
		margin-bottom: 1.2rem;

		& :global(.wc-input),
		& :global(.btn) {
			block-size: var(--ctrl-h);
			box-sizing: border-box;
		}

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

		&.seed-input--auto { color: var(--ink-f); }
	}

	.lock-icon {
		width: 1rem;
		height: 1rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
		stroke-linecap: round;
	}
</style>

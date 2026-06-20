<script>
	import { slide } from 'svelte/transition';

	let { input = $bindable(''), onTranslate, hidden = false } = $props();
</script>

{#if input.trim() && !hidden}
	<div class="eva-bar" transition:slide={{ duration: 180, axis: 'y' }}>
		<div class="eva-bar-inner">
			<span class="lbl-2xs bar-label" aria-hidden="true">EVA</span>
			<input
				class="bar-input"
				type="text"
				bind:value={input}
				aria-label="EVA-Eingabe (schwebend)"
				spellcheck="false"
				autocomplete="off"
			/>
			<button class="bar-btn bar-btn--go" onclick={onTranslate}>
				Übersetzen ↑
			</button>
			<button class="bar-btn bar-btn--clear" onclick={() => (input = '')} aria-label="Eingabe löschen">
				✕
			</button>
		</div>
	</div>
{/if}

<style>
	.eva-bar {
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		z-index: var(--z-nav);
		background: color-mix(in srgb, var(--parch-d) 94%, transparent);
		border-top: 1px solid var(--border);
		backdrop-filter: blur(6px);
		-webkit-backdrop-filter: blur(6px);
		padding: .55rem 1rem;

		@media print { display: none; }
	}

	.eva-bar-inner {
		display: flex;
		align-items: center;
		gap: .5rem;
		max-width: calc(100% - var(--sidebar-w));
		margin-left: var(--sidebar-w);

		@media (max-width: 768px) {
			max-width: 100%;
			margin-left: 0;
		}
	}

	.bar-label {
		letter-spacing: .16em;
		color: var(--ink-f);
		flex-shrink: 0;
	}

	.bar-input {
		flex: 1;
		min-width: 0;
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		color: var(--ink);
		background: rgba(255, 255, 255, .65);
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		padding: .3rem .6rem;
		outline: none;
		transition: border-color var(--t-norm), background var(--t-norm);

		&:focus {
			border-color: var(--gold);
			background: rgba(255, 255, 255, .9);
			box-shadow: 0 0 0 2px color-mix(in srgb, var(--gold) 20%, transparent);
		}
	}

	.bar-btn {
		flex-shrink: 0;
		padding: .3rem .65rem;
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .1em;
		border-radius: var(--radius-md);
		cursor: pointer;
		transition: all var(--t-fast);
		border: 1px solid;

		&:focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; }
	}

	.bar-btn--go {
		color: var(--parch);
		background: var(--red);
		border-color: var(--red);

		&:hover {
			background: var(--red-dk);
			border-color: var(--red-dk);
		}
	}

	.bar-btn--clear {
		color: var(--ink-f);
		background: rgba(255, 255, 255, .45);
		border-color: var(--parch-dk);

		&:hover {
			color: var(--red);
			border-color: var(--red);
			background: rgba(255, 255, 255, .8);
		}
	}
</style>

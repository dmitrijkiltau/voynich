<script>
	/**
	 * Verdict banner of a check: tinted in the verdict's colour. Inside a
	 * protocol card it closes the card with a top rule; `detached` frames it
	 * on its own for checks without a card.
	 *
	 * @type {{
	 *   level: 'pass' | 'ok' | 'warn' | 'fail',
	 *   detached?: boolean,
	 *   children: import('svelte').Snippet,
	 * }}
	 */
	let { level, detached = false, children } = $props();

	// 'ok' is the CUT/segmentation verdicts' name for 'pass'.
	const tone = $derived(level === 'ok' ? 'pass' : level);
</script>

<div class="proto-verdict proto-verdict--{tone}" class:proto-verdict--detached={detached}>
	{@render children()}
</div>

<style>
	.proto-verdict {
		--verdict: var(--green);
		padding: .65rem .9rem;
		font-size: var(--text-xs);
		line-height: 1.5;
		border-top: 1px solid var(--parch-dk);
		background: color-mix(in srgb, var(--verdict) 5%, transparent);
		color: var(--verdict);

		&.proto-verdict--warn { --verdict: var(--gold); }
		&.proto-verdict--fail { --verdict: var(--red); }

		&:is(.proto-verdict--warn, .proto-verdict--fail) {
			background: color-mix(in srgb, var(--verdict) 6%, transparent);
		}

		&.proto-verdict--detached {
			border: 1px solid var(--parch-dk);
			margin-bottom: 1.5rem;
		}

		@media print {
			background: none;
			border-left: 3px solid currentColor;
			padding-left: .6rem;
			margin-top: .6rem;
		}
	}
</style>

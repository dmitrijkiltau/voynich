<script>
	/** @type {{ code: string }} */
	let { code } = $props();

	let copied = $state(false);

	async function copy() {
		try {
			await navigator.clipboard.writeText(code);
			copied = true;
			setTimeout(() => (copied = false), 1200);
		} catch { /* clipboard unavailable */ }
	}
</script>

<div class="code-block-wrapper">
	<button class="copy-btn" onclick={copy} type="button">{copied ? 'copied' : 'copy'}</button>
	<pre class="api-code">{code}</pre>
</div>

<style>
	.code-block-wrapper {
		position: relative;
	}

	.copy-btn {
		position: absolute;
		top: .3rem;
		right: .3rem;
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .06em;
		padding: .15rem .4rem .1rem;
		border: 1px solid var(--parch-dk);
		background: color-mix(in srgb, var(--parch) 70%, transparent);
		color: var(--ink-f);
		cursor: pointer;
		opacity: 0;
		transition: opacity var(--t-fast), background var(--t-fast);
		z-index: 1;

		.code-block-wrapper:hover & {
			opacity: 1;
		}

		&:hover {
			background: color-mix(in srgb, var(--parch) 90%, transparent);
			color: var(--ink);
		}

		&:focus-visible {
			opacity: 1;
			outline: 2px solid var(--red);
			outline-offset: 1px;
		}
	}

	.api-code {
		max-height: 30rem;
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		line-height: 1.6;
		color: var(--ink-eva);
		background: var(--parch-d);
		border: 1px solid var(--parch-dk);
		padding: .7rem .9rem;
		overflow-x: auto;
		white-space: pre;
		tab-size: 2;
		margin: 0;
	}
</style>

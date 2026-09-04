<script>
	import { highlightJson, highlightBash } from './api-syntax-highlight.js';

	/** @type {{ code: string, lang?: 'json' | 'bash' }} */
	let { code, lang = 'json' } = $props();

	let copied = $state(false);

	const highlighted = $derived(lang === 'bash' ? highlightBash(code) : highlightJson(code));

	async function copy() {
		try {
			await navigator.clipboard.writeText(code);
			copied = true;
			setTimeout(() => (copied = false), 1200);
		} catch { /* clipboard unavailable */ }
	}
</script>

<div class="code-block-wrapper">
	<button class="copy-btn" onclick={copy} type="button" aria-label={copied ? 'Kopiert' : 'In Zwischenablage kopieren'} title={copied ? 'Kopiert' : 'Kopieren'}>
		{#if copied}
			<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
		{:else}
			<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="1"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
		{/if}
	</button>
	<pre class="api-code"><code>{@html highlighted}</code></pre>
</div>

<style>
	.code-block-wrapper {
		position: relative;
	}

	.copy-btn {
		position: absolute;
		top: .55rem;
		right: .55rem;
		display: grid;
		place-content: center;
		width: 1.6rem;
		height: 1.6rem;
		padding: 0;
		border: none;
		background: transparent;
		color: var(--dark-text-dim);
		cursor: pointer;
		opacity: 0;
		transition: opacity var(--t-fast), color var(--t-fast);
		z-index: 1;

		.code-block-wrapper:hover &,
		.code-block-wrapper:focus-within & {
			opacity: .55;
		}

		.code-block-wrapper:hover &:hover,
		&:focus-visible {
			opacity: 1;
			color: var(--dark-text);
		}

		&:focus-visible {
			opacity: 1;
			outline: 2px solid var(--gold);
			outline-offset: 1px;
		}
	}

	.api-code {
		max-height: 30rem;
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		line-height: 1.65;
		color: var(--dark-text);
		background: var(--dark-surface);
		border: 1px solid var(--dark-border);
		border-radius: var(--radius-md);
		padding: .8rem 2.2rem .8rem 1rem;
		overflow-x: auto;
		white-space: pre;
		tab-size: 2;
		margin: 0;

		&::-webkit-scrollbar { width: 8px; height: 8px; }
		&::-webkit-scrollbar-track {
			background: var(--dark-bg);
			border-radius: var(--radius-btn);
		}
		&::-webkit-scrollbar-thumb {
			background: var(--parch-800);
			border-radius: var(--radius-btn);
		}
		&::-webkit-scrollbar-thumb:hover {
			background: var(--dark-text);
		}

		& code {
			font-family: inherit;
		}

		& :global(.tok-key) { color: var(--tok-key); }
		& :global(.tok-string) { color: var(--tok-str); }
		& :global(.tok-number) { color: var(--tok-num); }
		& :global(.tok-bool),
		& :global(.tok-null) { color: var(--tok-bool); }
		& :global(.tok-comment) { color: var(--dark-text-mid); font-style: italic; }
	}
</style>

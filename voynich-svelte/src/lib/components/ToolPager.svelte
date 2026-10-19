<script>
	import { goto } from '$app/navigation';
	import { tt } from '$lib/i18n/locale.svelte.js';

	/** @typedef {{ href: string, label: string, title?: string }} PagerLink */

	/**
	 * Back link + prev/next for detail pages inside a ToolShell bar. ← / → step
	 * through prev/next unless the user is typing.
	 *
	 * @type {{
	 *   backHref: string,
	 *   backLabel: string,
	 *   prev?: PagerLink | null,
	 *   next?: PagerLink | null,
	 *   position?: string,
	 *   positionTitle?: string,
	 * }}
	 */
	let { backHref, backLabel, prev = null, next = null, position = '', positionTitle = '' } = $props();

	$effect(() => {
		/** @param {KeyboardEvent} e */
		const onKey = (e) => {
			const t = /** @type {HTMLElement | null} */ (e.target);
			const typing = !!t && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName));
			if (typing || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
			const target = e.key === 'ArrowLeft' ? prev : e.key === 'ArrowRight' ? next : null;
			if (!target) return;
			e.preventDefault();
			goto(target.href);
		};
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	});
</script>

<nav class="tool-pager" aria-label={tt('pager.label')}>
	<a class="tool-pager-back" href={backHref}>← {backLabel}</a>
	<span class="tool-pager-steps">
		{#if prev}
			<a class="tool-pager-step" href={prev.href} rel="prev" title={prev.title ?? tt('pager.prev')}>‹ {prev.label}</a>
		{/if}
		{#if position}<span class="tool-pager-pos" title={positionTitle}>{position}</span>{/if}
		{#if next}
			<a class="tool-pager-step" href={next.href} rel="next" title={next.title ?? tt('pager.next')}>{next.label} ›</a>
		{/if}
	</span>
</nav>

<style>
	.tool-pager {
		flex: 1;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: .5rem 1rem;
		min-width: 0;
	}

	.tool-pager-back {
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .05em;
		color: color-mix(in srgb, var(--gold) 75%, var(--dark-text));
		text-decoration: none;
		white-space: nowrap;
		transition: color var(--t-fast);

		&:hover { color: var(--dark-text); }
	}

	.tool-pager-steps {
		display: inline-flex;
		align-items: center;
		gap: .5rem;
		min-width: 0;
	}

	.tool-pager-step {
		max-width: 12rem;
		padding: 2px 10px;
		border: 1px solid var(--dark-border);
		border-radius: var(--radius-sm);
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		color: var(--dark-text-dim);
		text-decoration: none;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		transition: color var(--t-fast), border-color var(--t-fast);

		&:hover,
		&:focus-visible {
			color: var(--dark-text);
			border-color: color-mix(in srgb, var(--gold) 55%, transparent);
		}
	}

	.tool-pager-pos {
		font-family: var(--font-mono);
		font-size: var(--text-mono);
		color: var(--dark-text-mid);
		white-space: nowrap;
	}
</style>

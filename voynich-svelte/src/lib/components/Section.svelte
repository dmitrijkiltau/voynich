<script>
	import { slugify } from '$lib/render-markdown.js';

	/**
	 * @typedef {Object} Props
	 * @property {string} [id] - explicit anchor id; defaults to a slug of `title`. Pass explicitly when `title` is localized, so the anchor stays stable across languages.
	 * @property {string} [title]
	 * @property {string} [description]
	 * @property {'center'|'left'} [position]
	 * @property {string} [ariaLabel]
	 * @property {boolean} [tint] - tinted parchment background, bled to the viewport edge
	 * @property {string} [background] - custom background value, overrides `tint`
	 * @property {boolean} [borderTop] - add a top border in addition to the default bottom border
	 * @property {string} [paddingTop]
	 * @property {string} [paddingBottom]
	 * @property {boolean} [wide] - raise the inner-content cap from 1200px to min(96vw, 1600px)
	 * @property {boolean} [full] - drop the inner-content cap and the side gutter — content runs edge to edge
	 * @property {string} [class]
	 * @property {import('svelte').Snippet} [children]
	 */
	/** @type {Props} */
	let {
		id,
		title = '',
		description = '',
		position = 'center',
		ariaLabel,
		tint = false,
		background,
		borderTop = false,
		paddingTop,
		paddingBottom,
		wide = false,
		full = false,
		class: className = '',
		children,
	} = $props();

	const sectionId = $derived(id ?? (title ? slugify(title) : undefined));

	let copied = $state(false);

	async function copyLink() {
		if (!sectionId) return;
		const url = `${location.origin}${location.pathname}#${sectionId}`;
		try {
			await navigator.clipboard.writeText(url);
			copied = true;
			setTimeout(() => (copied = false), 1200);
		} catch { /* clipboard unavailable */ }
	}
</script>

<section
	class="section-outer"
	class:tint
	class:full
	class:border-top={borderTop}
	id={sectionId}
	aria-label={ariaLabel}
	style:padding-top={paddingTop}
	style:padding-bottom={paddingBottom}
	style:background={background}
>
	<div class="section-inner {className}" class:wide class:full>
		{#if title}
			<div class="section-heading" class:left={position === 'left'}>
				<h2 class="section-title">
					<span>{title}</span>
					{#if sectionId}
						<button
							class="copy-title-btn"
							type="button"
							onclick={copyLink}
							aria-label={copied ? 'Kopiert' : 'Link zu diesem Abschnitt kopieren'}
							title={copied ? 'Kopiert' : 'Link kopieren'}
						>
							{#if copied}
								<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
							{:else}
								<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="1"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
							{/if}
						</button>
					{/if}
				</h2>
				{#if description}
					<p class="section-heading-desc">{description}</p>
				{/if}
			</div>
		{/if}

		{@render children?.()}
	</div>
</section>

<style>
	.section-outer {
		/*
		 * .main-content no longer caps width, so this is naturally full-bleed —
		 * the negative margin just cancels .main-content's own fixed gutter
		 * (a plain constant now, not a viewport-relative calc) so the
		 * background/border reach the true viewport edge.
		 */
		position: relative;
		width: 100%;
		padding-inline: 2.5rem;
		padding-block: var(--section-pad-block);
		border-bottom: 1px solid var(--border);

		@media (max-width: 1200px) {
			padding-inline: 1.8rem;
		}

		&.tint {
			background: var(--parch-l);
		}

		&.full {
			padding-inline: 0;
		}

		&.border-top {
			border-top: 1px solid var(--border);
		}
	}

	/* .section-inner width is provided by the global rule in _utilities.css. */

	.section-heading.left {
		max-width: none;
		margin: 0 0 2.5rem;
		text-align: left;
	}

	.section-title {
		display: inline-flex;
		align-items: center;
		gap: .4em;
	}

	.copy-title-btn {
		display: grid;
		place-content: center;
		width: 1.6rem;
		height: 1.6rem;
		padding: 0;
		border: none;
		background: transparent;
		color: var(--ink-f);
		cursor: pointer;
		opacity: 0;
		transition: opacity var(--t-fast), color var(--t-fast);

		.section-title:hover &,
		.section-title:focus-within & {
			opacity: .55;
		}

		.section-title:hover &:hover,
		&:focus-visible {
			opacity: 1;
			color: var(--red);
		}

		&:focus-visible {
			outline: 2px solid var(--gold);
			outline-offset: 1px;
		}
	}
</style>

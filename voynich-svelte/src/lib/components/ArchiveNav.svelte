<script>
	import { page } from '$app/stores';
	import Button from '$lib/components/Button.svelte';
	import { getArchiveNav, isArchivedPath } from '$lib/components/nav.data.js';
	import { getLocale, tt } from '$lib/i18n/locale.svelte.js';
	import { canonicalize } from '$lib/i18n/link.js';

	/**
	 * Sub navigation bar of the archive: hub, translator, lexicon, grammar,
	 * methodology and the archived validations. Renders on every archived page
	 * (the hub included) and nothing elsewhere. Placed once in each page shell.
	 *
	 * Sticky below the site header by default; ToolShell places it inside its own
	 * sticky bar (`sticky={false}`). `height` reports the bar's height so a sticky
	 * section nav below it can stack under it.
	 *
	 * @type {{ dark?: boolean, sticky?: boolean, height?: number }}
	 */
	let { dark = false, sticky = true, height = $bindable(0) } = $props();

	const show = $derived(isArchivedPath($page.url.pathname));
	const items = $derived(getArchiveNav(getLocale()));
	const current = $derived(canonicalize($page.url.pathname));

	/** @param {{ match: string }} item */
	const isActive = (item) =>
		item.match === '/archive' ? current === item.match : current === item.match || current.startsWith(`${item.match}/`);
</script>

{#if show}
	<nav
		class="archive-nav"
		class:archive-nav--dark={dark}
		class:archive-nav--sticky={sticky}
		aria-label={tt('nav.archive-bar')}
		bind:offsetHeight={height}
	>
		<div class="archive-nav-inner">
			{#each items as item (item.href)}
				<Button
					variant="ghost"
					size="xs"
					tone={dark ? 'warning' : 'primary'}
					{dark}
					href={item.href}
					active={isActive(item)}
					activeVariant={dark ? 'soft' : 'filled'}
					aria-current={isActive(item) ? 'page' : undefined}
				>
					{item.label}
				</Button>
			{/each}
		</div>
	</nav>
{/if}

<style>
	.archive-nav {
		overflow-x: auto;
		overscroll-behavior-x: contain;
		background: var(--parch);
		border-bottom: 1px solid var(--border);

		&.archive-nav--sticky {
			position: sticky;
			top: var(--nav-h, 52px);
			z-index: var(--z-sticky);
		}

		&.archive-nav--dark {
			background: var(--dark-surface);
			border-color: var(--dark-border);
		}

		&::-webkit-scrollbar { height: 2px; }
		&::-webkit-scrollbar-thumb { background: var(--parch-dk); }

		@media print { display: none; }
	}

	.archive-nav-inner {
		display: flex;
		gap: .15rem;
		padding: .35rem 2.5rem;
		max-width: var(--site-max);
		margin: 0 auto;

		& :global(.btn) {
			flex-shrink: 0;
			padding: .4rem .7rem;
			letter-spacing: .08em;
			white-space: nowrap;
		}

		@media (max-width: 1200px) { padding-inline: 1.8rem; }
		@media (max-width: 480px) { padding-inline: 1rem; }
	}
</style>

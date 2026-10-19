<script>
	/**
	 * Two-column dossier body for dark detail pages inside a ToolShell: a sticky,
	 * independently scrolling summary sidebar and a column of ToolPanels. Stacks
	 * into one column on narrow screens.
	 *
	 * @type {{
	 *   side: import('svelte').Snippet,
	 *   children: import('svelte').Snippet,
	 * }}
	 */
	let { side, children } = $props();
</script>

<div class="dossier">
	<aside class="dossier-side">
		{@render side()}
	</aside>
	<div class="dossier-main">
		{@render children()}
	</div>
</div>

<style>
	.dossier {
		--dossier-sticky-top: calc(var(--nav-h) + var(--tool-bar-h, 0px));

		display: grid;
		grid-template-columns: minmax(17rem, 22rem) minmax(0, 1fr);
		align-items: start;
		gap: 1.5rem;
		padding: 1.25rem 2.5rem 2rem;
		background: var(--dark-bg);
		color: var(--dark-text);

		@media (max-width: 1200px) { padding-inline: 1.8rem; }

		@media (max-width: 900px) {
			grid-template-columns: minmax(0, 1fr);
			padding: 1rem;
		}
	}

	.dossier-side {
		position: sticky;
		top: calc(var(--dossier-sticky-top) + 1rem);
		max-height: calc(100dvh - var(--dossier-sticky-top) - 2rem);
		overflow-y: auto;
		overscroll-behavior: contain;
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding-right: .4rem;

		@media (max-width: 900px) {
			position: static;
			max-height: none;
			overflow: visible;
			padding-right: 0;
		}
	}

	.dossier-main {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		min-width: 0;
	}
</style>

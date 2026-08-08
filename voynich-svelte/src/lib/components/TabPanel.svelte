<script>
	/**
	 * Content pane for one <Tabs> entry — pairs with it via `idPrefix`/`id`.
	 * Always mounted (just hidden), so panel state (open <details>, scroll
	 * position, form input) survives switching tabs.
	 *
	 * @typedef {Object} Props
	 * @property {string} id
	 * @property {string} active - the tablist's currently active tab id
	 * @property {string} idPrefix - must match the paired <Tabs idPrefix>
	 * @property {import('svelte').Snippet} [children]
	 */
	/** @type {Props} */
	let { id, active, idPrefix, children } = $props();
</script>

<div
	class="tab-panel"
	id="{idPrefix}-panel-{id}"
	role="tabpanel"
	aria-labelledby="{idPrefix}-tab-{id}"
	hidden={active !== id}
>
	{@render children?.()}
</div>

<style>
	.tab-panel {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;

		&[hidden] {
			display: none;
		}
	}

	@media print {
		.tab-panel[hidden] {
			display: block !important;
		}
	}
</style>

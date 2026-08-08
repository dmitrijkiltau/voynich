<script>
	/**
	 * WAI-ARIA tablist. Renders only the tab buttons — pair each tab id with a
	 * <TabPanel> for the content (see TabPanel.svelte).
	 *
	 * @typedef {Object} Props
	 * @property {{id: string, label: string, count?: number}[]} tabs
	 * @property {string} active - bindable
	 * @property {string} ariaLabel
	 * @property {string} idPrefix - namespaces the generated tab/panel DOM ids so multiple Tabs instances on one page don't collide
	 */
	/** @type {Props} */
	let { tabs, active = $bindable(), ariaLabel, idPrefix } = $props();

	/** Focuses and activates the tab at `index`, wrapping around the ends. @param {number} index */
	function focusTab(index) {
		const wrapped = (index + tabs.length) % tabs.length;
		active = tabs[wrapped].id;
		document.getElementById(`${idPrefix}-tab-${tabs[wrapped].id}`)?.focus();
	}

	/** @param {KeyboardEvent} e */
	function onKeydown(e) {
		const current = tabs.findIndex((t) => t.id === active);
		if (e.key === 'ArrowRight') focusTab(current + 1);
		else if (e.key === 'ArrowLeft') focusTab(current - 1);
		else if (e.key === 'Home') focusTab(0);
		else if (e.key === 'End') focusTab(tabs.length - 1);
		else return;
		e.preventDefault();
	}
</script>

<div class="tabs" role="tablist" aria-label={ariaLabel} tabindex="-1" onkeydown={onKeydown}>
	{#each tabs as tab (tab.id)}
		<button
			class="tab {active === tab.id ? 'active' : ''}"
			role="tab"
			id="{idPrefix}-tab-{tab.id}"
			aria-selected={active === tab.id}
			aria-controls="{idPrefix}-panel-{tab.id}"
			tabindex={active === tab.id ? 0 : -1}
			onclick={() => (active = tab.id)}
		>{tab.label}{#if tab.count != null} <span class="tab-count">{tab.count}</span>{/if}</button>
	{/each}
</div>

<style>
	.tabs {
		display: flex;
		gap: .25rem;
		border-bottom: 2px solid var(--parch-d);
		margin-bottom: 1rem;
	}

	.tab {
		padding: .5rem 1rem;
		background: none;
		border: none;
		border-bottom: 2px solid transparent;
		margin-bottom: -2px;
		font-family: var(--font-ui);
		font-size: var(--text-base);
		font-weight: 600;
		color: var(--ink-f);
		cursor: pointer;
		transition: color var(--t-fast), border-color var(--t-fast);

		&:hover {
			color: var(--ink);
		}

		&.active {
			color: var(--ink);
			border-bottom-color: var(--red);
		}

		&:focus-visible {
			outline: 2px solid var(--red);
			outline-offset: -2px;
		}
	}

	.tab-count {
		font-size: var(--text-2xs);
		font-weight: 600;
		color: var(--ink-f);
		opacity: .7;
	}

	@media print {
		.tabs {
			display: none;
		}
	}
</style>

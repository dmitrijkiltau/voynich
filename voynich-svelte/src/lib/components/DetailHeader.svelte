<script>
	import Section from './Section.svelte';

	/**
	 * @typedef {Object} Props
	 * @property {string} kicker
	 * @property {import('svelte').Snippet} [badges] - chips/badges rendered next to the kicker
	 * @property {import('svelte').Snippet} [footer] - centered row rendered below the main content
	 * @property {import('svelte').Snippet} [children] - main content (h1 + description)
	 */
	/** @type {Props} */
	let { kicker, badges, footer, children } = $props();
</script>

<Section class="detail-header">
	<div class="header-top">
		<span class="kicker">{kicker}</span>
		{@render badges?.()}
	</div>

	{@render children?.()}

	{#if footer}
		<div class="header-footer">
			{@render footer()}
		</div>
	{/if}
</Section>

<style>
	:global(.detail-header) {
		display: grid;
		place-items: center;
		margin: 6rem auto;
		text-align: center;

		& .header-top {
			display: flex;
			align-items: center;
			justify-content: center;
			gap: .5rem;
			margin-bottom: 1.5rem;
		}

		& .kicker {
			letter-spacing: .22em;
		}

		& .header-footer {
			display: flex;
			align-items: center;
			justify-content: center;
			flex-wrap: wrap;
			gap: .5rem;
		}

		& .badge {
			display: inline-flex;
			align-items: center;
			padding: .15rem .6rem;
			font-family: var(--font-smallcaps);
			font-size: var(--text-xs);
			letter-spacing: .08em;
		}

		& .badge--candidate {
			color: var(--gold);
			border: 1px solid var(--gold);
		}

		& .badge--uncertain {
			color: var(--ink-f);
			border: 1px solid var(--parch-dk);
			font-family: var(--font-mono);
		}
	}
</style>

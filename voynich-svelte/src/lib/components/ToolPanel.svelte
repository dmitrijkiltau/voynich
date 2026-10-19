<script>
	/**
	 * Compact titled panel for the main column of dark tool pages (lexicon entry,
	 * rule). A region div rather than a <section>: the global `section + section`
	 * spacing rule (app.css) would push stacked panels apart.
	 *
	 * @type {{
	 *   id: string,
	 *   title: string,
	 *   meta?: string,
	 *   intro?: string,
	 *   actions?: import('svelte').Snippet,
	 *   children: import('svelte').Snippet,
	 * }}
	 */
	let { id, title, meta = '', intro = '', actions, children } = $props();
</script>

<div class="tool-panel" {id} role="region" aria-labelledby="{id}-title">
	<header class="tool-panel-head">
		<h2 id="{id}-title" class="tool-panel-title">{title}</h2>
		{#if meta}<span class="tool-panel-meta">{meta}</span>{/if}
		{#if actions}<span class="tool-panel-actions">{@render actions()}</span>{/if}
	</header>
	<div class="tool-panel-body">
		{#if intro}<p class="tool-panel-intro">{intro}</p>{/if}
		{@render children()}
	</div>
</div>

<style>
	.tool-panel {
		min-width: 0;
		scroll-margin-top: calc(var(--nav-h) + var(--tool-bar-h, 0px) + 1rem);
		border: 1px solid var(--dark-border);
		border-radius: var(--radius-md);
		background: var(--dark-surface);
		color: var(--dark-text);
	}

	.tool-panel-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: .25rem 1rem;
		padding: .55rem .9rem;
		border-bottom: 1px solid var(--dark-border);
	}

	.tool-panel-title {
		margin: 0;
		font-family: var(--font-smallcaps);
		font-size: var(--text-sm);
		font-weight: 400;
		letter-spacing: .08em;
		color: var(--dark-text-dim);
	}

	.tool-panel-meta {
		font-family: var(--font-mono);
		font-size: var(--text-2xs);
		color: var(--dark-text-mid);
	}

	.tool-panel-actions {
		margin-left: auto;
		display: inline-flex;
		align-items: baseline;
		gap: .75rem;
	}

	.tool-panel-body {
		padding: .8rem .9rem .9rem;
	}

	.tool-panel-intro {
		margin: 0 0 .75rem;
		max-width: 60rem;
		font-size: var(--text-xs);
		line-height: 1.5;
		color: var(--dark-text-mid);
	}
</style>

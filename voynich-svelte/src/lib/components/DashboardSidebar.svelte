<script>
	/** @type {{ navItems?: Array<{id: string, label: string}>, activeId?: string, menuOpen?: boolean, stats?: Record<string, any>, onNavigate?: (id: string) => void, children?: import('svelte').Snippet }} */
	let {
		navItems = [],
		activeId = $bindable(''),
		menuOpen = $bindable(false),
		stats = {},
		onNavigate = (/** @type {string} */ _id) => {},
		children,
	} = $props();

	import Button from '$lib/components/Button.svelte';

	function exportMarkdown() {
		window.open('/voynich-mapping.md', '_blank');
	}
</script>

<aside class="sidebar" class:open={menuOpen} aria-label="Seitennavigation">
	{#if navItems.length > 0}
		<nav class="sidebar-nav">
			{#each navItems as item (item.id)}
				<Button
					variant="ghost"
					size="sm"
					fullWidth
					active={activeId === item.id}
					activeVariant="accent-left"
					tone="primary"
					onclick={() => onNavigate(item.id)}
				>
					{item.label}
				</Button>
			{/each}
		</nav>
	{/if}

	{@render children?.()}

	<div class="sidebar-stats" class:stats-top={navItems.length === 0}>
		<a href="/lexikon" class="sidebar-stat">
			<span class="ss-n">{stats.lexicon}</span>
			<span class="lbl-2xs ss-l">Lexikon</span>
		</a>
		<a href="/grammatik#regeln" class="sidebar-stat">
			<span class="ss-n">{stats.rules}</span>
			<span class="lbl-2xs ss-l">Regeln</span>
		</a>
		<a href="/methodik#backtest" class="sidebar-stat sidebar-stat--full">
			<span class="ss-n">{stats.backtest}</span>
			<span class="lbl-2xs ss-l">Rückwärtstest</span>
		</a>
	</div>

	<div class="sidebar-actions">
		<Button variant="outline" size="xs" fullWidth onclick={() => window.print()} title="Exportieren oder drucken">
			Drucken
		</Button>
		<Button variant="outline" size="xs" fullWidth onclick={exportMarkdown} title="Markdown-Export in neuem Tab öffnen">
			Markdown
		</Button>
	</div>

	<div class="sidebar-meta">{stats.date} · v{stats.version}</div>
</aside>

<style>
	.sidebar {
		position: sticky;
		top: var(--nav-h, 52px);
		height: calc(100dvh - var(--nav-h, 52px));
		overflow: auto;
		background: var(--parch-d);
		border-right: 1px solid var(--border);
		display: flex;
		flex-direction: column;
		padding: 1.8rem 0 2rem;
		z-index: var(--z-sidebar);
		transition: transform var(--t-slow) ease;

		&::-webkit-scrollbar { width: 4px; }

		@media (max-width: 768px) {
			position: fixed;
			top: var(--nav-h, 52px);
			left: 0;
			height: calc(100% - var(--nav-h, 52px));
			transform: translateX(-100%);
			box-shadow: var(--shadow-sidebar);

			&.open { transform: translateX(0); }
		}
	}

	.sidebar-nav {
		display: flex;
		flex-direction: column;
		gap: .1rem;
		padding: 0 .8rem;
		flex: 1;

		& :global(.btn) {
			justify-content: flex-start;
			padding: .55rem .8rem;
			letter-spacing: .08em;
		}
	}

	.sidebar-stats {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: .35rem;
		padding: 1rem;
		border-top: 1px solid var(--parch-dk);
		margin-top: auto;

		&.stats-top {
			margin-top: 0;
			border-top: none;
		}

		& .sidebar-stat--full { grid-column: 1 / -1; }

		& .sidebar-stat {
			text-align: center;
			padding: .4rem .2rem;
			background: rgba(255, 255, 255, .3);
			border: 1px solid var(--parch-dk);
			text-decoration: none;

			& .ss-n {
				display: block;
				font-family: var(--font-display);
				font-size: var(--text-md);
				color: var(--red);
				line-height: 1.1;
			}

			& .ss-l {
				display: block;
				letter-spacing: .08em;
			}
		}
	}

	.sidebar-actions {
		display: flex;
		flex-direction: column;
		gap: .3rem;
		padding: .5rem 1rem 0;
	}

	.sidebar-meta {
		font-size: var(--text-xs);
		color: var(--ink-f);
		text-align: center;
		padding: .7rem 1rem 0;
		font-family: var(--font-smallcaps);
		letter-spacing: .1em;
	}
</style>

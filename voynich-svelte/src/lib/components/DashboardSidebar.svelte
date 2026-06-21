<script>
	/** @type {{ navItems: Array<{id: string, label: string}>, activeId: string, menuOpen: boolean, stats: Record<string, any>, onNavigate: (id: string) => void }} */
	let {
		navItems = [],
		activeId = $bindable(''),
		menuOpen = $bindable(false),
		stats = {},
		onNavigate = (/** @type {string} */ _id) => {},
	} = $props();

	function exportMarkdown() {
		window.open('/voynich-mapping.md', '_blank');
	}
</script>

<aside class="sidebar" class:open={menuOpen} aria-label="Seitennavigation">
	<div class="sidebar-brand">
		<div class="lbl-2xs brand-kicker">Voynich-Manuskript</div>
		<div class="brand-name">EVA → Hebräisch</div>
		<div class="brand-sub">Formales Mapping-Dokument</div>
	</div>

	<nav class="sidebar-nav">
		{#each navItems as item (item.id)}
			<button
				class="nav-item"
				class:active={activeId === item.id}
				onclick={() => onNavigate(item.id)}
			>
				{item.label}
			</button>
		{/each}
	</nav>

	<div class="sidebar-stats">
		<div class="sidebar-stat">
			<span class="ss-n">{stats.lexicon}</span>
			<span class="lbl-2xs ss-l">Lexikon</span>
		</div>
		<div class="sidebar-stat">
			<span class="ss-n">{stats.rules}</span>
			<span class="lbl-2xs ss-l">Regeln</span>
		</div>
		<div class="sidebar-stat sidebar-stat--full">
			<span class="ss-n">{stats.backtest}</span>
			<span class="lbl-2xs ss-l">Rückwärtstest</span>
		</div>
	</div>

	<button class="print-btn" onclick={() => window.print()} title="Exportieren oder drucken">
		Drucken
	</button>
	<button class="print-btn" onclick={exportMarkdown} title="Markdown-Export in neuem Tab öffnen">
		Markdown
	</button>

	<div class="sidebar-meta">{stats.date} · v{stats.version}</div>
</aside>

<style>
	.sidebar {
		position: sticky;
		top: 0;
		height: 100dvh;
		overflow: auto;
		background: var(--parch-d);
		border-right: 1px solid var(--border);
		display: flex;
		flex-direction: column;
		padding: 1.8rem 0 2rem;
		z-index: var(--z-sidebar);
		transition: transform var(--t-slow) ease;

		&::-webkit-scrollbar { width: 4px; }
		&::-webkit-scrollbar-thumb { background: var(--parch-dk); border-radius: var(--radius); }

		@media (max-width: 768px) {
			position: fixed;
			top: 0;
			left: 0;
			height: 100%;
			transform: translateX(-100%);
			padding: 4.8rem 0 2rem;
			box-shadow: 2px 0 16px rgba(0, 0, 0, .15);

			&.open { transform: translateX(0); }
		}
	}

	.sidebar-brand {
		padding: 0 1.4rem 1.4rem;
		border-bottom: 1px solid var(--border);
		margin-bottom: 1rem;
		text-align: center;

		& .brand-kicker {
			letter-spacing: .2em;
			margin-bottom: .4rem;
		}

		& .brand-name {
			font-family: var(--font-display);
			font-size: 1.4rem;
			color: var(--red);
			line-height: 1.2;
		}

		& .brand-sub {
			font-family: var(--font-smallcaps);
			font-size: var(--text-2xs);
			letter-spacing: .1em;
			color: var(--ink-f);
			margin-top: .25rem;
		}
	}

	.sidebar-nav {
		display: flex;
		flex-direction: column;
		gap: .1rem;
		padding: 0 .8rem;
		flex: 1;
	}

	.nav-item {
		display: block;
		width: 100%;
		text-align: left;
		padding: .55rem .8rem;
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .08em;
		color: var(--ink-l);
		border-radius: var(--radius);
		border-left: 2px solid transparent;
		cursor: pointer;
		transition: all var(--t-norm);

		&:hover {
			background: rgba(0, 0, 0, .04);
			color: var(--ink);
		}

		&.active {
			background: rgba(122, 28, 28, .07);
			color: var(--red);
			border-left-color: var(--red);
			padding-left: .6rem;
		}
	}

	.sidebar-stats {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: .35rem;
		padding: 1rem;
		border-top: 1px solid var(--parch-dk);
		margin-top: auto;

		& .sidebar-stat--full { grid-column: 1 / -1; }

		& .sidebar-stat {
			text-align: center;
			padding: .4rem .2rem;
			background: rgba(255, 255, 255, .3);
			border: 1px solid var(--parch-dk);
			border-radius: var(--radius);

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

	.print-btn {
		margin: .5rem 1rem 0;
		width: calc(100% - 2rem);
		padding: .45rem .8rem;
		font-family: var(--font-smallcaps);
		font-size: var(--text-2xs);
		letter-spacing: .12em;
		text-transform: uppercase;
		color: var(--ink-f);
		border: 1px solid var(--parch-dk);
		border-radius: var(--radius);
		background: rgba(255, 255, 255, .3);
		cursor: pointer;
		transition: all var(--t-norm);

		&:hover {
			background: rgba(255, 255, 255, .7);
			color: var(--ink);
			border-color: var(--border);
		}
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

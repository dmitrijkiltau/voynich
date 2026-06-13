<script>
	import { pushState, replaceState } from '$app/navigation';

	/** @type {{ html: string, headings: Array<{depth: number, text: string, id: string}>, title: string, subtitle?: string, mdUrl: string }} */
	let { html, headings, title, subtitle = '', mdUrl } = $props();

	let scrollProgress = $state(0);
	let activeId       = $state('');
	let menuOpen       = $state(false);

	// Only H2 headings in the nav; H1 is the page title, H3+ are too granular
	const navItems = $derived(headings.filter(h => h.depth === 2));

	$effect(() => {
		function update() {
			const dh = document.documentElement.scrollHeight - window.innerHeight;
			scrollProgress = dh > 0 ? (window.scrollY / dh) * 100 : 0;
		}
		window.addEventListener('scroll', update, { passive: true });
		update();
		return () => window.removeEventListener('scroll', update);
	});

	$effect(() => {
		// Set initial active from hash or first H2
		if (!activeId) {
			activeId = headings.find(h => h.depth === 2)?.id ?? headings[0]?.id ?? '';
		}

		const syncFromHash = () => {
			const id = location.hash.slice(1);
			if (id && headings.some(h => h.id === id)) activeId = id;
		};
		syncFromHash();

		const targets = navItems.map(h => document.getElementById(h.id)).filter(Boolean);
		const observer = new IntersectionObserver(
			entries => {
				const vis = entries.filter(e => e.isIntersecting);
				if (!vis.length) return;
				const best = vis.reduce((a, b) =>
					Math.abs(a.boundingClientRect.top) < Math.abs(b.boundingClientRect.top) ? a : b
				);
				activeId = best.target.id;
				if (location.hash !== `#${best.target.id}`) {
					replaceState(`#${best.target.id}`, {});
				}
			},
			{ threshold: [0, 0.1, 0.3], rootMargin: '-12% 0px -65% 0px' }
		);
		for (const el of targets) if (el) observer.observe(el);

		window.addEventListener('popstate', syncFromHash);
		window.addEventListener('hashchange', syncFromHash);

		return () => {
			observer.disconnect();
			window.removeEventListener('popstate', syncFromHash);
			window.removeEventListener('hashchange', syncFromHash);
		};
	});

	/** @param {string} id */
	function scrollTo(id) {
		document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
		activeId = id;
		pushState(`#${id}`, {});
		menuOpen = false;
	}

	$effect(() => {
		/** @param {MouseEvent} e */
		function onAnchorClick(e) {
			const anchor = /** @type {HTMLElement|null} */ (e.target)?.closest?.('.anchor');
			if (!anchor) return;
			e.preventDefault();
			const href = anchor.getAttribute('href') ?? '';
			pushState(href, {});
			activeId = href.slice(1);
			navigator.clipboard?.writeText(location.href).catch(() => {});
			const orig = anchor.textContent;
			anchor.textContent = '✓';
			setTimeout(() => { anchor.textContent = orig; }, 1200);
		}
		document.addEventListener('click', onAnchorClick);
		return () => document.removeEventListener('click', onAnchorClick);
	});
</script>

<svelte:head>
	<title>{title}</title>
</svelte:head>

<div class="reading-progress" role="progressbar"
	aria-valuenow={Math.round(scrollProgress)} aria-valuemin="0" aria-valuemax="100"
	aria-label="Lesefortschritt">
	<div class="reading-progress-fill" style="width: {scrollProgress}%"></div>
</div>

<header class="mobile-header">
	<span class="mobile-title">{title}</span>
	<button class="menu-toggle" onclick={() => menuOpen = !menuOpen} aria-label="Navigation öffnen/schließen">
		{menuOpen ? '✕' : '☰'}
	</button>
</header>

{#if menuOpen}
	<div class="menu-overlay visible" onclick={() => menuOpen = false} aria-hidden="true"></div>
{/if}

<div class="app-shell">
	<aside class="sidebar" class:open={menuOpen} aria-label="Seitennavigation">
		<div class="sidebar-brand">
			<div class="lbl-2xs brand-kicker">Voynich-Manuskript</div>
			<div class="brand-name">{title}</div>
			{#if subtitle}<div class="brand-sub">{subtitle}</div>{/if}
		</div>

		{#if navItems.length > 0}
			<nav class="sidebar-nav">
				{#each navItems as item (item.id)}
					<button
						class="nav-item"
						class:active={activeId === item.id}
						onclick={() => scrollTo(item.id)}
					>
						{item.text}
					</button>
				{/each}
			</nav>
		{/if}

		<div class="sidebar-actions">
			<button class="action-btn" onclick={() => window.print()} title="Exportieren oder drucken">
				Drucken
			</button>
			<a class="action-btn" href={mdUrl} title="Rohe Markdown-Datei öffnen">
				Markdown
			</a>
		</div>
	</aside>

	<main class="main-content">
		{@html html}
	</main>
</div>

<style>
	/* ── Reading progress ───────────────────────────────── */

	.reading-progress {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		height: 3px;
		z-index: var(--z-progress);
		background: var(--parch-d);
	}

	.reading-progress-fill {
		height: 100%;
		background: var(--red);
		transition: width var(--t-fast) linear;
	}

	/* ── App shell ──────────────────────────────────────── */

	.app-shell {
		display: grid;
		grid-template-columns: var(--sidebar-w) 1fr;
		min-height: 100dvh;

		@media (max-width: 768px) {
			grid-template-columns: 1fr;
			padding-top: var(--nav-h);
		}
	}

	/* ── Sidebar ────────────────────────────────────────── */

	.sidebar {
		position: sticky;
		top: 0;
		height: 100dvh;
		overflow-y: auto;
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
			box-shadow: 2px 0 16px rgba(0,0,0,.15);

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
			font-size: 1.15rem;
			color: var(--red);
			line-height: 1.3;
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
		overflow-y: auto;
	}

	.nav-item {
		display: block;
		width: 100%;
		text-align: left;
		padding: .5rem .8rem;
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .06em;
		color: var(--ink-l);
		border-radius: var(--radius);
		border-left: 2px solid transparent;
		cursor: pointer;
		transition: all var(--t-norm);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;

		&:hover {
			background: rgba(0,0,0,.04);
			color: var(--ink);
		}

		&.active {
			background: rgba(122,28,28,.07);
			color: var(--red);
			border-left-color: var(--red);
			padding-left: .6rem;
		}
	}

	.sidebar-actions {
		display: flex;
		flex-direction: column;
		gap: .4rem;
		padding: 1rem 1rem 0;
		border-top: 1px solid var(--parch-dk);
		margin-top: auto;
	}

	.action-btn {
		display: block;
		width: 100%;
		padding: .45rem .8rem;
		font-family: var(--font-smallcaps);
		font-size: var(--text-2xs);
		letter-spacing: .12em;
		text-transform: uppercase;
		color: var(--ink-f);
		border: 1px solid var(--parch-dk);
		border-radius: var(--radius);
		background: rgba(255,255,255,.3);
		cursor: pointer;
		transition: all var(--t-norm);
		text-align: center;
		text-decoration: none;

		&:hover {
			background: rgba(255,255,255,.7);
			color: var(--ink);
			border-color: var(--border);
		}
	}

	/* ── Mobile header ──────────────────────────────────── */

	.mobile-header {
		display: none;
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		height: var(--nav-h);
		z-index: var(--z-nav);
		background: var(--parch-d);
		border-bottom: 1px solid var(--border);
		align-items: center;
		padding: 0 1rem;
		gap: .8rem;

		@media (max-width: 768px) { display: flex; }

		& .mobile-title {
			font-family: var(--font-display);
			font-size: var(--text-md);
			color: var(--red);
			flex: 1;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}

		& .menu-toggle {
			width: 36px;
			height: 36px;
			flex-shrink: 0;
			display: flex;
			align-items: center;
			justify-content: center;
			font-size: var(--text-md);
			color: var(--ink-l);
			border: 1px solid var(--parch-dk);
			border-radius: var(--radius);
			background: rgba(255,255,255,.5);
			cursor: pointer;
			transition: all var(--t-norm);

			&:hover {
				background: rgba(255,255,255,.8);
				color: var(--ink);
			}
		}
	}

	.menu-overlay {
		display: none;
		position: fixed;
		inset: 0;
		background: rgba(0,0,0,.3);
		z-index: var(--z-sticky);

		@media (max-width: 768px) {
			&.visible { display: block; }
		}
	}

	/* ── Main content ───────────────────────────────────── */

	.main-content {
		min-width: 0;
		padding: 3rem 3.5rem 6rem;
		max-width: calc(var(--content-max) + 7rem);

		@media (max-width: 1100px) { padding: 2rem 2rem 5rem; }
		@media (max-width: 768px)  { padding: 1.5rem 1rem 4rem; }
	}

	/* ── Markdown content styles ────────────────────────── */

	.main-content :global(h1) {
		font-family: var(--font-display);
		font-size: var(--text-2xl);
		font-weight: 400;
		color: var(--red);
		line-height: 1.2;
		margin: 0 0 1.2rem;
		padding-bottom: .6rem;
		border-bottom: 1.5px solid var(--border);
		position: relative;

		@media (max-width: 768px) { font-size: 1.6rem; }
	}

	.main-content :global(h2) {
		font-family: var(--font-display);
		font-size: var(--text-xl);
		font-weight: 400;
		color: var(--ink);
		margin: 3rem 0 1rem;
		padding-bottom: .35rem;
		border-bottom: 1px solid var(--parch-dk);
		position: relative;
		scroll-margin-top: 1.5rem;
	}

	.main-content :global(h3) {
		font-family: var(--font-serif);
		font-size: var(--text-md);
		font-weight: 600;
		color: var(--ink-l);
		margin: 1.8rem 0 .5rem;
		position: relative;
		scroll-margin-top: 1.5rem;
	}

	/* Anchor links on headings */
	.main-content :global(h1),
	.main-content :global(h2),
	.main-content :global(h3) {
		& :global(.anchor) {
			position: absolute;
			left: -1.25em;
			top: 50%;
			transform: translateY(-50%);
			opacity: 0;
			text-decoration: none;
			color: var(--red);
			font-family: var(--font-mono);
			font-size: .85em;
			font-weight: 400;
			line-height: 1;
			transition: opacity var(--t-norm), color var(--t-norm);
			user-select: none;

			@media (max-width: 768px) { display: none; }
		}

		&:hover :global(.anchor) { opacity: .5; }
		& :global(.anchor:hover) { opacity: 1 !important; color: var(--red-dk); }
	}

	.main-content :global(p) {
		font-family: var(--font-serif);
		font-size: var(--text-base);
		line-height: 1.75;
		color: var(--ink);
		margin: .7rem 0;
	}

	.main-content :global(strong) {
		color: var(--ink);
		font-weight: 700;
	}

	.main-content :global(em) {
		color: var(--ink-f);
		font-style: italic;
	}

	.main-content :global(code) {
		font-family: var(--font-mono);
		font-size: .88em;
		color: var(--ink-eva);
		background: rgba(0,0,0,.05);
		padding: .1em .35em;
		border-radius: var(--radius);
	}

	.main-content :global(hr) {
		border: none;
		border-top: 1px solid var(--parch-dk);
		margin: 2.5rem 0;
	}

	.main-content :global(ul),
	.main-content :global(ol) {
		font-family: var(--font-serif);
		font-size: var(--text-base);
		line-height: 1.7;
		padding-left: 1.5rem;
		margin: .6rem 0;
	}

	.main-content :global(li) {
		margin: .2rem 0;
	}

	.main-content :global(table) {
		border-collapse: collapse;
		width: 100%;
		margin: 1.2rem 0;
		font-size: var(--text-sm);
		font-family: var(--font-serif);
	}

	.main-content :global(th) {
		background: var(--parch-d);
		color: var(--ink-l);
		font-family: var(--font-smallcaps);
		font-size: var(--text-xs);
		letter-spacing: .07em;
		padding: .45em .8em;
		border: 1px solid var(--parch-dk);
		text-align: left;
	}

	.main-content :global(td) {
		padding: .4em .8em;
		border: 1px solid var(--parch-dk);
		vertical-align: top;
	}

	.main-content :global(tr:nth-child(even) td) {
		background: rgba(0,0,0,.02);
	}

	/* Print */
	@media print {
		.reading-progress,
		.mobile-header,
		.menu-overlay,
		.sidebar { display: none !important; }

		.app-shell {
			display: block;
		}

		.main-content {
			padding: 0;
			max-width: 100%;
		}

		.main-content :global(.anchor) { display: none; }
	}
</style>

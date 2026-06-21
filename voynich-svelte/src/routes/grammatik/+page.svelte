<script>
import { STATS, RULES } from '$lib';
import { goto } from '$app/navigation';
import DashboardSidebar from '$lib/components/DashboardSidebar.svelte';
import GrammarRulesSection from '$lib/components/sections/GrammarRulesSection.svelte';
import GrammarSection from '$lib/components/sections/GrammarSection.svelte';
import { CONTENT } from '$lib/content.js';

	const navItems = CONTENT.nav;
	const NAV_ROUTES = Object.fromEntries(navItems.map(n => [n.id, n.route]));

	let activeSection = $state('grammar');
	let menuOpen      = $state(false);
</script>

<svelte:head>
	<title>Grammatik — Voynich Mapping {STATS.version}</title>
	<meta name="description" content="Grammatikregeln des Voynich-Manuskripts: Präfix-System, Suffix-System, Verb-Paradigma und formale Grammatikregeln (R1–R59)." />
</svelte:head>

<div class="app-shell">
	<DashboardSidebar
		bind:activeId={activeSection}
		bind:menuOpen
		{navItems}
		stats={STATS}
		onNavigate={(/** @type {string} */ id) => {
			const route = NAV_ROUTES[id];
			if (route && route !== '/grammatik/') {
				goto(route);
				menuOpen = false;
				return;
			}
			activeSection = id;
			menuOpen = false;
		}}
	/>

	<main class="main-content">
		<header class="page-header">
			<div class="lbl-xs kicker">Voynich-Manuskript · Version {STATS.version}</div>
			<h1>Grammatik</h1>
			<div class="subtitle">{RULES.length} Regeln ({RULES.filter(r => !r.candidate).length} validiert)</div>
		</header>

		<div class="section" id="grammar">
			<GrammarSection />
		</div>

		<div class="section" id="grammar-rules">
			<GrammarRulesSection />
		</div>

		<footer class="page-footer">
			<p>Voynich-Manuskript — Formales Mapping-Dokument · Version {STATS.version} · {STATS.date}</p>
			<p>Lexikon: {STATS.lexicon} Einträge · Grammatikregeln: {STATS.rules} · Rückwärtstest: {STATS.backtestFraction}</p>
			<a href="https://kiltau.com/legal-notice" target="_blank" rel="noopener" class="legal-link">Impressum & Datenschutz</a>
		</footer>
	</main>
</div>

<style>
	.app-shell {
		display: grid;
		grid-template-columns: var(--sidebar-w) 1fr;
		min-height: 100dvh;
		transition: margin-right var(--t-slower) ease;

		@media (min-width: 1024px) {
			margin-right: var(--context-panel-padding, 0px);
		}

		@media (max-width: 768px) {
			grid-template-columns: 1fr;
			padding-top: var(--nav-h);
		}
	}

	.main-content {
		min-width: 0;
		padding: 0 2.5rem 6rem;

		@media (max-width: 1100px) { padding: 0 1.8rem 5rem; }
		@media (max-width: 768px)  { padding: 0 1rem 4rem; }
	}

	.page-header {
		text-align: center;
		padding: 4rem 0 2rem;
		margin-bottom: 2rem;
		border-bottom: 1.5px solid var(--border);

		& .kicker {
			letter-spacing: .22em;
			margin-bottom: .9rem;
		}

		& h1 {
			font-family: var(--font-display);
			font-size: var(--text-2xl);
			font-weight: 400;
			line-height: 1.2;
			margin-bottom: .45rem;
			color: var(--red);
		}

		& .subtitle {
			font-family: var(--font-display);
			font-style: italic;
			font-size: var(--text-md);
			color: var(--ink-l);
		}
	}

	.page-footer {
		margin-top: 4rem;
		padding-top: 2rem;
		border-top: 1px solid var(--parch-dk);
		font-size: var(--text-sm);
		color: var(--ink-f);
		text-align: center;
		line-height: 1.7;

		& p { margin-bottom: .3rem; }
	}

	.legal-link {
		display: inline-block;
		font-size: var(--text-sm);
		color: var(--color-text);
		text-decoration: none;
	}

	.section {
		& + section {
			margin-top: 6rem;
		}
	}

	@media print {
		.sidebar { display: none !important; }
		.app-shell { display: block; }
		.main-content { padding: 0; }
	}
</style>

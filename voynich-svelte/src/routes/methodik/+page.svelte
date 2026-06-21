<script>
	import { STATS } from '$lib';
	import DashboardSidebar from '$lib/components/DashboardSidebar.svelte';
	import MethodologySection from '$lib/components/sections/MethodologySection.svelte';
	import MappingSection from '$lib/components/sections/MappingSection.svelte';
	import BacktestSection from '$lib/components/sections/BacktestSection.svelte';
	import WordClassesSection from '$lib/components/sections/WordClassesSection.svelte';
	import MarginStarsSection from '$lib/components/sections/MarginStarsSection.svelte';
	import OpenProblemsSection from '$lib/components/sections/OpenProblemsSection.svelte';

	const navItems = [
		{ id: 'methodology',    label: 'Methodik' },
		{ id: 'mapping',        label: 'Zeichenmapping' },
		{ id: 'backwards-test', label: 'Rückwärtstest' },
		{ id: 'word-classes',   label: 'Wortklassen-System' },
		{ id: 'margin-stars',   label: 'Randstern-System' },
		{ id: 'open-problems',  label: 'Offene Probleme' },
	];

	let activeSection = $state('methodology');
	let menuOpen      = $state(false);
</script>

<svelte:head>
	<title>Methodik & Zeichenmapping — Voynich Mapping {STATS.version}</title>
	<meta
		name="description"
		content="Methodik und Zeichenmapping des Voynich-Manuskripts: EVA → Hebräisch-Aramäisch. Rückwärtstest-Prinzip, Konfidenzskala, Anker-Folios und vollständiges EVA-Zeichenmapping."
	/>
</svelte:head>

<div class="app-shell">
	<DashboardSidebar
		bind:activeId={activeSection}
		bind:menuOpen
		{navItems}
		stats={STATS}
		onNavigate={(/** @type {string} */ id) => {
			document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
			activeSection = id;
			menuOpen = false;
		}}
	/>

	<main class="main-content">
		<header class="page-header">
			<div class="lbl-xs kicker">Voynich-Manuskript · Version {STATS.version}</div>
			<h1>Methodik & Zeichenmapping</h1>
			<div class="subtitle">EVA → Hebräisch-Aramäisch — Grundlagen & formales Mapping</div>
		</header>

		<!-- Methodik -->
		<div class="section" id="methodology">
			<MethodologySection />
		</div>

		<!-- Zeichenmapping -->
		<div class="section" id="mapping">
			<MappingSection />
		</div>

		<!-- Rückwärtstest -->
		<BacktestSection />

		<!-- Wortklassen -->
		<WordClassesSection />

		<!-- Randstern-System -->
		<MarginStarsSection />

		<!-- Offene Probleme -->
		<OpenProblemsSection />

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

	/* ── Page footer ────────────────────────────────────────── */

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

	@media print {
		.app-shell { display: block; }
		.main-content { padding: 0; }
	}
</style>

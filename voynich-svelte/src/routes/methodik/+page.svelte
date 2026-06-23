<script>
	import { STATS } from '$lib';
	import DashboardSidebar from '$lib/components/DashboardSidebar.svelte';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import MethodologySection from '$lib/components/sections/methodology/MethodologySection.svelte';
	import MappingSection from '$lib/components/sections/methodology/MappingSection.svelte';
	import { evaBar } from '$lib/eva-bar.svelte.js';
	import BacktestSection from '$lib/components/sections/methodology/BacktestSection.svelte';
	import WordClassesSection from '$lib/components/sections/methodology/WordClassesSection.svelte';
	import MarginStarsSection from '$lib/components/sections/methodology/MarginStarsSection.svelte';
	import OpenProblemsSection from '$lib/components/sections/methodology/OpenProblemsSection.svelte';
  import PageFooter from '$lib/components/PageFooter.svelte';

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
		<PageHeader
			kicker="Voynich-Manuskript · Version {STATS.version}"
			title="Methodik & Zeichenmapping"
			subtitle="EVA → Hebräisch-Aramäisch — Grundlagen & formales Mapping"
		/>

		<!-- Methodik -->
		<div class="section" id="methodology">
			<MethodologySection />
		</div>

		<!-- Zeichenmapping -->
		<div class="section" id="mapping">
			<MappingSection onInsert={evaBar.insert} />
		</div>

		<!-- Rückwärtstest -->
		<BacktestSection />

		<!-- Wortklassen -->
		<WordClassesSection />

		<!-- Randstern-System -->
		<MarginStarsSection />

		<!-- Offene Probleme -->
		<OpenProblemsSection />

		<PageFooter
			subtitle="Lexikon: {STATS.lexicon} Einträge · {STATS.rules} Grammatikregeln · {STATS.backtestFraction} Rückwärtstest-Übereinstimmung"
		/>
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

	@media print {
		.app-shell { display: block; }
		.main-content { padding: 0; }
	}
</style>

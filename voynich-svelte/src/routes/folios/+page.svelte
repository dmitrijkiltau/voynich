<script>
	import { STATS } from '$lib';
	import { totals } from '$lib/components/sections/folios/folio-register.data.js';
	import DashboardSidebar from '$lib/components/DashboardSidebar.svelte';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import FolioRegisterSection from '$lib/components/sections/folios/FolioRegisterSection.svelte';
  import LanguageASection from '$lib/components/sections/folios/LanguageASection.svelte';
  import PageFooter from '$lib/components/PageFooter.svelte';

	const navItems = [
		{ id: 'folio-register', label: 'Folio-Register' },
		{ id: 'language-a',     label: 'Sprache A' },
	];

	let activeSection = $state('folio-register');
	let menuOpen = $state(false);
</script>

<svelte:head>
	<title>Folio-Register — Voynich Mapping {STATS.version}</title>
	<meta name="description" content="Analysefortschritt des Voynich-Manuskripts nach Lage und Folio: {totals.totalConfirmed} erstanalysierte, {totals.totalPartial} transkribierte Folios von {totals.totalAnalyzable} auswertbaren Folios." />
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
			kicker="Voynich-Manuskript · {totals.totalAnalyzable} auswertbare Folios"
			title="Folio-Register"
			subtitle="Analysefortschritt nach Lage und Folio"
		/>

		<FolioRegisterSection />

		<LanguageASection />

		<PageFooter 
			subtitle="{totals.totalConfirmed} erstanalysierte Folios · {totals.totalPartial} transkribiert · {totals.totalNone} ausstehend"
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

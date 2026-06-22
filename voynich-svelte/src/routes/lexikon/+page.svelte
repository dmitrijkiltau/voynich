<script>
	import { STATS, LEXICON } from '$lib';
	import DashboardSidebar from '$lib/components/DashboardSidebar.svelte';
  import PageFooter from '$lib/components/PageFooter.svelte';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import LexiconSection from '$lib/components/sections/lexicon/LexiconSection.svelte';

	let activeSection = $state('lexicon');
	let menuOpen      = $state(false);
	let evaInput      = $state('');
	let lexiconFilter = $state('');
</script>

<svelte:head>
	<title>Lexikon — Voynich Mapping {STATS.version}</title>
	<meta name="description" content="Vollständiges Lexikon des Voynich-Manuskripts mit hebräisch-aramäischen Einträgen, EVA-Transkription, Konfidenzstufen und morphologischer Analyse." />
</svelte:head>

<div class="app-shell">
	<DashboardSidebar
		bind:activeId={activeSection}
		bind:menuOpen
		stats={STATS}
	/>

	<main class="main-content">
		<PageHeader
			kicker="Voynich-Manuskript · Version {STATS.version}"
			title="Lexikon"
			subtitle="{LEXICON.filter(e => !e.candidate).length} bestätigte Einträge · Hebräisch-Aramäisch"
		/>

		<div class="section" id="lexicon">
			<LexiconSection onInsert={(/** @type {string} */ eva) => { evaInput += eva + ' '; }} bind:filter={lexiconFilter} />
		</div>

		<PageFooter 
			subtitle="Lexikon: {STATS.lexicon} Einträge · Grammatikregeln: {STATS.rules} · Rückwärtstest: {STATS.backtestFraction}"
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

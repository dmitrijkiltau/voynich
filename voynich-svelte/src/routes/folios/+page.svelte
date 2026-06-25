<script>
	import { STATS } from '$lib';
	import { totals } from '$lib/components/sections/folios/folio-register.data.js';
	import PageShell from '$lib/components/PageShell.svelte';
	import FolioRegisterSection from '$lib/components/sections/folios/FolioRegisterSection.svelte';
  import LanguageASection from '$lib/components/sections/folios/LanguageASection.svelte';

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

<PageShell
	bind:activeSection
	bind:menuOpen
	{navItems}
	stats={STATS}
	headerKicker="Voynich-Manuskript · {totals.totalAnalyzable} auswertbare Folios"
	headerTitle="Folio-Register"
	headerSubtitle="Analysefortschritt nach Lage und Folio"
	footerSubtitle="{totals.totalConfirmed} erstanalysierte Folios · {totals.totalPartial} transkribiert · {totals.totalNone} ausstehend"
>
	<FolioRegisterSection />
	<LanguageASection />
</PageShell>

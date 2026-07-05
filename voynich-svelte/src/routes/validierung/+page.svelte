<script>
	import { STATS, pageTitle } from '$lib';
	import PageShell from '$lib/components/PageShell.svelte';
	import BacktestSection from '$lib/components/sections/methodology/BacktestSection.svelte';
	import CutSection from '$lib/components/sections/methodology/CutSection.svelte';
	import EdgeCheckSection from '$lib/components/sections/methodology/EdgeCheckSection.svelte';
	import GibberishSection from '$lib/components/sections/validierung/GibberishSection.svelte';
	import OpenProblemsSection from '$lib/components/sections/methodology/OpenProblemsSection.svelte';
	import { getSectionNavItems } from '$lib/components/nav.data.js';

	const navItems = getSectionNavItems('/validierung');

	let activeSection = $state('backwards-test');
</script>

<svelte:head>
	<title>{pageTitle('Validierung')}</title>
	<meta
		name="description"
		content="Falsifikationsprotokolle des Voynich-Mappings: Rückwärtstest, CUT-Test, Edge-Check, Gibberish-Test und offene Probleme. {STATS.backtestFraction} Rückwärtstest-Übereinstimmung."
	/>
</svelte:head>

<PageShell
	bind:activeSection
	{navItems}
	headerKicker="Empirische Validierung"
	headerTitle="Validierung"
	headerSubtitle="Rückwärtstest · CUT-Test · Edge-Check · Gibberish-Test · Offene Probleme"
	footerSubtitle="Rückwärtstest: {STATS.backtestFraction} · Lexikon: {STATS.lexicon} Einträge · {STATS.rules} Grammatikregeln"
>
	<BacktestSection />
	<CutSection />
	<EdgeCheckSection />
	<GibberishSection />
	<OpenProblemsSection />
</PageShell>

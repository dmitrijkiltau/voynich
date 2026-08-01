<script>
	import { STATS, pageTitle } from '$lib';
	import PageShell from '$lib/components/PageShell.svelte';
	import BacktestSection from '$lib/components/sections/validierung/BacktestSection.svelte';
	import CutSection from '$lib/components/sections/validierung/CutSection.svelte';
	import SegmentationSection from '$lib/components/sections/validierung/SegmentationSection.svelte';
	import EdgeCheckSection from '$lib/components/sections/validierung/EdgeCheckSection.svelte';
	import GibberishSection from '$lib/components/sections/validierung/GibberishSection.svelte';
	import WordLengthSection from '$lib/components/sections/validierung/WordLengthSection.svelte';
	import EntropySection from '$lib/components/sections/validierung/EntropySection.svelte';
	import OpenProblemsSection from '$lib/components/sections/validierung/OpenProblemsSection.svelte';
	import { getSectionNavItems } from '$lib/components/nav.data.js';

	const navItems = getSectionNavItems('/validierung');

	let activeSection = $state('backwards-test');
</script>

<svelte:head>
	<title>{pageTitle('Validierung')}</title>
	<meta
		name="description"
		content="Falsifikationsprotokolle des Voynich-Entzifferungssystems: Rückwärtstest, CUT-Test, Edge-Check, Gibberish-Test, Wortlängen-Validierung, Entropie-Audit und offene Probleme. {STATS.backtestFraction} Rückwärtstest-Übereinstimmung."
	/>
</svelte:head>

<PageShell
	bind:activeSection
	{navItems}
	headerKicker="Empirische Validierung"
	headerTitle="Validierung"
	headerSubtitle="Rückwärtstest · CUT-Test · Edge-Check · Gibberish-Test · Wortlänge · Entropie · Offene Probleme"
	footerSubtitle="Rückwärtstest: {STATS.backtestFraction} · Lexikon: {STATS.lexicon} Einträge · {STATS.rules} Grammatikregeln"
>
	<BacktestSection />
	<CutSection />
	<SegmentationSection />
	<EdgeCheckSection />
	<GibberishSection />
	<WordLengthSection />
	<EntropySection />
	<OpenProblemsSection />
</PageShell>

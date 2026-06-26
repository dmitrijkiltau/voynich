<script>
	import { STATS } from '$lib';
	import PageShell from '$lib/components/PageShell.svelte';
	import LexiconSection from '$lib/components/sections/lexicon/LexiconSection.svelte';
	import MorphologyBuilderSection from '$lib/components/sections/lexicon/MorphologyBuilderSection.svelte';
	import { evaBar } from '$lib/eva-bar.svelte.js';

	const navItems = [
		{ id: 'lexicon',    label: 'Lexikon' },
		{ id: 'morphology', label: 'Morphologie' },
	];

	let activeSection = $state('lexicon');
	let menuOpen      = $state(false);
	let lexiconFilter = $state('');
</script>

<svelte:head>
	<title>Lexikon — Voynich Mapping {STATS.version}</title>
	<meta name="description" content="Vollständiges Lexikon des Voynich-Manuskripts mit hebräisch-aramäischen Einträgen, EVA-Transkription, Konfidenzstufen und morphologischer Analyse." />
</svelte:head>

<PageShell
	bind:activeSection
	bind:menuOpen
	{navItems}
	stats={STATS}
	headerKicker="Voynich-Manuskript · Version {STATS.version}"
	headerTitle="Lexikon"
	headerSubtitle="{STATS.lexicon} bestätigte Einträge · Hebräisch-Aramäisch"
	footerSubtitle="Lexikon: {STATS.lexicon} Einträge · Grammatikregeln: {STATS.rules} · Rückwärtstest: {STATS.backtestFraction}"
>
	<div class="section" id="lexicon">
		<LexiconSection onInsert={evaBar.insert} bind:filter={lexiconFilter} />
	</div>
	<MorphologyBuilderSection />
</PageShell>

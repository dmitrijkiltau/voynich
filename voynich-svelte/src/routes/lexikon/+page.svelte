<script>
	import { STATS } from '$lib';
	import PageShell from '$lib/components/PageShell.svelte';
	import LexiconSection from '$lib/components/sections/lexicon/LexiconSection.svelte';
	import { evaBar } from '$lib/eva-bar.svelte.js';

	let activeSection = $state('lexicon');
</script>

<svelte:head>
	<title>Lexikon — Voynich Mapping {STATS.version}</title>
	<meta name="description" content="Vollständiges Lexikon des Voynich-Manuskripts mit hebräisch-aramäischen Einträgen, EVA-Transkription, Konfidenzstufen und morphologischer Analyse." />
</svelte:head>

<PageShell
	bind:activeSection
	headerKicker="Voynich-Manuskript · Version {STATS.version}"
	headerTitle="Lexikon"
	headerSubtitle="{STATS.lexicon} bestätigte Einträge · Hebräisch-Aramäisch"
	footerSubtitle="Lexikon: {STATS.lexicon} Einträge · Grammatikregeln: {STATS.rules} · Rückwärtstest: {STATS.backtestFraction}"
>
	<LexiconSection onInsert={evaBar.insert} />
</PageShell>

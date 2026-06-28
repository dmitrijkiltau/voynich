<script>
	import { STATS } from '$lib';
	import { SvelteSet } from 'svelte/reactivity';
	import PageShell from '$lib/components/PageShell.svelte';
	import LexiconFilterSection from '$lib/components/sections/lexicon/LexiconFilterSection.svelte';
	import LexiconStemsSection from '$lib/components/sections/lexicon/LexiconStemsSection.svelte';
	import LexiconDerivedSection from '$lib/components/sections/lexicon/LexiconDerivedSection.svelte';
	import { evaBar } from '$lib/eva-bar.svelte.js';

	let activeSection = $state('lexicon');
	let searchText = $state('');
	let filter = $state('');
	let filterSfxChip = $state('');
	let filterLayer = $state('');
	let filterRulesSet = $state.raw(/** @type {SvelteSet<string>} */ (new SvelteSet()));
	let filterStarsSet = $state.raw(/** @type {SvelteSet<number>} */ (new SvelteSet()));
	let filterCorpus = $state(/** @type {'A' | 'B' | 'AB' | ''} */ (''));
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
	<LexiconFilterSection
		bind:searchText
		bind:filter
		bind:filterSfxChip
		bind:filterLayer
		bind:filterRulesSet
		bind:filterStarsSet
		bind:filterCorpus
	/>
	<LexiconStemsSection
		searchText={searchText}
		{filter}
		{filterSfxChip}
		{filterLayer}
		{filterRulesSet}
		{filterStarsSet}
		{filterCorpus}
		onInsert={evaBar.insert}
	/>
	<LexiconDerivedSection
		searchText={searchText}
		{filter}
		{filterSfxChip}
		{filterRulesSet}
		{filterStarsSet}
		{filterCorpus}
		onInsert={evaBar.insert}
	/>
</PageShell>

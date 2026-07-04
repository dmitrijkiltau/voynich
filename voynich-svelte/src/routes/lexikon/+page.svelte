<script>
	import { STATS, PAGE_KICKER, pageTitle } from '$lib';
	import PageShell from '$lib/components/PageShell.svelte';
	import LexiconFilterSection from '$lib/components/sections/lexicon/LexiconFilterSection.svelte';
	import LexiconStemsSection from '$lib/components/sections/lexicon/LexiconStemsSection.svelte';
	import LexiconDerivedSection from '$lib/components/sections/lexicon/LexiconDerivedSection.svelte';
	import { evaBar } from '$lib/eva-bar.svelte.js';

	let activeSection = $state('lexicon');
</script>

<svelte:head>
	<title>{pageTitle('Lexikon')}</title>
	<meta name="description" content="Vollständiges Lexikon des Voynich-Manuskripts mit hebräisch-aramäischen Einträgen, EVA-Transkription, Konfidenzstufen und morphologischer Analyse." />
</svelte:head>

<PageShell
	bind:activeSection
	headerKicker={PAGE_KICKER}
	headerTitle="Lexikon"
	headerSubtitle="{STATS.lexicon} bestätigte Einträge · Hebräisch-Aramäisch"
>
	<LexiconFilterSection />
	<LexiconStemsSection onInsert={evaBar.insert} />
	<LexiconDerivedSection onInsert={evaBar.insert} />
</PageShell>
